import { useEffect, useRef } from "react";

// Red ink that trails the pointer: a small Navier-Stokes fluid simulation on the GPU.
const CONFIG = {
  simResolution: 48,
  dyeResolution: 384,
  densityDissipation: 5.5,
  velocityDissipation: 3.8,
  pressure: 0.12,
  pressureIterations: 6,
  curl: 1.2,
  splatRadius: 0.035,
  splatForce: 1700,
};

const BASE_VERTEX = `
  precision highp float;
  attribute vec2 aPosition;
  varying vec2 vUv, vL, vR, vT, vB;
  uniform vec2 texelSize;
  void main () {
    vUv = aPosition * 0.5 + 0.5;
    vL = vUv - vec2(texelSize.x, 0.0);
    vR = vUv + vec2(texelSize.x, 0.0);
    vT = vUv + vec2(0.0, texelSize.y);
    vB = vUv - vec2(0.0, texelSize.y);
    gl_Position = vec4(aPosition, 0.0, 1.0);
  }`;

const FRAGMENTS = {
  clear: `
    precision mediump float;
    varying highp vec2 vUv;
    uniform sampler2D uTexture;
    uniform float value;
    void main () { gl_FragColor = value * texture2D(uTexture, vUv); }`,
  display: `
    precision highp float;
    varying vec2 vUv;
    uniform sampler2D uTexture;
    void main () {
      vec3 c = texture2D(uTexture, vUv).rgb;
      float a = max(c.r, max(c.g, c.b));
      gl_FragColor = vec4(c, a);
    }`,
  splat: `
    precision highp float;
    varying vec2 vUv;
    uniform sampler2D uTarget;
    uniform float aspectRatio;
    uniform vec3 color;
    uniform vec2 point;
    uniform float radius;
    void main () {
      vec2 p = vUv - point.xy;
      p.x *= aspectRatio;
      vec3 splat = exp(-dot(p, p) / radius) * color;
      gl_FragColor = vec4(texture2D(uTarget, vUv).xyz + splat, 1.0);
    }`,
  advection: `
    precision highp float;
    varying vec2 vUv;
    uniform sampler2D uVelocity;
    uniform sampler2D uSource;
    uniform vec2 texelSize;
    uniform float dt;
    uniform float dissipation;
    void main () {
      vec2 coord = vUv - dt * texture2D(uVelocity, vUv).xy * texelSize;
      gl_FragColor = texture2D(uSource, coord) / (1.0 + dissipation * dt);
    }`,
  divergence: `
    precision mediump float;
    varying highp vec2 vUv, vL, vR, vT, vB;
    uniform sampler2D uVelocity;
    void main () {
      float L = texture2D(uVelocity, vL).x;
      float R = texture2D(uVelocity, vR).x;
      float T = texture2D(uVelocity, vT).y;
      float B = texture2D(uVelocity, vB).y;
      vec2 C = texture2D(uVelocity, vUv).xy;
      if (vL.x < 0.0) { L = -C.x; }
      if (vR.x > 1.0) { R = -C.x; }
      if (vT.y > 1.0) { T = -C.y; }
      if (vB.y < 0.0) { B = -C.y; }
      gl_FragColor = vec4(0.5 * (R - L + T - B), 0.0, 0.0, 1.0);
    }`,
  curl: `
    precision mediump float;
    varying highp vec2 vUv, vL, vR, vT, vB;
    uniform sampler2D uVelocity;
    void main () {
      float L = texture2D(uVelocity, vL).y;
      float R = texture2D(uVelocity, vR).y;
      float T = texture2D(uVelocity, vT).x;
      float B = texture2D(uVelocity, vB).x;
      gl_FragColor = vec4(0.5 * (R - L - T + B), 0.0, 0.0, 1.0);
    }`,
  vorticity: `
    precision highp float;
    varying vec2 vUv, vL, vR, vT, vB;
    uniform sampler2D uVelocity;
    uniform sampler2D uCurl;
    uniform float curl;
    uniform float dt;
    void main () {
      float L = texture2D(uCurl, vL).x;
      float R = texture2D(uCurl, vR).x;
      float T = texture2D(uCurl, vT).x;
      float B = texture2D(uCurl, vB).x;
      float C = texture2D(uCurl, vUv).x;
      vec2 force = 0.5 * vec2(abs(T) - abs(B), abs(R) - abs(L));
      force /= length(force) + 0.0001;
      force *= curl * C;
      force.y *= -1.0;
      vec2 velocity = texture2D(uVelocity, vUv).xy + force * dt;
      gl_FragColor = vec4(clamp(velocity, -1000.0, 1000.0), 0.0, 1.0);
    }`,
  pressure: `
    precision mediump float;
    varying highp vec2 vUv, vL, vR, vT, vB;
    uniform sampler2D uPressure;
    uniform sampler2D uDivergence;
    void main () {
      float L = texture2D(uPressure, vL).x;
      float R = texture2D(uPressure, vR).x;
      float T = texture2D(uPressure, vT).x;
      float B = texture2D(uPressure, vB).x;
      float divergence = texture2D(uDivergence, vUv).x;
      gl_FragColor = vec4((L + R + B + T - divergence) * 0.25, 0.0, 0.0, 1.0);
    }`,
  gradient: `
    precision mediump float;
    varying highp vec2 vUv, vL, vR, vT, vB;
    uniform sampler2D uPressure;
    uniform sampler2D uVelocity;
    void main () {
      float L = texture2D(uPressure, vL).x;
      float R = texture2D(uPressure, vR).x;
      float T = texture2D(uPressure, vT).x;
      float B = texture2D(uPressure, vB).x;
      vec2 velocity = texture2D(uVelocity, vUv).xy - vec2(R - L, T - B);
      gl_FragColor = vec4(velocity, 0.0, 1.0);
    }`,
};

