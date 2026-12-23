import { FRAGMENT_SHADER, VERTEX_SHADER } from "./halftone-shaders.ts";

/** 0부터 1 사이의 값 */
export type Rgb = [number, number, number];

/** canvas 왼쪽 위를 기준으로 한 CSS px */
export interface Rect {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface HalftoneColors {
  foreground: Rgb;
  background: Rgb;
  a: Rgb;
  b: Rgb;
  c: Rgb;
}

export interface StageSize {
  width: number;
  height: number;
  contentLeft: number;
  contentWidth: number;
  headlineTop: number;
}

interface Point {
  x: number;
  y: number;
}

export interface ShapePlacement {
  gap: number;
  radius: number;
  home: Point;
}

export interface Halftone {
  start(): void;
  stop(): void;
  renderStill(): void;
  meet(): void;
  setColors(colors: HalftoneColors): void;
  resize(size: StageSize): void;
  pointTo(x: number, y: number, holdMs?: number): void;
  releasePointer(): void;
  destroy(): void;
}

interface HalftoneOptions {
  size: StageSize;
  colors: HalftoneColors;
  readQuietZones: () => Rect[];
}

const COMPACT_MAX_WIDTH = 900;
const NAVBAR_HEIGHT = 64;
const MAX_PIXEL_RATIO = 2;
const MAX_QUIET_ZONES = 6;
const FLOATS_PER_DOT = 5;
const MEET_SECONDS = 1.5;
const STILL_NEARNESS = 0.6;

export function parseHslTriplet(value: string): Rgb {
  const [hue, saturation, lightness] = value.trim().split(/\s+/).map(parseFloat);
  const s = saturation / 100;
  const l = lightness / 100;
  const chroma = s * Math.min(l, 1 - l);
  const channel = (offset: number) => {
    const k = (offset + hue / 30) % 12;
    return l - chroma * Math.max(-1, Math.min(k - 3, 9 - k, 1));
  };

  return [channel(0), channel(8), channel(4)];
}

export function placeShapes({
  width,
  height,
  contentLeft,
  contentWidth,
  headlineTop,
}: StageSize): ShapePlacement {
  if (width <= COMPACT_MAX_WIDTH) {
    const emptyHeight = headlineTop - NAVBAR_HEIGHT;
    return {
      gap: Math.max(8.5, width / 52),
      radius: Math.max(60, Math.min(width * 0.275, emptyHeight * 0.47)),
      home: { x: width * 0.52, y: NAVBAR_HEIGHT + emptyHeight * 0.5 },
    };
  }

  return {
    gap: Math.max(11, width / 118),
    radius: Math.min(contentWidth * 0.2, height * 0.32),
    home: { x: contentLeft + contentWidth * 0.8, y: height * 0.43 },
  };
}

function scatterDots({ width, height }: StageSize, gap: number): Float32Array {
  const dots: number[] = [];
  const step = gap / Math.SQRT2;

  for (let y = 0, row = 0; y <= height + step; y += step, row++) {
    for (let x = (row % 2) * step; x <= width + step; x += step * 2) {
      dots.push(x, y, Math.random(), Math.random(), 0);
    }
  }

  const areaPerSparkle = width <= COMPACT_MAX_WIDTH ? 70 : 150;
  for (let left = (width * height) / areaPerSparkle; left > 0; left--) {
    dots.push(
      Math.random() * width,
      Math.random() * height,
      Math.random(),
      Math.random(),
      1
    );
  }

  return new Float32Array(dots);
}

function compileProgram(gl: WebGL2RenderingContext): WebGLProgram | null {
  const program = gl.createProgram();

  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX_SHADER],
    [gl.FRAGMENT_SHADER, FRAGMENT_SHADER],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }

  gl.linkProgram(program);
  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null;
}

interface Renderer {
  setDots(dots: Float32Array): void;
  setUniform(name: string, ...values: number[]): void;
  setQuietZones(zones: Float32Array): void;
  draw(background: Rgb): void;
  dispose(): void;
}

