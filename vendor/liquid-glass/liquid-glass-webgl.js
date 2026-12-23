/*!
 * Liquid Glass, WebGL engine. Copyright (c) 2026 Archis Vaze, MIT license (see LICENSE).
 * https://github.com/archisvaze/liquid-glass (webgl.html). What was changed is listed in README.md.
 *
 * WebGL cannot read the page, so the caller hands over a canvas with whatever lies behind the glass, or shader code
 * that computes it (scene), which can move without copying a picture for every frame.
 */
(function () {
    'use strict';

    const VERTEX = 'attribute vec2 position; void main() { gl_Position = vec4(position, 0.0, 1.0); }';
    const fragment = scene => `
precision highp float;
uniform vec2 uPane;        // the pane's top left corner on the canvas, in device pixels from the top
uniform float uHeight;     // canvas height in device pixels
uniform float uRatio;      // device pixels per CSS pixel
uniform vec2 uGlassSize;
uniform vec2 uOffset;      // the pane's top left corner on the background
uniform vec2 uBackground;  // the background's size
uniform float uRadius;
uniform float uBezel;
uniform float uThickness;
uniform float uIOR;
uniform float uSpecular;
uniform float uTint;
${scene ? scene.code : 'uniform sampler2D uBgTex;'}

float sdRoundedRect(vec2 p, vec2 halfSize, float r) {
  vec2 q = abs(p) - halfSize + r;
  return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
}
float surfaceHeight(float t) {
  float s = 1.0 - t;
  return pow(1.0 - s*s*s*s, 0.25);
}
void main() {
  vec2 local = (vec2(gl_FragCoord.x, uHeight - gl_FragCoord.y) - uPane) / uRatio;
  vec2 halfSize = uGlassSize * 0.5, p = local - halfSize;
  float sd = sdRoundedRect(p, halfSize, uRadius), distFromEdge = -sd;
  if (sd > 0.0 || distFromEdge > uBezel) discard;
  float t = clamp(distFromEdge / uBezel, 0.0, 1.0);

  float h = surfaceHeight(t), dt = 0.001;
  float dh = (surfaceHeight(min(t + dt, 1.0)) - h) / dt;
  float slopeAngle = atan(dh * (uThickness / uBezel));
  float thetaR = asin(clamp(sin(slopeAngle) / uIOR, -1.0, 1.0));
  float displacement = min(h * uThickness * (tan(slopeAngle) - tan(thetaR)), 220.0);

  float eps = 0.5;
  vec2 grad = normalize(vec2(
    sdRoundedRect(p + vec2(eps, 0.0), halfSize, uRadius) - sd,
    sdRoundedRect(p + vec2(0.0, eps), halfSize, uRadius) - sd) + 1e-5);

  vec2 at = (uOffset + local - grad * displacement) / uBackground;
  at = 1.0 - abs(1.0 - mod(at, 2.0));   // mirror past the edges instead of smearing them
  vec3 color = ${scene ? `${scene.name}(at * uBackground)` : 'texture2D(uBgTex, at).rgb'};

  vec2 lightDir = normalize(vec2(0.5, -0.7));
  float rimDot = abs(dot(grad, lightDir));
  float rimFalloff = 1.0 - smoothstep(0.0, uBezel * 0.4, distFromEdge);
  color += vec3(pow(rimDot * rimFalloff, 1.5) * uSpecular);
  float innerShadow = 1.0 - smoothstep(0.0, uBezel * 0.6, distFromEdge);
  color *= mix(1.0, 0.7, innerShadow * 0.3);
  float innerRim = smoothstep(0.0, 2.0, distFromEdge) * (1.0 - smoothstep(2.0, 5.0, distFromEdge));
  color += vec3(innerRim * 0.15 * uSpecular);
  color = mix(color, vec3(1.0), uTint);

  float alpha = smoothstep(0.0, 1.5, distFromEdge) * (1.0 - smoothstep(0.75, 1.0, t));
  gl_FragColor = vec4(color * alpha, alpha);
}`;

    /* Returns null when WebGL is missing. scene is {code, name, apply}: GLSL with a function vec3 name(vec2 cssPixels), and what sets its uniforms. */
    function create({onLost, scene} = {}) {
        const canvas = document.createElement('canvas');
        const gl = canvas.getContext('webgl', {alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false});
        if (!gl) return null;
        const program = gl.createProgram();
        for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, fragment(scene)]]) {
            const shader = gl.createShader(type);
            gl.shaderSource(shader, source); gl.compileShader(shader); gl.attachShader(program, shader);
        }
        gl.linkProgram(program);
        if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
        gl.useProgram(program);
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
        const position = gl.getAttribLocation(program, 'position');
        gl.enableVertexAttribArray(position); gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
        gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
        for (const [name, value] of [['WRAP_S', 'CLAMP_TO_EDGE'], ['WRAP_T', 'CLAMP_TO_EDGE'], ['MIN_FILTER', 'LINEAR'], ['MAG_FILTER', 'LINEAR']]) {
            gl.texParameteri(gl.TEXTURE_2D, gl[`TEXTURE_${name}`], gl[value]);
        }
        const at = {};
        const uniform = name => at[name] || (at[name] = gl.getUniformLocation(program, name));
        let lost = false, background = null;
        canvas.addEventListener('webglcontextlost', () => { lost = true; onLost?.(); });
        return {
            canvas,
            background(source, width, height) {
                if (lost) return;
                background = [width, height];
                if (scene) return;
                gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
            },
            /*
             * Draws every pane where it is on the screen, in one picture, then copies each into its own 2D canvas.
             * Leave target out to show this renderer's own canvas instead: Safari's copies wait for the GPU, so there each
             * pane has a renderer of its own.
             * A pane is {target, left, top, x, y, width, height, radius}: left and top on the screen, x and y on the background.
             */
            render(panes, {width: viewWidth, height: viewHeight, ratio = 1, ior = 3, specular = 0.55, tint = 0.02}) {
                if (lost || !background) return;
                const W = Math.round(viewWidth * ratio), H = Math.round(viewHeight * ratio), shown = [];
                if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
                gl.viewport(0, 0, W, H);
                gl.disable(gl.SCISSOR_TEST);
                gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
                gl.enable(gl.SCISSOR_TEST);
                scene?.apply(gl, uniform);
                gl.uniform1f(uniform('uHeight'), H); gl.uniform1f(uniform('uRatio'), ratio);
                gl.uniform2f(uniform('uBackground'), background[0], background[1]);
                gl.uniform1f(uniform('uThickness'), 50); gl.uniform1f(uniform('uIOR'), ior);
                gl.uniform1f(uniform('uSpecular'), specular); gl.uniform1f(uniform('uTint'), tint);
                for (const pane of panes) {
                    const {target, width, height} = pane, w = Math.round(width * ratio), h = Math.round(height * ratio), minDim = Math.min(width, height);
                    const px = Math.round(pane.left * ratio), py = Math.round(pane.top * ratio);
                    const x0 = Math.max(0, px), y0 = Math.max(0, py), x1 = Math.min(W, px + w), y1 = Math.min(H, py + h);
                    if (x1 <= x0 || y1 <= y0) continue;
                    const r = Math.min(pane.radius, minDim / 2);
                    gl.scissor(x0, H - y1, x1 - x0, y1 - y0);
                    gl.uniform2f(uniform('uPane'), px, py);
                    gl.uniform2f(uniform('uGlassSize'), width, height); gl.uniform2f(uniform('uOffset'), pane.x, pane.y);
                    gl.uniform1f(uniform('uRadius'), r); gl.uniform1f(uniform('uBezel'), Math.max(2, Math.min(60, minDim * 0.3, r - 1)));
                    gl.drawArrays(gl.TRIANGLES, 0, 3);
                    if (target) shown.push([target, x0, y0, x1 - x0, y1 - y0, x0 - px, y0 - py]);
                }
                for (const [target, x, y, w, h, tx, ty] of shown) {
                    target.clearRect(0, 0, target.canvas.width, target.canvas.height);
                    target.drawImage(canvas, x, y, w, h, tx, ty, w, h);
                }
            }
        };
    }

    window.LiquidGlassWebGL = {create};
})();
