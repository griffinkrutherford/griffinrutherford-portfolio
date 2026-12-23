/*
 * Draws arcade machines at any angle, looking exactly like Blender's pictures of them (js/arcade-cabinets.js moves them).
 *
 * machine.bin is the shape of a machine in some 16,000 triangles; view-NN.avif are pictures of it from all sides. Every
 * point of the shape takes its colour from the two pictures nearest to the angle shown, wherever that picture really sees
 * the point (a depth map per picture knows). So light, lacquer and reflections stay Blender's own and turn with the
 * machine, while its edges and lettering move like a solid thing. Behind the glass lies
 * the game: its canvas is laid on the screen as a texture whose pixels keep hard edges at any angle.
 *
 * All lengths are metres. A machine stands at the origin with its front to -y. The camera is the one in tools/arcade-cabinets/kit.py.
 */
window.ArcadeMachine = (function () {
    'use strict';
    const DEPTH = 1024, NEAR = .5, FAR = 2.4, KEEP = 10; // KEEP: pictures per machine on the graphics chip at once
    const VERTEX = `#version 300 es
        in vec3 at; uniform vec3 low, size; uniform mat4 now, one, two; uniform vec4 frame, screen;
        out vec4 a, b; out vec2 spot;
        void main() {
            vec4 p = vec4(low + at * size, 1.); a = one * p; b = two * p; vec4 c = now * p; spot = vec2(p.x * screen.x + .5, screen.w - p.y * screen.y - p.z * screen.z);
            gl_Position = vec4((c.x - frame.x * c.w) * frame.z - c.w, c.w - (c.y - frame.y * c.w) * frame.w, c.z, c.w);
        }`;
    const PIXEL = `#version 300 es
        precision highp float; precision highp sampler2DShadow;
        in vec4 a, b; in vec2 spot; uniform sampler2D onePicture, twoPicture, game; uniform vec2 pixels; uniform sampler2DShadow oneDepth, twoDepth;
        uniform vec4 oneBox, twoBox, view; uniform float share, dark, kind; out vec4 colour;
        float seen(sampler2DShadow map, vec4 p) { vec2 uv = (p.xy / p.w - view.xy) / view.zw; return texture(map, vec3(uv.x, 1. - uv.y, p.z / p.w * .5 + .5 - (kind > 1.5 ? .0008 : .0022))); }
        vec4 take(sampler2D picture, vec4 box, vec4 p) { vec2 uv = (p.xy / p.w - box.xy) / box.zw; return any(lessThan(uv, vec2(0.))) || any(greaterThan(uv, vec2(1.))) ? vec4(0.) : texture(picture, uv); }
        // Floor beside the machine would show the machine's own outline from that picture: ask a hand's breadth around.
        float clear(sampler2DShadow map, vec4 p) { float all = 1.; for (int i = 0; i < 8; i++) { float t = float(i) * .7854; all = min(all, min(seen(map, p + vec4(cos(t), sin(t), 0., 0.) * .014 * p.w), seen(map, p + vec4(cos(t), sin(t), 0., 0.) * .03 * p.w))); } return all * all; }
        float rim(vec4 box, vec4 p) { vec2 uv = (p.xy / p.w - box.xy) / box.zw, d = min(uv, 1. - uv); return smoothstep(0., .06, min(d.x, d.y)); }
        void main() {
            vec4 first = take(onePicture, oneBox, a), second = take(twoPicture, twoBox, b);
            float x = (1. - share) * seen(oneDepth, a), y = share * seen(twoDepth, b), sum;
            if (kind < .5) { // the machine itself: never see-through
                x *= pow(first.a, 6.); y *= pow(second.a, 6.); sum = x + y;
                if (sum < .004) { x = (1. - share) * first.a + .0001; y = share * second.a + .0001; sum = x + y; }
                vec4 c = (first * x + second * y) / sum; colour = vec4(c.rgb / max(c.a, .02), 1.);
            } else { // 1: the glass, 2: the floor
                if (kind > 1.5) { x *= clear(oneDepth, a) * rim(oneBox, a); y *= clear(twoDepth, b) * rim(twoBox, b); first *= rim(oneBox, a); second *= rim(twoBox, b); }
                sum = x + y; if (sum < .004) { if (kind > 1.5) discard; x = 1. - share; y = share; sum = 1.; }
                colour = (first * x + second * y) / sum; if (kind > 1.5) colour *= smoothstep(0., .45, sum);
                else {
                    vec2 p = spot * pixels, wide = max(fwidth(p), vec2(.0001)), whole = floor(p - .5) + .5; p = whole + clamp((p - whole - .5) / wide + .5, 0., 1.); // hard pixels with a clean edge
                    vec2 out2 = abs(spot - .5); float on = step(max(out2.x, out2.y), .5) * step(.5, pixels.x), line = 1. - .3 * smoothstep(.62, .7, fract(spot.y * pixels.y)) * (1. - smoothstep(.3, .6, wide.y));
                    vec3 shown = mix(vec3(.027, .016, .059), texture(game, p / max(pixels, vec2(1.))).rgb * line * 1.1, on); colour = vec4(colour.rgb + shown * (1. - colour.a), 1.);
                }
            }
            colour.rgb *= 1. - dark;
        }`;
    const SHADE = `#version 300 es
        in vec3 at; uniform vec3 low, size; uniform mat4 now; uniform vec4 frame;
        void main() { vec4 c = now * vec4(low + at * size, 1.); gl_Position = vec4((c.x - frame.x * c.w) * frame.z - c.w, c.w - (c.y - frame.y * c.w) * frame.w, c.z, c.w); }`;
    const NOTHING = '#version 300 es\nprecision lowp float; void main() {}';

    /* Column by column, as WebGL wants it. */
    const times = (a, b) => { const c = new Float32Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { let v = 0; for (let k = 0; k < 4; k++) v += a[k * 4 + j] * b[i * 4 + k]; c[i * 4 + j] = v; } return c; };
    const turned = (degrees, [x, y, z] = [0, 0, 0]) => { const r = degrees * Math.PI / 180, c = Math.cos(r), s = Math.sin(r); return [c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, x, y, z, 1]; };
    /* Metres on the plane of the glass (y down) times w, a depth, and w: the lens of kit.py's look_at. */
    function lens({lean, height, middle}, [right, up, away]) {
        const c = Math.cos(lean), s = Math.sin(lean), my = middle, a = (FAR + NEAR) / (FAR - NEAR), b = -2 * FAR * NEAR / (FAR - NEAR);
        const out = [0, -c, s, 0], rise = [0, s, c, 0]; out[3] = -(out[1] * my + out[2] * height); rise[3] = -(rise[1] * my + rise[2] * height);
        const w = out.map((v, i) => (i === 3) - v / away), x = [1, 0, 0, -right].map((v, i) => v + right * w[i]), y = rise.map((v, i) => -(v - (i === 3 ? up : 0) + up * w[i])), z = w.map((v, i) => a * v + (i === 3 ? b : 0));
        return [0, 1, 2, 3].flatMap(i => [x[i], y[i], z[i], w[i]]);
    }

    function create(canvas) {
        const gl = canvas.getContext('webgl2', {alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'low-power', failIfMajorPerformanceCaveat: true}); // drawn by the processor it would stutter: then the machines fade instead
        if (!gl) return null;
        const program = (vertex, pixel) => {
            const made = gl.createProgram();
            for (const [type, text] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, pixel]]) { const s = gl.createShader(type); gl.shaderSource(s, text); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); gl.attachShader(made, s); }
            gl.bindAttribLocation(made, 0, 'at'); gl.linkProgram(made);
            const at = {}; for (let i = 0; i < gl.getProgramParameter(made, gl.ACTIVE_UNIFORMS); i++) { const {name} = gl.getActiveUniform(made, i); at[name] = gl.getUniformLocation(made, name); }
            return {made, at};
        };
        const paint = program(VERTEX, PIXEL), shade = program(SHADE, NOTHING), target = gl.createFramebuffer();
        gl.useProgram(paint.made); ['onePicture', 'twoPicture', 'oneDepth', 'twoDepth', 'game'].forEach((name, i) => gl.uniform1i(paint.at[name], i));
        const mesh = (points, corners) => {
            const array = gl.createVertexArray(); gl.bindVertexArray(array);
            gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, points, gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, points instanceof Float32Array ? gl.FLOAT : gl.UNSIGNED_SHORT, true, 0, 0);
            gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, corners, gl.STATIC_DRAW);
            return {array, count: corners.length};
        };
        const FLOOR = 1.05, floor = mesh(new Float32Array([-FLOOR, -FLOOR, 0, FLOOR, -FLOOR, 0, FLOOR, FLOOR, 0, -FLOOR, FLOOR, 0]), new Uint16Array([0, 1, 2, 0, 2, 3]));

        /* sheet: cabinet.json; data: machine.bin. Give pictures with add(); draw() uses the nearest ones that are there. */
        function machine(sheet, data) {
            const [points, triangles] = new Uint32Array(data, 0, 2), box = new Float32Array(data, 8, 6), low = [...box.slice(0, 3)], size = [0, 1, 2].map(i => box[i + 3] - low[i]);
            const body = mesh(new Uint16Array(data, 32, points * 3), new Uint16Array(data, 32 + points * 6, triangles * 3));
            const camera = lens(sheet, sheet.camera), [w, h] = sheet.screen.map(v => v * .53), c = Math.cos(sheet.lean), s = Math.sin(sheet.lean), y = sheet.middle + .002 * c, z = sheet.height - .002 * s;
            const pane = mesh(new Float32Array([[-w, h], [w, h], [w, -h], [-w, -h]].flatMap(([x, u]) => [x, y + u * s, z + u * c])), new Uint16Array([0, 1, 2, 0, 2, 3]));
            const views = sheet.turn.map(({yaw, box}) => ({yaw, box, matrix: times(camera, turned(yaw)), picture: null, depth: null, used: 0}));
            return {sheet, low, size, body, pane, camera, views, game: null, screen: [1 / sheet.screen[0], s / sheet.screen[1], c / sheet.screen[1], .5 + (sheet.middle * s + sheet.height * c) / sheet.screen[1]]};
        }
        const texture = () => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); for (const key of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, key, gl.CLAMP_TO_EDGE); return t; };
        const windowOf = (at, [left, top, wide, high]) => gl.uniform4f(at.frame, left, top, 2 / wide, 2 / high);
        let clock = 0;
        function add(item, index, picture) {
            const view = item.views[index], [x0, x1, y0, y1] = item.sheet.view;
            if (view.picture) gl.deleteTexture(view.picture);
            view.picture = texture(); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, picture);
            gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
            view.used = ++clock;
            if (!view.depth) {
                view.depth = texture(); gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, DEPTH, DEPTH, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null);
                gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
                gl.bindFramebuffer(gl.FRAMEBUFFER, target); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, view.depth, 0); gl.drawBuffers([gl.NONE]);
                gl.viewport(0, 0, DEPTH, DEPTH); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT); gl.useProgram(shade.made);
                gl.uniform3fv(shade.at.low, item.low); gl.uniform3fv(shade.at.size, item.size); gl.uniformMatrix4fv(shade.at.now, false, view.matrix); windowOf(shade.at, [x0, y0, x1 - x0, y1 - y0]);
                gl.bindVertexArray(item.body.array); gl.drawElements(gl.TRIANGLES, item.body.count, gl.UNSIGNED_SHORT, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
            }
            const loaded = item.views.filter(v => v.picture && v !== view);
            if (loaded.length >= KEEP) { const old = loaded.reduce((a, b) => b.used < a.used ? b : a); gl.deleteTexture(old.picture); old.picture = null; }
        }
        /* list: [{machine, yaw, seenAt, move: [x, y, z], dark}], the farthest first; seenAt is the angle the camera sees when the machine stands to one side; seen: the metres at the left and top edge, and the width and height shown. */
        function draw(list, seen) {
            gl.viewport(0, 0, canvas.width, canvas.height); gl.depthMask(true); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
            gl.useProgram(paint.made); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); windowOf(paint.at, seen);
            for (const {machine: item, yaw, seenAt = yaw, move = [0, 0, 0], dark = 0, camera: view} of list) {
                const near = item.views.filter(v => v.picture).map(v => ({v, off: ((v.yaw - seenAt) % 360 + 540) % 360 - 180}));
                if (!near.length) continue;
                const before = near.filter(n => n.off <= 0).sort((a, b) => b.off - a.off)[0], after = near.filter(n => n.off >= 0).sort((a, b) => a.off - b.off)[0], one = before || after, two = after || before;
                const share = one === two || two.off === one.off ? 0 : -one.off / (two.off - one.off), [x0, x1, y0, y1] = item.sheet.view, camera = view || item.camera;
                one.v.used = two.v.used = ++clock;
                [[one.v.picture], [two.v.picture], [one.v.depth], [two.v.depth], [item.game?.is || null]].forEach(([t], i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); }); gl.activeTexture(gl.TEXTURE0);
                gl.uniform4fv(paint.at.oneBox, one.v.box); gl.uniform4fv(paint.at.twoBox, two.v.box); gl.uniform4f(paint.at.view, x0, y0, x1 - x0, y1 - y0); gl.uniform1f(paint.at.share, share); gl.uniform1f(paint.at.dark, dark); gl.uniform4fv(paint.at.screen, item.screen); gl.uniform2fv(paint.at.pixels, item.game?.size || [0, 0]);
                const pass = (what, kind, low, size, now, first, second) => {
                    gl.uniform1f(paint.at.kind, kind); gl.uniform3fv(paint.at.low, low); gl.uniform3fv(paint.at.size, size);
                    gl.uniformMatrix4fv(paint.at.now, false, now); gl.uniformMatrix4fv(paint.at.one, false, first); gl.uniformMatrix4fv(paint.at.two, false, second);
                    gl.bindVertexArray(what.array); gl.drawElements(gl.TRIANGLES, what.count, gl.UNSIGNED_SHORT, 0);
                };
                const stands = times(camera, turned(yaw, move)), lies = times(camera, turned(0, move));
                gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); pass(floor, 2, [0, 0, 0], [1, 1, 1], lies, item.camera, item.camera);
                gl.disable(gl.BLEND); gl.depthMask(true); pass(item.body, 0, item.low, item.size, stands, one.v.matrix, two.v.matrix);
                pass(item.pane, 1, [0, 0, 0], [1, 1, 1], stands, one.v.matrix, two.v.matrix);
            }
        }
        /* What the machine's screen shows: the game's own canvas or a picture. */
        function show(item, source) {
            const [w, h] = [source.naturalWidth || source.width, source.naturalHeight || source.height]; if (!w || !h) return;
            if (!item.game) item.game = {is: texture(), size: [0, 0]};
            gl.bindTexture(gl.TEXTURE_2D, item.game.is); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); item.game.size = [w, h];
        }
        return {machine, add, draw, show, lens, gl};
    }
    return {create};
})();