function createRenderer(gl: WebGL2RenderingContext): Renderer | null {
  const program = compileProgram(gl);
  if (!program) return null;

  const buffer = gl.createBuffer();
  const locations = new Map<string, WebGLUniformLocation | null>();
  let dotCount = 0;

  const locate = (name: string) => {
    if (!locations.has(name)) {
      locations.set(name, gl.getUniformLocation(program, name));
    }
    return locations.get(name) ?? null;
  };

  const stride = FLOATS_PER_DOT * Float32Array.BYTES_PER_ELEMENT;
  const position = gl.getAttribLocation(program, "p");
  const traits = gl.getAttribLocation(program, "z");

  gl.useProgram(program);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.enableVertexAttribArray(position);
  gl.enableVertexAttribArray(traits);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, stride, 0);
  gl.vertexAttribPointer(
    traits,
    3,
    gl.FLOAT,
    false,
    stride,
    2 * Float32Array.BYTES_PER_ELEMENT
  );

  return {
    setDots(dots) {
      dotCount = dots.length / FLOATS_PER_DOT;
      gl.bufferData(gl.ARRAY_BUFFER, dots, gl.STATIC_DRAW);
    },
    setUniform(name, ...values) {
      const location = locate(name);
      if (values.length === 1) gl.uniform1fv(location, values);
      if (values.length === 2) gl.uniform2fv(location, values);
      if (values.length === 3) gl.uniform3fv(location, values);
    },
    setQuietZones(zones) {
      gl.uniform4fv(locate("Q"), zones);
    },
    draw(background) {
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
      gl.clearColor(...background, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.POINTS, 0, dotCount);
    },
    dispose() {
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    },
  };
}