type Program = { program: WebGLProgram; uniforms: Record<string, WebGLUniformLocation> };
type FBO = { texture: WebGLTexture; fbo: WebGLFramebuffer; width: number; height: number; texelX: number; texelY: number; attach: (id: number) => number };
type DoubleFBO = { read: FBO; write: FBO; swap: () => void; width: number; height: number; texelX: number; texelY: number };

const inkColor = () => ({ r: 0.8 + Math.random() * 0.2, g: Math.random() * 0.01, b: Math.random() * 0.02 });

export default function FluidCursor() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const params = { alpha: true, depth: false, stencil: false, antialias: false, preserveDrawingBuffer: false };
    const gl2 = canvas.getContext("webgl2", params);
    const gl = (gl2 ?? canvas.getContext("webgl", params)) as WebGL2RenderingContext | null;
    if (!gl) return;

    let halfFloat: number;
    let formatRGBA: { internal: number; format: number };
    let formatRG: { internal: number; format: number };
    let formatR: { internal: number; format: number };
    if (gl2) {
      gl.getExtension("EXT_color_buffer_float");
      gl.getExtension("OES_texture_float_linear");
      halfFloat = gl.HALF_FLOAT;
      formatRGBA = { internal: gl.RGBA16F, format: gl.RGBA };
      formatRG = { internal: gl.RG16F, format: gl.RG };
      formatR = { internal: gl.R16F, format: gl.RED };
    } else {
      const ext = gl.getExtension("OES_texture_half_float");
      gl.getExtension("OES_texture_half_float_linear");
      if (!ext) return;
      halfFloat = ext.HALF_FLOAT_OES;
      formatRGBA = formatRG = formatR = { internal: gl.RGBA, format: gl.RGBA };
    }

    const compile = (type: number, source: string) => {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      return shader;
    };
    const vertex = compile(gl.VERTEX_SHADER, BASE_VERTEX);
    const makeProgram = (fragment: string): Program => {
      const program = gl.createProgram()!;
      gl.attachShader(program, vertex);
      gl.attachShader(program, compile(gl.FRAGMENT_SHADER, fragment));
      gl.bindAttribLocation(program, 0, "aPosition");
      gl.linkProgram(program);
      const uniforms: Record<string, WebGLUniformLocation> = {};
      const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS);
      for (let i = 0; i < count; i++) {
        const name = gl.getActiveUniform(program, i)!.name;
        uniforms[name] = gl.getUniformLocation(program, name)!;
      }
      return { program, uniforms };
    };
    const programs = Object.fromEntries(Object.entries(FRAGMENTS).map(([key, source]) => [key, makeProgram(source)])) as Record<keyof typeof FRAGMENTS, Program>;

    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, -1, 1, 1, 1, 1, -1]), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array([0, 1, 2, 0, 2, 3]), gl.STATIC_DRAW);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.enableVertexAttribArray(0);

    const blit = (target: FBO | null) => {
      if (target) {
        gl.viewport(0, 0, target.width, target.height);
        gl.bindFramebuffer(gl.FRAMEBUFFER, target.fbo);
      } else {
        gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      }
      gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0);
    };

    const createFBO = (width: number, height: number, format: { internal: number; format: number }): FBO => {
      gl.activeTexture(gl.TEXTURE0);
      const texture = gl.createTexture()!;
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D, 0, format.internal, width, height, 0, format.format, halfFloat, null);
      const fbo = gl.createFramebuffer()!;
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
      gl.viewport(0, 0, width, height);
      gl.clear(gl.COLOR_BUFFER_BIT);
      return {
        texture, fbo, width, height, texelX: 1 / width, texelY: 1 / height,
        attach(id) {
          gl.activeTexture(gl.TEXTURE0 + id);
          gl.bindTexture(gl.TEXTURE_2D, texture);
          return id;
        },
      };
    };
    const createDouble = (width: number, height: number, format: { internal: number; format: number }): DoubleFBO => {
      let a = createFBO(width, height, format);
      let b = createFBO(width, height, format);
      return {
        width, height, texelX: a.texelX, texelY: a.texelY,
        get read() { return a; },
        get write() { return b; },
        swap() { [a, b] = [b, a]; },
      };
    };

    const resolution = (size: number) => {
      let aspect = gl.drawingBufferWidth / gl.drawingBufferHeight;
      if (aspect < 1) aspect = 1 / aspect;
      const min = Math.round(size);
      const max = Math.round(size * aspect);
      return gl.drawingBufferWidth > gl.drawingBufferHeight ? { width: max, height: min } : { width: min, height: max };
    };

    let dye: DoubleFBO, velocity: DoubleFBO, divergence: FBO, curl: FBO, pressure: DoubleFBO;
    const initBuffers = () => {
      const sim = resolution(CONFIG.simResolution);
      const dyeRes = resolution(CONFIG.dyeResolution);
      dye = createDouble(dyeRes.width, dyeRes.height, formatRGBA);
      velocity = createDouble(sim.width, sim.height, formatRG);
      divergence = createFBO(sim.width, sim.height, formatR);
      curl = createFBO(sim.width, sim.height, formatR);
      pressure = createDouble(sim.width, sim.height, formatR);
    };

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      const width = Math.floor(canvas.clientWidth * ratio);
      const height = Math.floor(canvas.clientHeight * ratio);
      if (canvas.width === width && canvas.height === height) return false;
      canvas.width = width;
      canvas.height = height;
      return true;
    };
    resize();
    initBuffers();

    const pointer = { x: 0, y: 0, prevX: 0, prevY: 0, dx: 0, dy: 0, moved: false, color: inkColor() };
    const aspect = () => canvas.width / canvas.height;
    const correctRadius = (radius: number) => (aspect() > 1 ? radius * aspect() : radius);

    const splat = (x: number, y: number, dx: number, dy: number, color: { r: number; g: number; b: number }) => {
      const p = programs.splat;
      gl.useProgram(p.program);
      gl.uniform1i(p.uniforms.uTarget, velocity.read.attach(0));
      gl.uniform1f(p.uniforms.aspectRatio, aspect());
      gl.uniform2f(p.uniforms.point, x, y);
      gl.uniform3f(p.uniforms.color, dx, dy, 0);
      gl.uniform1f(p.uniforms.radius, correctRadius(CONFIG.splatRadius / 100));
      blit(velocity.write);
      velocity.swap();
      gl.uniform1i(p.uniforms.uTarget, dye.read.attach(0));
      gl.uniform3f(p.uniforms.color, color.r, color.g, color.b);
      blit(dye.write);
      dye.swap();
    };

    const step = (dt: number) => {
      gl.disable(gl.BLEND);
      const use = (p: Program, texel: { texelX: number; texelY: number }) => {
        gl.useProgram(p.program);
        if (p.uniforms.texelSize) gl.uniform2f(p.uniforms.texelSize, texel.texelX, texel.texelY);
        return p.uniforms;
      };
      let u = use(programs.curl, velocity);
      gl.uniform1i(u.uVelocity, velocity.read.attach(0));
      blit(curl);

      u = use(programs.vorticity, velocity);
      gl.uniform1i(u.uVelocity, velocity.read.attach(0));
      gl.uniform1i(u.uCurl, curl.attach(1));
      gl.uniform1f(u.curl, CONFIG.curl);
      gl.uniform1f(u.dt, dt);
      blit(velocity.write);
      velocity.swap();

      u = use(programs.divergence, velocity);
      gl.uniform1i(u.uVelocity, velocity.read.attach(0));
      blit(divergence);

      u = use(programs.clear, velocity);
      gl.uniform1i(u.uTexture, pressure.read.attach(0));
      gl.uniform1f(u.value, CONFIG.pressure);
      blit(pressure.write);
      pressure.swap();

      u = use(programs.pressure, velocity);
      gl.uniform1i(u.uDivergence, divergence.attach(0));
      for (let i = 0; i < CONFIG.pressureIterations; i++) {
        gl.uniform1i(u.uPressure, pressure.read.attach(1));
        blit(pressure.write);
        pressure.swap();
      }

      u = use(programs.gradient, velocity);
      gl.uniform1i(u.uPressure, pressure.read.attach(0));
      gl.uniform1i(u.uVelocity, velocity.read.attach(1));
      blit(velocity.write);
      velocity.swap();

      u = use(programs.advection, velocity);
      gl.uniform1i(u.uVelocity, velocity.read.attach(0));
      gl.uniform1i(u.uSource, velocity.read.attach(0));
      gl.uniform1f(u.dt, dt);
      gl.uniform1f(u.dissipation, CONFIG.velocityDissipation);
      blit(velocity.write);
      velocity.swap();

      gl.uniform1i(u.uVelocity, velocity.read.attach(0));
      gl.uniform1i(u.uSource, dye.read.attach(1));
      gl.uniform1f(u.dissipation, CONFIG.densityDissipation);
      blit(dye.write);
      dye.swap();
    };

    const render = () => {
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.enable(gl.BLEND);
      gl.useProgram(programs.display.program);
      gl.uniform1i(programs.display.uniforms.uTexture, dye.read.attach(0));
      blit(null);
    };

    let last = performance.now();
    let frame = 0;
    const update = () => {
      const now = performance.now();
      const dt = Math.min((now - last) / 1000, 0.016666);
      last = now;
      if (resize()) initBuffers();
      if (pointer.moved) {
        pointer.moved = false;
        splat(pointer.x, pointer.y, pointer.dx * CONFIG.splatForce, pointer.dy * CONFIG.splatForce, pointer.color);
      }
      step(dt);
      render();
      frame = requestAnimationFrame(update);
    };
    frame = requestAnimationFrame(update);

    const ratio = () => canvas.width / canvas.clientWidth;
    let first = true;
    const onMove = (event: MouseEvent) => {
      const x = (event.clientX * ratio()) / canvas.width;
      const y = 1 - (event.clientY * ratio()) / canvas.height;
      pointer.prevX = first ? x : pointer.x;
      pointer.prevY = first ? y : pointer.y;
      first = false;
      pointer.x = x;
      pointer.y = y;
      const a = aspect();
      pointer.dx = (x - pointer.prevX) * (a < 1 ? a : 1);
      pointer.dy = (y - pointer.prevY) / (a > 1 ? a : 1);
      pointer.moved = Math.abs(pointer.dx) > 0 || Math.abs(pointer.dy) > 0;
    };
    const onDown = (event: MouseEvent) => {
      onMove(event);
      const color = inkColor();
      splat(pointer.x, pointer.y, 10 * (Math.random() - 0.5), 30 * (Math.random() - 0.5), { r: color.r * 10, g: color.g * 10, b: color.b * 10 });
    };
    const recolor = window.setInterval(() => (pointer.color = inkColor()), 600);
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mousedown", onDown);

    return () => {
      cancelAnimationFrame(frame);
      window.clearInterval(recolor);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mousedown", onDown);
    };
  }, []);

  return <canvas ref={canvasRef} className="fluid-cursor" aria-hidden="true" />;
}
