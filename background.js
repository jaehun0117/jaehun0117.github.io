// 우주 배경
// 세로로 긴 그림을 <canvas>에 한 번만 그려 두고, 스크롤하면 그림이 천천히 따라 올라갑니다.
// 맨 위는 차가운 파랑·보라, 맨 아래는 뜨거운 주황·빨강입니다.
(() => {
  // ── 바꿔도 되는 숫자 ──────────────────────────────
  const SEED = 1;         // 다른 숫자로 바꾸면 빛줄기 배치가 달라집니다
  const LENGTH = 2.3;     // 그림 길이(화면 높이의 배수). 클수록 스크롤할 때 배경이 많이 움직입니다
  const STREAKS = 18;     // 화면 하나에 들어가는 빛줄기 수
  const LINES = 90;       // 화면 하나에 들어가는 가는 속도선 수
  const LANES = 4;        // 화면 하나에 들어가는 어두운 골 수
  const GLINTS = 12;      // 천천히 흘러가는 빛의 수
  // ─────────────────────────────────────────────

  // 바탕 그라데이션 [위치, 색]
  const BASE = [[0, "#05031A"], [0.28, "#1B0758"], [0.5, "#32064F"], [0.68, "#7A0A3C"], [0.85, "#B81D0A"], [1, "#4A0800"]];
  // 빛줄기 색 [자리(-1 = 맨 위, +1 = 맨 아래), 색]
  const COLORS = [
    [-0.70, "#00C8FF"], [-0.56, "#2A35FF"], [-0.44, "#00E5FF"], [-0.34, "#8A1CFF"], [-0.22, "#FF1FB4"],
    [-0.13, "#B026FF"], [0.04, "#FF6A00"], [0.17, "#FF1744"], [0.29, "#FF8A00"], [0.43, "#FF17A0"],
    [0.53, "#FF2A12"], [0.66, "#FFC400"], [0.76, "#FF4D00"],
  ];
  const WHITE = "#FFF2D9";
  const colorAt = (place) => COLORS.reduce((a, b) => (Math.abs(b[0] - place) < Math.abs(a[0] - place) ? b : a))[1];

  const TILT = Math.PI / 6;                       // 30도
  const COS = Math.cos(TILT), SIN = Math.sin(TILT);
  const MAX_PIXELS = 8e6;                         // 큰 화면에서 메모리를 아끼는 상한

  const { min, max, exp, abs, round, ceil } = Math;
  const clamp = (x) => min(1, max(0, x));
  const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const smooth = (a, b, t) => { t = clamp((t - a) / (b - a)); return t * t * (3 - 2 * t); };
  const randomFrom = (seed) => () => {            // 시드가 같으면 늘 같은 난수
    seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const makeCanvas = (w, h) => Object.assign(document.createElement("canvas"), { width: max(1, round(w)), height: max(1, round(h)) });

  // 빛줄기 하나를 가로로 누운 작은 그림으로 만듭니다. q는 길이 방향 위치(0 = 꼬리, 1 = 머리 끝)
  const Q_END = 1.3;
  function streakSprite(color, w, strength) {
    const reach = ceil(w * 2.6 * 2.3) + 1, wide = 256, tall = reach * 2;
    const [cr, cg, cb] = rgb(color), [wr, wg, wb] = rgb(WHITE);
    const canvas = makeCanvas(wide, tall), ctx = canvas.getContext("2d");
    const image = ctx.createImageData(wide, tall), data = image.data, row = wide * 4;
    const body = new Float32Array(wide), core = new Float32Array(wide);
    for (let x = 0; x < wide; x++) {
      const q = (x + 0.5) / wide * Q_END;
      // 꼬리는 투명에서 75% 지점까지 밝아지고, 80%부터는 가우시안으로 사라집니다
      body[x] = smooth(0, 0.75, q) * exp(-((max(q - 0.8, 0) / 0.2) ** 2)) * strength;
      core[x] = exp(-(((q - 0.8) / 0.16) ** 2)) * 0.9 * strength;
    }
    for (let y = 0; y < reach; y++) {             // 위아래가 같으므로 절반만 계산해 뒤집어 붙입니다
      const d = reach - y - 0.5;
      const halo = exp(-((d / (w * 2.6)) ** 2)) * 0.45;   // 넓은 번짐
      const solid = exp(-((d / w) ** 4));                 // 본체
      const hot = exp(-((d / (w * 0.28)) ** 2));          // 흰 심
      for (let x = 0, i = y * row; x < wide; x++, i += 4) {
        const h = halo * body[x], b = solid * body[x], c = hot * core[x];
        data[i] = 255 * (1 - (1 - cr * h) * (1 - cr * b) * (1 - wr * c));   // 셋을 차례로 screen 합성
        data[i + 1] = 255 * (1 - (1 - cg * h) * (1 - cg * b) * (1 - wg * c));
        data[i + 2] = 255 * (1 - (1 - cb * h) * (1 - cb * b) * (1 - wb * c));
        data[i + 3] = 255;
      }
      data.copyWithin((tall - 1 - y) * row, y * row, (y + 1) * row);
    }
    ctx.putImageData(image, 0, 0);
    return canvas;
  }

  // 어두운 골 하나: 가장자리와 양 끝이 부드러운 그림자
  function laneSprite() {
    const canvas = makeCanvas(96, 48), ctx = canvas.getContext("2d"), image = ctx.createImageData(96, 48);
    for (let y = 0, i = 3; y < 48; y++) for (let x = 0; x < 96; x++, i += 4) {
      const across = exp(-(((y + 0.5 - 24) / 15) ** 4)), ends = smooth(0, 0.3, x / 95) * smooth(1, 0.7, x / 95);
      image.data.set([3, 1, 14, 255 * 0.6 * across * ends], i - 3);
    }
    ctx.putImageData(image, 0, 0);
    return canvas;
  }

  // 밝은 부분(62% 이상)만 뽑아 흐린 뒤 screen 60%로 덧입힙니다. 작게 줄여서 계산하므로 빠릅니다
  function bloom(ctx, sigma) {
    const { width, height } = ctx.canvas, step = max(1, sigma / 2.5);
    let small = ctx.canvas;
    do {                                          // 절반씩 줄여야 가는 선이 사라지지 않습니다
      const next = makeCanvas(max(width / step, small.width / 2), max(height / step, small.height / 2));
      const nctx = next.getContext("2d");
      nctx.imageSmoothingQuality = "high";
      nctx.drawImage(small, 0, 0, next.width, next.height);
      small = next;
    } while (small.width > width / step + 1);
    const w = small.width, h = small.height, sctx = small.getContext("2d");
    const image = sctx.getImageData(0, 0, w, h), data = image.data, r = 8, kernel = [];
    for (let i = -r; i <= r; i++) kernel.push(exp(-((i / 2.5) ** 2) / 2) / (2.5 * Math.sqrt(2 * Math.PI)));
    const line = new Float32Array(max(w, h) + 2 * r);
    const blur = (from, to, count, length, next, gap) => {   // 한 줄씩 가우시안으로 흐리기
      for (let n = 0; n < count; n++) {
        for (let i = -r; i < length + r; i++) line[i + r] = from[n * next + min(length - 1, max(0, i)) * gap];
        for (let i = 0; i < length; i++) {
          let sum = 0;
          for (let j = 0; j <= 2 * r; j++) sum += line[i + j] * kernel[j];
          to[n * next + i * gap] = sum;
        }
      }
    };
    for (let k = 0; k < 3; k++) {
      const bright = new Float32Array(w * h), soft = new Float32Array(w * h);
      for (let i = 0; i < bright.length; i++) bright[i] = max(0, (data[i * 4 + k] / 255 - 0.62) / 0.38);
      blur(bright, soft, h, w, w, 1);             // 가로
      blur(soft, bright, w, h, 1, w);             // 세로
      for (let i = 0; i < bright.length; i++) data[i * 4 + k] = 255 * bright[i];
    }
    sctx.putImageData(image, 0, 0);
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = "screen";
    ctx.globalAlpha = 0.6;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(small, 0, 0, width, height);
    ctx.restore();
  }

  // W×T 크기 그림을 그립니다. H는 화면 높이(굵기의 기준)
  function paintSky(canvas, W, H, T, scale) {
    const random = randomFrom(SEED), between = (a, b) => a + (b - a) * random();
    const screens = T / H, half = W / 2 * SIN + T / 2 * COS, across = max(W, H * 0.75) / COS;
    canvas.width = round(W * scale);
    canvas.height = round(T * scale);
    const ctx = canvas.getContext("2d", { alpha: false });
    ctx.imageSmoothingQuality = "high";
    // 여기부터 가로축 = 빛이 흐르는 방향, 세로축 = 그에 수직인 방향(v)
    ctx.setTransform(scale * COS, scale * SIN, -scale * SIN, scale * COS, scale * W / 2, scale * T / 2);
    const along = (x, v) => (x * W - W / 2 + v * SIN) / COS;   // 화면 가로 위치(0~1) → 흐름 방향 위치

    // 1. 바탕
    const base = ctx.createLinearGradient(0, -half, 0, half);
    for (const [stop, color] of BASE) base.addColorStop(stop, color);
    ctx.fillStyle = base;
    ctx.fillRect(-W - T, -half - 2, 2 * (W + T), 2 * half + 4);

    // 2. 빛줄기
    ctx.globalCompositeOperation = "screen";
    const count = round(STREAKS * screens), edges = [];
    for (let i = 0; i < count; i++) {
      const place = -0.92 + 1.84 * (i + 0.5 + between(-0.45, 0.45)) / count;
      const color = colorAt(place);
      const thick = H * (i % 5 % 2 ? between(0.024, 0.035) : between(0.005, 0.016));   // 굵고 가는 것이 섞이게
      const w = thick / 1.82, v = place * half;
      edges.push([v - thick, v + thick]);
      const length = across * between(0.55, 1.15);
      const head = along((i * 0.618 + between(-0.08, 0.08)) % 1 * 0.95 + 0.2, v);
      const sprite = streakSprite(color, w * scale, between(0.8, 1));
      const tall = sprite.height / scale;
      ctx.drawImage(sprite, head - 0.8 * length, v - tall / 2, length * Q_END, tall);
    }

    // 3. 어두운 골: 빛줄기 사이의 넓은 틈을 60% 어둡게 해서 깊이를 만듭니다
    ctx.globalCompositeOperation = "source-over";
    edges.sort((a, b) => a[0] - b[0]);
    const gaps = edges.slice(1).map(([top], i) => [edges[i][1], top]).sort((a, b) => (b[1] - b[0]) - (a[1] - a[0]));
    const shade = laneSprite();
    for (const [top, bottom] of gaps.slice(0, round(LANES * screens))) {
      const v = (top + bottom) / 2, tall = max(H * 0.03, (bottom - top) * 1.5);
      const from = along(between(-0.35, -0.05), v), to = along(between(1.05, 1.35), v);
      ctx.drawImage(shade, from, v - tall / 2, to - from, tall);
    }

    // 4. 속도선
    ctx.globalCompositeOperation = "screen";
    for (let i = 0; i < LINES * screens; i++) {
      const place = between(-0.97, 0.97), v = place * half;
      const color = place < -0.45 ? "#00D5FF" : place < -0.05 ? "#9C4DFF" : place < 0.55 ? "#FFB000" : "#FF3D7F";
      const length = across * between(0.08, 0.36), start = along(between(-0.2, 1), v), thick = between(1, 3);
      const fade = ctx.createLinearGradient(start, 0, start + length * 1.4, 0);
      const [r, g, b] = rgb(color).map((x) => round(x * 255)), strength = between(0.4, 0.9);
      for (let s = 0; s <= 14; s++) {
        const q = s / 10;
        fade.addColorStop(s / 14, `rgba(${r},${g},${b},${(smooth(0, 1, q) * exp(-((max(q - 0.8, 0) / 0.22) ** 2)) * strength).toFixed(3)})`);
      }
      ctx.fillStyle = fade;
      ctx.fillRect(start, v - thick / 2, length * 1.4, thick);
    }

    // 5. 발광
    bloom(ctx, H * 0.0117 * scale);
  }

  // 검은 바탕의 빛 그림을 투명한 빛으로 바꿉니다 (다른 그림 위에 얹기 위해)
  function toLight(canvas) {
    const ctx = canvas.getContext("2d"), image = ctx.getImageData(0, 0, canvas.width, canvas.height), data = image.data;
    for (let i = 0; i < data.length; i += 4) {
      const light = max(data[i], data[i + 1], data[i + 2]);
      if (light) for (let k = 0; k < 3; k++) data[i + k] = data[i + k] / light * 255;
      data[i + 3] = light;
    }
    ctx.putImageData(image, 0, 0);
    return canvas;
  }

  // 초점 별: 세로가 더 긴 네 갈래 빛. unit이 클수록 별이 커집니다
  function paintStar(canvas, unit, scale) {
    const n = round(unit * 0.78 * scale), px = 1 / (unit * scale);
    canvas.width = canvas.height = n * 2;
    const ctx = canvas.getContext("2d", { willReadFrequently: true }), image = ctx.createImageData(n * 2, n * 2), data = image.data;
    const outer = rgb("#FF5A00"), inner = rgb("#FFC14D"), white = rgb("#FFF6E8");
    const side = n * 2, dark = [1, 1, 1];
    const add = (color, power) => {               // screen 합성: 남은 어둠에 곱해 나갑니다
      if (power > 0.001) for (let k = 0; k < 3; k++) dark[k] *= 1 - color[k] * power;
    };
    const spike = (along, across, reach) => {     // 끝으로 갈수록 가늘고 흐려지는 갈래
      const t = 1 - along / reach, w = 0.002 + 0.019 * t * t;
      if (t <= 0 || across > w * 9) return;
      add(inner, exp(-((across / (w * 3)) ** 2)) * t * t * 0.55);
      add(white, exp(-((across / w) ** 2)) * t ** 0.7);
    };
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {   // 네 귀퉁이가 같으므로 한쪽만 계산합니다
      const dx = (i + 0.5) * px, dy = (j + 0.5) * px, rr = dx * dx + dy * dy;
      dark[0] = dark[1] = dark[2] = 1;
      add(outer, exp(-rr / 0.09) * 0.55);
      add(inner, exp(-rr / 0.0144) * 0.9);
      add(white, exp(-rr / 0.0025));
      spike(dx, dy, 0.36);
      spike(dy, dx, 0.48);
      const up = (n - 1 - j) * side, down = (n + j) * side, left = n - 1 - i, right = n + i;
      for (let k = 0; k < 3; k++) {
        const value = 255 * (1 - dark[k]);
        data[(up + left) * 4 + k] = data[(up + right) * 4 + k] = data[(down + left) * 4 + k] = data[(down + right) * 4 + k] = value;
      }
    }
    for (let i = 3; i < data.length; i += 4) data[i] = 255;
    ctx.putImageData(image, 0, 0);
    bloom(ctx, unit * 0.0234 * scale);
    toLight(canvas);
  }

  // ── 화면에 배치 ──────────────────────────────
  const space = document.getElementById("space");
  const scene = document.createElement("div"), star = makeCanvas(1, 1);
  scene.className = "scene";
  star.className = "star";
  star.setAttribute("aria-hidden", "true");
  space.append(scene);
  space.after(star);
  const still = matchMedia("(prefers-reduced-motion: reduce)");   // 동작 줄이기 설정
  let W = 0, H = 0, T = 0, stopped = null;

  function build() {
    if (W === space.clientWidth && H === space.clientHeight && stopped === still.matches) return;
    W = space.clientWidth;
    H = space.clientHeight;
    stopped = still.matches;
    T = H * (stopped ? 1 : LENGTH);               // 정지 상태에서는 화면 하나에 전체 색을 담습니다
    const dpr = min(window.devicePixelRatio || 1, 2);
    const sky = makeCanvas(1, 1);
    paintSky(sky, W, H, T, min(dpr, Math.sqrt(MAX_PIXELS / (W * T))));
    scene.style.height = `${T}px`;
    scene.replaceChildren(sky, ...(stopped ? [] : [glints(dpr)]));
    shown = goal();
    place();
    space.classList.add("ready");
    setTimeout(() => {                            // 별은 배경을 띄운 다음에 따로 그립니다
      paintStar(star, min(H, W * 1.6) * 0.38, dpr);
      star.style.width = star.style.height = `${star.width / dpr}px`;
      star.classList.add("ready");
    });
  }

  // 빛줄기와 같은 방향으로 천천히 흘러가는 빛
  function glints(dpr) {
    const random = randomFrom(SEED + 1), between = (a, b) => a + (b - a) * random();
    const half = W / 2 * SIN + T / 2 * COS, flight = document.createElement("div");
    flight.className = "flight";
    for (let i = 0; i < GLINTS; i++) {
      const place = -0.88 + 1.76 * (i + between(0.2, 0.8)) / GLINTS, v = place * half;
      const color = colorAt(place);
      const length = max(W, H * 0.75) * between(0.22, 0.42);
      const glint = toLight(streakSprite(color, between(1.1, 2.2) * dpr, 1));
      const from = (-W * 0.6 + v * SIN) / COS - length * Q_END, to = (W * 0.6 + v * SIN) / COS;
      glint.style.width = `${length * Q_END}px`;
      glint.style.height = `${glint.height / dpr}px`;
      glint.style.top = `${v - glint.height / dpr / 2}px`;
      glint.style.setProperty("--from", `${from}px`);
      glint.style.setProperty("--to", `${to}px`);
      const seconds = (to - from) / between(30, 90);           // 초당 30~90px
      glint.style.animationDuration = `${seconds}s`;
      glint.style.animationDelay = `${-seconds * random()}s`;
      flight.append(glint);
    }
    return flight;
  }

  // 스크롤 위치에 맞춰 그림을 옮깁니다. 조금 늦게 따라와서 미끄러지듯 보입니다
  let shown = 0, last = 0, frame = 0;             // shown: 지금 보여 주는 위치(0 = 맨 위, 1 = 맨 아래)
  const goal = () => {
    const room = document.documentElement.scrollHeight - innerHeight;
    return room > 0 ? clamp(scrollY / room) : 0;
  };
  const place = () => { scene.style.transform = `translate3d(0, ${(-shown * (T - H)).toFixed(2)}px, 0)`; };
  function follow(now) {
    const target = goal(), passed = min(max(now - last, 0), 50);
    last = now;
    shown += (target - shown) * (1 - exp(-passed / 180));
    if (abs(target - shown) < 0.0002) shown = target;
    place();
    frame = shown === target ? 0 : requestAnimationFrame(follow);
  }
  addEventListener("scroll", () => {
    if (frame || stopped !== false) return;       // 이미 움직이는 중이거나 동작 줄이기 상태
    last = performance.now();
    frame = requestAnimationFrame(follow);
  }, { passive: true });

  let timer = 0;
  const rebuild = () => { clearTimeout(timer); timer = setTimeout(build, 200); };
  addEventListener("resize", rebuild);
  still.addEventListener("change", rebuild);
  requestAnimationFrame(() => setTimeout(build));  // 글자를 먼저 보여 준 뒤 그림을 그립니다
})();