/** WebGL2를 쓸 수 없으면 null을 돌려준다. */
export function createHalftone(
  canvas: HTMLCanvasElement,
  options: HalftoneOptions
): Halftone | null {
  const gl = canvas.getContext("webgl2", { antialias: false, alpha: false });
  if (!gl) return null;

  let renderer = createRenderer(gl);
  if (!renderer) return null;

  let { size, colors } = options;
  let placement = placeShapes(size);
  let dots = scatterDots(size, placement.gap);
  let pixelRatio = 1;

  let time = 0;
  let lastFrameAt = 0;
  let frame = 0;
  let isRunning = false;
  let meetLeft = 0;
  let nearness = 0;

  let isFollowing = false;
  let followUntil = 0;
  const pointer: Point = { x: 0, y: 0 };
  const quietZones = new Float32Array(MAX_QUIET_ZONES * 4);

  const aim = (): [Point, Point] => {
    const angle = Math.sin(time * 0.33) * 0.5 + 0.42;
    const distance = (1.95 - 0.95 * nearness) * placement.radius;
    const dx = Math.cos(angle) * distance;
    const dy = Math.sin(angle) * distance;

    if (!isFollowing) {
      const { x, y } = placement.home;
      return [
        { x: x - dx / 2, y: y - dy / 2 },
        { x: x + dx / 2, y: y + dy / 2 },
      ];
    }

    const sideX = pointer.x > size.width * 0.6 ? -1 : 1;
    const sideY = pointer.y > size.height * 0.55 ? -1 : 1;
    return [
      { x: pointer.x, y: pointer.y },
      { x: pointer.x + sideX * dx, y: pointer.y + sideY * dy },
    ];
  };

  let [shapeA, shapeB] = aim();

  const updateQuietZones = () => {
    quietZones.fill(-9999);
    options
      .readQuietZones()
      .slice(0, MAX_QUIET_ZONES)
      .forEach(({ left, top, width, height }, index) => {
        quietZones.set(
          [left + width / 2, top + height / 2, width / 2, height / 2],
          index * 4
        );
      });
  };

  const draw = () => {
    if (!renderer) return;

    const { radius, gap } = placement;
    updateQuietZones();
    renderer.setQuietZones(quietZones);
    renderer.setUniform("R", size.width, size.height);
    renderer.setUniform("A", shapeA.x, shapeA.y);
    renderer.setUniform("B", shapeB.x, shapeB.y);
    renderer.setUniform("D", pixelRatio);
    renderer.setUniform("T", time);
    renderer.setUniform("ra", radius * (1 + Math.sin(time * 0.9) * 0.06));
    renderer.setUniform("rb", radius * (0.92 + Math.sin(time * 0.8 + 2) * 0.06));
    renderer.setUniform("gap", gap);
    renderer.setUniform("ink", ...colors.foreground);
    renderer.setUniform("bg", ...colors.background);
    renderer.setUniform("ca", ...colors.a);
    renderer.setUniform("cb", ...colors.b);
    renderer.setUniform("cc", ...colors.c);
    renderer.draw(colors.background);
  };

  const moveToward = (from: Point, to: Point, ratio: number): Point => ({
    x: from.x + (to.x - from.x) * ratio,
    y: from.y + (to.y - from.y) * ratio,
  });

  const tick = (now: number) => {
    const elapsed = Math.min(0.05, (now - lastFrameAt) / 1000);
    lastFrameAt = now;
    time += elapsed;

    if (followUntil && now > followUntil) {
      isFollowing = false;
      followUntil = 0;
    }

    meetLeft = Math.max(0, meetLeft - elapsed);
    const approach = (speed: number) => 1 - Math.exp(-elapsed * speed);
    nearness += ((meetLeft > 0 ? 1 : 0) - nearness) * approach(2.6);

    const [targetA, targetB] = aim();
    shapeA = moveToward(shapeA, targetA, approach(isFollowing ? 2.4 : 1.6));
    shapeB = moveToward(shapeB, targetB, approach(isFollowing ? 1.7 : 1.6));

    draw();
    frame = requestAnimationFrame(tick);
  };

  const pauseFrames = () => {
    cancelAnimationFrame(frame);
    frame = 0;
  };

  const resumeFrames = () => {
    if (!isRunning || !renderer || frame) return;
    lastFrameAt = performance.now();
    frame = requestAnimationFrame(tick);
  };

  const applySize = () => {
    pixelRatio = Math.min(MAX_PIXEL_RATIO, window.devicePixelRatio || 1);
    canvas.width = Math.round(size.width * pixelRatio);
    canvas.height = Math.round(size.height * pixelRatio);
    renderer?.setDots(dots);
  };

  const handleContextLost = (event: Event) => {
    event.preventDefault();
    renderer = null;
    pauseFrames();
    // 끊긴 canvas는 브라우저가 불투명한 흰색으로 칠해 글자를 가린다.
    canvas.style.visibility = "hidden";
  };

  const handleContextRestored = () => {
    renderer = createRenderer(gl);
    if (!renderer) return;
    renderer.setDots(dots);
    draw();
    canvas.style.visibility = "";
    resumeFrames();
  };

  canvas.addEventListener("webglcontextlost", handleContextLost);
  canvas.addEventListener("webglcontextrestored", handleContextRestored);
  applySize();
  draw();

  return {
    start() {
      isRunning = true;
      resumeFrames();
    },
    stop() {
      isRunning = false;
      pauseFrames();
    },
    renderStill() {
      nearness = STILL_NEARNESS;
      [shapeA, shapeB] = aim();
      draw();
    },
    meet() {
      meetLeft = MEET_SECONDS;
    },
    setColors(nextColors) {
      colors = nextColors;
      draw();
    },
    resize(nextSize) {
      size = nextSize;
      placement = placeShapes(size);
      dots = scatterDots(size, placement.gap);
      applySize();
      draw();
    },
    pointTo(x, y, holdMs) {
      pointer.x = x;
      pointer.y = y;
      isFollowing = true;
      followUntil = holdMs ? performance.now() + holdMs : 0;
    },
    releasePointer() {
      isFollowing = false;
    },
    destroy() {
      isRunning = false;
      pauseFrames();
      canvas.removeEventListener("webglcontextlost", handleContextLost);
      canvas.removeEventListener("webglcontextrestored", handleContextRestored);
      renderer?.dispose();
      renderer = null;
      // 브라우저가 동시에 허용하는 WebGL 수가 적어서 바로 돌려준다.
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}
