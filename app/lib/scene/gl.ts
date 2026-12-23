// Small WebGL 2 helpers shared by every picture that is drawn on the graphics card.

export const FULLSCREEN_VERTEX = `#version 300 es
in vec2 aPosition;
void main() { gl_Position = vec4(aPosition, 0.0, 1.0); }
`;

export type Uniforms = Readonly<Record<string, number | readonly number[]>>;

export interface Pass {
  /** Runs the shader over the whole target. Textures are bound in the order given. */
  draw(target: Target | null, width: number, height: number, uniforms: Uniforms, textures?: Readonly<Record<string, WebGLTexture>>): void;
  dispose(): void;
}
export interface Target { readonly texture: WebGLTexture; readonly framebuffer: WebGLFramebuffer; readonly width: number; readonly height: number }

function compile(gl: WebGL2RenderingContext, type: number, source: string): WebGLShader {
  const shader = gl.createShader(type)!;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  return shader;
}

export function createProgram(gl: WebGL2RenderingContext, vertex: string, fragment: string, attributes: readonly string[] = []): WebGLProgram {
  const program = gl.createProgram()!;
  const parts = [compile(gl, gl.VERTEX_SHADER, vertex), compile(gl, gl.FRAGMENT_SHADER, fragment)];
  parts.forEach((part) => gl.attachShader(program, part));
  attributes.forEach((name, index) => gl.bindAttribLocation(program, index, name));
  gl.linkProgram(program);
  // Asking about each shader first would make the browser wait for it, so ask once at the end.
  if (!gl.getProgramParameter(program, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error([gl.getProgramInfoLog(program), ...parts.map((part) => gl.getShaderInfoLog(part))].filter(Boolean).join("\n") || "Shader did not link.");
  parts.forEach((part) => gl.deleteShader(part));
  return program;
}

export function setUniforms(gl: WebGL2RenderingContext, program: WebGLProgram, uniforms: Uniforms): void {
  for (const [name, value] of Object.entries(uniforms)) {
    const at = gl.getUniformLocation(program, name);
    if (!at) continue;
    if (typeof value === "number") gl.uniform1f(at, value);
    else if (value.length === 2) gl.uniform2fv(at, value);
    else if (value.length === 3) gl.uniform3fv(at, value);
    else if (value.length === 4 || value.length > 16) gl.uniform4fv(at, value);
    else gl.uniformMatrix4fv(at, false, value);
  }
}

export function createPass(gl: WebGL2RenderingContext, fragment: string): Pass {
  const program = createProgram(gl, FULLSCREEN_VERTEX, fragment);
  const buffer = gl.createBuffer()!;
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, "aPosition");
  return {
    draw(target, width, height, uniforms, textures = {}) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, target?.framebuffer ?? null);
      gl.viewport(0, 0, width, height);
      gl.useProgram(program);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.enableVertexAttribArray(position);
      gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
      setUniforms(gl, program, { uResolution: [width, height], ...uniforms });
      Object.entries(textures).forEach(([name, texture], unit) => {
        gl.activeTexture(gl.TEXTURE0 + unit);
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.uniform1i(gl.getUniformLocation(program, name), unit);
      });
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    dispose() { gl.deleteProgram(program); gl.deleteBuffer(buffer); },
  };
}

/** A texture that can be drawn into. Uses real light levels (brighter than white) when the card can. */
export function createTarget(gl: WebGL2RenderingContext, width: number, height: number, bright: boolean): Target {
  const texture = gl.createTexture()!;
  const framebuffer = gl.createFramebuffer()!;
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texImage2D(gl.TEXTURE_2D, 0, bright ? gl.RGBA16F : gl.RGBA8, width, height, 0, gl.RGBA, bright ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE, null);
  for (const key of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, key, gl.CLAMP_TO_EDGE);
  for (const key of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, key, gl.LINEAR);
  gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
  gl.clearColor(0, 0, 0, 0);
  gl.clear(gl.COLOR_BUFFER_BIT);
  return { texture, framebuffer, width, height };
}

export function disposeTarget(gl: WebGL2RenderingContext, target: Target | null): void {
  if (!target) return;
  gl.deleteFramebuffer(target.framebuffer);
  gl.deleteTexture(target.texture);
}

/** A repeating picture of smooth noise: broad clouds, thin filaments and fine grain in three channels. */
export function createNoiseTexture(gl: WebGL2RenderingContext): WebGLTexture {
  const size = 256;
  const random = (x: number, y: number, seed: number) => {
    let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(seed, 1274126177);
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  };
  const noise = (x: number, y: number, cells: number, seed: number) => {
    const gx = x * cells / size, gy = y * cells / size;
    const ix = Math.floor(gx), iy = Math.floor(gy);
    const sx = gx - ix, sy = gy - iy;
    const fx = sx * sx * (3 - 2 * sx), fy = sy * sy * (3 - 2 * sy);
    const at = (dx: number, dy: number) => random((ix + dx) % cells, (iy + dy) % cells, seed);
    return (at(0, 0) * (1 - fx) + at(1, 0) * fx) * (1 - fy) + (at(0, 1) * (1 - fx) + at(1, 1) * fx) * fy;
  };
  const pixels = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y += 1) for (let x = 0; x < size; x += 1) {
    let cloud = 0, thread = 0, grain = 0, weight = .5;
    for (let octave = 0; octave < 5; octave += 1) {
      const cells = 4 << octave;
      cloud += noise(x, y, cells, octave) * weight;
      thread += (1 - Math.abs(noise(x, y, cells, octave + 9) * 2 - 1)) * weight;
      grain += noise(x, y, Math.min(128, cells * 4), octave + 21) * weight;
      weight *= .5;
    }
    pixels.set([cloud, thread, grain, 1].map((value) => Math.min(255, value * 263)), (y * size + x) * 4);
  }
  const texture = gl.createTexture()!;
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, size, size, 0, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  return texture;
}
