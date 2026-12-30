// A single fullscreen triangle keeps the background independent of a 3D library.
export function startHeroShader(canvas) {
  const gl = canvas.getContext('webgl', { alpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' });
  if (!gl) return () => {};
  const vertex = `attribute vec2 position;
void main() { gl_Position = vec4(position, 0.0, 1.0); }`;
  const fragment = `precision mediump float;
uniform vec2 resolution;
uniform float time;
void main() {
  vec2 p = (gl_FragCoord.xy - 0.5 * resolution) / resolution.y;
  float t = time * 0.12;
  float wave = sin(p.x * 2.3 + t + sin(p.y * 3.0 - t * 0.7) * 0.65);
  float wave2 = sin(p.x * 1.3 - p.y * 2.0 - t * 0.8);
  float ribbon = exp(-5.0 * abs(p.y + 0.12 + wave * 0.13 + wave2 * 0.08));
  float halo = exp(-1.7 * length((p - vec2(0.35, -0.22)) * vec2(0.8, 1.2)));
  float grain = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
  vec3 color = vec3(0.012, 0.026, 0.021) * halo + vec3(0.025, 0.105, 0.072) * ribbon * (0.55 + 0.45 * halo);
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
    resize(); gl.uniform1f(time, now / 1000); gl.drawArrays(gl.TRIANGLES, 0, 3);
    frame = requestAnimationFrame(render);
  };
  const sync = () => { if (!disposed && visible && !document.hidden && !frame) frame = requestAnimationFrame(render); };
  const observer = 'IntersectionObserver' in window ? new IntersectionObserver(entries => { visible = entries[0].isIntersecting; sync(); }) : null;
  observer?.observe(canvas);
  document.addEventListener('visibilitychange', sync);
  window.addEventListener('resize', resize);
  sync();
  return () => { disposed = true; cancelAnimationFrame(frame); observer?.disconnect(); document.removeEventListener('visibilitychange', sync); window.removeEventListener('resize', resize); gl.deleteBuffer(buffer); gl.deleteProgram(program); gl.deleteShader(vs); gl.deleteShader(fs); };
}
