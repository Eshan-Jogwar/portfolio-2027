// A single fullscreen triangle keeps the background independent of a 3D library.
export function startHeroShader(canvas) {
  const gl = canvas.getContext('webgl', { alpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' });
  if (!gl) return () => {};
  const vertex = `attribute vec2 position;
void main() { gl_Position = vec4(position, 0.0, 1.0); }`;
  const fragment = `precision mediump float;
uniform vec2 resolution;
uniform float time;
uniform vec2 pointer;
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
void main() {
  vec2 p = (gl_FragCoord.xy - 0.5 * resolution) / resolution.y;
  float t = time * 0.32;
  float wave = sin(p.x * 2.8 + t + sin(p.y * 3.0 - t * 0.7) * 0.8);
  float wave2 = sin(p.x * 1.6 - p.y * 2.0 - t * 0.9);
  float ribbon = exp(-6.0 * abs(p.y + 0.12 + wave * 0.16 + wave2 * 0.10));
  vec2 center = vec2(0.38 * sin(t * 0.65), -0.12 + 0.16 * cos(t * 0.8)) + pointer * 0.35;
  float halo = exp(-2.8 * length((p - center) * vec2(0.8, 1.2)));
  vec2 grid = p * 24.0;
  vec2 cell = floor(grid);
  vec2 starPosition = vec2(hash(cell), hash(cell + 19.7)) * 0.7 + 0.15;
  float star = 1.0 - smoothstep(0.015, 0.075, length(fract(grid) - starPosition));
  float twinkle = 0.45 + 0.55 * sin(time * (0.8 + hash(cell + 8.0)) + hash(cell + 3.0) * 6.283);
  star *= step(0.82, hash(cell + 41.0)) * twinkle;
  float grain = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
  vec3 color = vec3(0.025, 0.12, 0.075) * halo + vec3(0.025, 0.16, 0.105) * ribbon * (0.5 + 0.5 * halo);
  color += vec3(0.55, 0.8, 0.65) * star * 0.65;
  color += (grain - 0.5) * 0.005;
  gl_FragColor = vec4(max(color, 0.0), 1.0);
}`;
  const compile = (type, source) => {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) { gl.deleteShader(shader); return null; }
    return shader;
  };
  const vs = compile(gl.VERTEX_SHADER, vertex);
  const fs = compile(gl.FRAGMENT_SHADER, fragment);
  if (!vs || !fs) { if (vs) gl.deleteShader(vs); if (fs) gl.deleteShader(fs); return () => {}; }
  const program = gl.createProgram();
  const buffer = gl.createBuffer();
  if (!program || !buffer) { gl.deleteShader(vs); gl.deleteShader(fs); if (program) gl.deleteProgram(program); if (buffer) gl.deleteBuffer(buffer); return () => {}; }
  gl.attachShader(program, vs); gl.attachShader(program, fs); gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { gl.deleteShader(vs); gl.deleteShader(fs); gl.deleteProgram(program); gl.deleteBuffer(buffer); return () => {}; }
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 3,-1, -1,3]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, 'position');
  gl.enableVertexAttribArray(position); gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
  const resolution = gl.getUniformLocation(program, 'resolution');
  const time = gl.getUniformLocation(program, 'time');
  const pointer = gl.getUniformLocation(program, 'pointer');
  const target = {x: 0, y: 0};
  const current = {x: 0, y: 0};
  const hero = canvas.parentElement;
  const movePointer = (event) => {
    const rect = canvas.getBoundingClientRect();
    if (!rect.height) return;
    target.x = (event.clientX - rect.left - rect.width / 2) / rect.height;
    target.y = (rect.height / 2 - (event.clientY - rect.top)) / rect.height;
  };
  const resetPointer = () => { target.x = 0; target.y = 0; };
  hero?.addEventListener('pointermove', movePointer);
  hero?.addEventListener('pointerleave', resetPointer);
  let frame = 0, visible = true, disposed = false;
  const resize = () => {
    const ratio = Math.min(window.devicePixelRatio || 1, 1.25);
    const width = Math.max(1, Math.round(canvas.clientWidth * ratio));
    const height = Math.max(1, Math.round(canvas.clientHeight * ratio));
    if (canvas.width !== width || canvas.height !== height) { canvas.width = width; canvas.height = height; }
    gl.viewport(0, 0, width, height); gl.uniform2f(resolution, width, height);
  };
  const render = (now) => {
    frame = 0;
    if (disposed || !visible || document.hidden) return;
    current.x += (target.x - current.x) * 0.05;
    current.y += (target.y - current.y) * 0.05;
    resize(); gl.uniform1f(time, now / 1000); gl.uniform2f(pointer, current.x, current.y); gl.drawArrays(gl.TRIANGLES, 0, 3);
    frame = requestAnimationFrame(render);
  };
  const sync = () => { if (!disposed && visible && !document.hidden && !frame) frame = requestAnimationFrame(render); };
  const observer = 'IntersectionObserver' in window ? new IntersectionObserver(entries => { visible = entries[0].isIntersecting; sync(); }) : null;
  observer?.observe(canvas);
  document.addEventListener('visibilitychange', sync);
  window.addEventListener('resize', resize);
  sync();
  return () => { disposed = true; cancelAnimationFrame(frame); observer?.disconnect(); document.removeEventListener('visibilitychange', sync); window.removeEventListener('resize', resize); hero?.removeEventListener('pointermove', movePointer); hero?.removeEventListener('pointerleave', resetPointer); gl.deleteBuffer(buffer); gl.deleteProgram(program); gl.deleteShader(vs); gl.deleteShader(fs); };
}
