/*
 * The moving contour map behind the homepage. One piece of shader code describes it: the page draws it on the
 * backdrop canvas, and the glass (vendor/liquid-glass) runs the same code to bend it, so both always match.
 * No fill is ever brighter than the two glow colours it is given, so text stays readable on it.
 */
(function () {
    'use strict';
    const SCENE = `
uniform float uTime;       // seconds
uniform vec2 uView;        // size of the backdrop in CSS pixels
uniform float uSpread;     // size of the shapes
uniform vec3 uBase;
uniform vec3 uGlowA;
uniform vec3 uGlowB;
uniform vec3 uPointer;     // x, y, strength
uniform vec3 uRipple;      // x, y, age in seconds

float flowHeight(vec2 p) {
  vec2 q = p / uSpread;
  q += 0.42 * vec2(sin(q.y * 1.1 + uTime * 0.23), cos(q.x * 0.9 - uTime * 0.19));
  float h = sin(q.x * 1.3 + sin(q.y * 1.1 + uTime * 0.16) * 1.4)
          + cos(q.y * 1.7 - cos(q.x * 0.8 - uTime * 0.13) * 1.6)
          + 0.45 * sin(q.x * 2.9 + q.y * 2.3 + uTime * 0.31);
  vec2 d = p - uPointer.xy;
  h += uPointer.z * 1.1 * exp(-dot(d, d) / 42000.0);
  float wave = length(p - uRipple.xy) - uRipple.z * 560.0;
  h += 0.75 * exp(-uRipple.z * 1.5) * sin(wave / 34.0) * exp(-wave * wave / 15000.0);
  return h;
}
vec3 flowGlow(vec3 color, vec3 glow, vec2 p, vec2 at) {
  float d = length(p - at * uView) / (max(uView.x, uView.y) * 0.5);
  return mix(color, glow, 0.9 * (1.0 - smoothstep(0.0, 1.0, d)));
}
vec3 flowScene(vec2 p) {
  float h = flowHeight(p);
  vec2 slope = vec2(flowHeight(p + vec2(1.0, 0.0)) - h, flowHeight(p + vec2(0.0, 1.0)) - h);
  float steep = max(length(slope), 0.0007);
  float level = (h + 2.45) / 0.35 - uTime * 0.16;   // the steps wander outwards
  float band = floor(level), part = level - band;

  vec3 color = flowGlow(uBase, uGlowA, p, vec2(0.15 + 0.12 * sin(uTime * 0.11), 0.05 + 0.1 * cos(uTime * 0.09)));
  color = flowGlow(color, uGlowB, p, vec2(0.92 + 0.1 * cos(uTime * 0.1), 0.45 + 0.2 * sin(uTime * 0.08)));
  color = flowGlow(color, uGlowA, p, vec2(0.5 + 0.2 * sin(uTime * 0.07), 0.98));
  vec3 ink = mix(uGlowA, uGlowB, step(0.25, sin(band * 1.9)));
  color = mix(color, ink, 0.62 * pow(0.5 + 0.5 * sin(band * 2.4), 1.5));
  color *= mix(0.55, 1.0, smoothstep(0.0, 0.6, part));   // each step throws a soft shadow on the one below

  float edge = min(part, 1.0 - part) * 0.35 / steep;     // distance to the nearest line in CSS pixels
  float nearest = part < 0.5 ? band : band + 1.0;
  float strong = 1.0 - step(0.5, mod(nearest, 4.0));
  float line = 1.0 - smoothstep(0.35 + 0.35 * strong, 1.15 + 0.5 * strong, edge);
  float glint = pow(0.5 + 0.5 * sin(atan(slope.y, slope.x) * 2.0 + uTime * 0.8 + (p.x + p.y) * 0.003), 5.0);
  return mix(color, vec3(1.0), line * (0.1 + 0.12 * strong + 0.2 * glint));
}`;

    /* Hands the current state to a program that contains SCENE. */
    function apply(gl, uniform, state) {
        gl.uniform1f(uniform('uTime'), state.time); gl.uniform1f(uniform('uSpread'), state.spread);
        gl.uniform2f(uniform('uView'), state.width, state.height);
        gl.uniform3fv(uniform('uBase'), state.base); gl.uniform3fv(uniform('uGlowA'), state.glowA); gl.uniform3fv(uniform('uGlowB'), state.glowB);
        gl.uniform3fv(uniform('uPointer'), state.pointer); gl.uniform3fv(uniform('uRipple'), state.ripple);
    }

    /* The backdrop itself. Returns null when WebGL is missing. */
    function create(canvas, {onLost} = {}) {
        const gl = canvas.getContext('webgl', {alpha: false, antialias: false, depth: false, stencil: false});
        if (!gl) return null;
        const program = gl.createProgram();
        const sources = [
            [gl.VERTEX_SHADER, 'attribute vec2 position; void main() { gl_Position = vec4(position, 0.0, 1.0); }'],
            [gl.FRAGMENT_SHADER, `precision highp float;\nuniform vec2 uPixels;\n${SCENE}\nvoid main() { gl_FragColor = vec4(flowScene(vec2(gl_FragCoord.x, uPixels.y - gl_FragCoord.y) * uView / uPixels), 1.0); }`]
        ];
        for (const [type, source] of sources) {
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
        const at = {}, uniform = name => at[name] || (at[name] = gl.getUniformLocation(program, name));
        canvas.addEventListener('webglcontextlost', () => onLost?.());
        return {
            draw(state, ratio) {
                const w = Math.round(state.width * ratio), h = Math.round(state.height * ratio);
                if (!w || !h) return;
                if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
                gl.viewport(0, 0, w, h);
                gl.uniform2f(uniform('uPixels'), w, h);
                apply(gl, uniform, state);
                gl.drawArrays(gl.TRIANGLES, 0, 3);
            }
        };
    }
    window.HomeFlow = {SCENE, apply, create};
})();
