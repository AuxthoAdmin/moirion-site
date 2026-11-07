/* Auxtho Moirion: pure rain simulation and painter, imported from iPhone df0b63a488e281eb72dc614975944864183bd83f.
   No React, native bridge, sensor, journal, location, network or persistence code.
   Readable snapshot; origin hashes: scripts/rain-engine-source.json. */
var MoirionRain = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
  var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);

  // <stdin>
  var stdin_exports = {};
  __export(stdin_exports, {
    LivingWorld: () => LivingWorld,
    paintLivingWorld: () => paintLivingWorld
  });

  // ../moirion-conversation-dev/iphone/src/lib/rain-physics.ts
  var RAIN_RADIUS = 2.2;
  var RAIN_DROP_AREA = Math.PI * RAIN_RADIUS ** 2;
  var RAIN_LIMIT = 448;
  var STEP = 1 / 120;
  var H = RAIN_RADIUS * 4;
  var H2 = H * H;
  var REST_DENSITY = 0.9;
  var POLY6 = 4 / (Math.PI * H ** 8);
  var SPIKY = -30 / (Math.PI * H ** 5);
  var clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
  function rainSolidContact(p, r) {
    const radius = clamp(r.radius ?? 0, 0, Math.min(r.width, r.height) / 2);
    const dx = p.x - r.x - r.width / 2, dy = p.y - r.y - r.height / 2;
    const qx = Math.abs(dx) - (r.width / 2 - radius), qy = Math.abs(dy) - (r.height / 2 - radius);
    const ox = Math.max(qx, 0), oy = Math.max(qy, 0), length = Math.hypot(ox, oy);
    const distance = length + Math.min(Math.max(qx, qy), 0) - radius;
    if (length > 1e-8) return { distance, x: Math.sign(dx) * ox / length, y: Math.sign(dy) * oy / length };
    return qx > qy ? { distance, x: dx < 0 ? -1 : 1, y: 0 } : { distance, x: 0, y: dy < 0 ? -1 : 1 };
  }
  function rainDropShape(p) {
    const stretch = p.touching ? 1 : clamp(1 + Math.hypot(p.vx, p.vy) * 0.012, 1, 4);
    return { rx: RAIN_RADIUS / Math.sqrt(stretch), ry: RAIN_RADIUS * Math.sqrt(stretch), angle: Math.atan2(p.vy, p.vx) - Math.PI / 2 };
  }
  var RainFluid = class {
    constructor(random = Math.random) {
      __publicField(this, "particles", []);
      __publicField(this, "width", 1);
      __publicField(this, "height", 1);
      __publicField(this, "emittedDrops", 0);
      __publicField(this, "drainedDrops", 0);
      __publicField(this, "accumulator", 0);
      __publicField(this, "emission", 0);
      __publicField(this, "nextId", 1);
      __publicField(this, "elapsed", 0);
      __publicField(this, "lastImpact", /* @__PURE__ */ new Map());
      __publicField(this, "random");
      this.random = random;
    }
    get emittedArea() {
      return this.emittedDrops * RAIN_DROP_AREA;
    }
    get drainedArea() {
      return this.drainedDrops * RAIN_DROP_AREA;
    }
    get retainedArea() {
      return this.particles.length * RAIN_DROP_AREA;
    }
    resize(width, height) {
      if (![width, height].every(Number.isFinite) || width < RAIN_RADIUS * 2 || height < RAIN_RADIUS * 2) return;
      const sx = width / this.width, sy = height / this.height;
      for (const p of this.particles) {
        p.x = clamp(p.x * sx, RAIN_RADIUS, width - RAIN_RADIUS);
        p.y = clamp(p.y * sy, RAIN_RADIUS, height - RAIN_RADIUS);
      }
      this.width = width;
      this.height = height;
    }
    addDrop(x, y, vx = 0, vy = 0) {
      if (this.particles.length >= RAIN_LIMIT || ![x, y, vx, vy].every(Number.isFinite)) return false;
      this.particles.push({ id: this.nextId++, x: clamp(x, RAIN_RADIUS, this.width - RAIN_RADIUS), y: clamp(y, RAIN_RADIUS, this.height - RAIN_RADIUS), vx: clamp(vx, -300, 300), vy: clamp(vy, -300, 300), touching: false, wet: false });
      this.emittedDrops++;
      return true;
    }
    step(seconds, fall, obstacles, impulse = { x: 0, y: 0 }, emitting = true, flow = fall) {
      if (![seconds, fall.x, fall.y, impulse.x, impulse.y, flow.x, flow.y].every(Number.isFinite) || seconds <= 0) return;
      const length = Math.hypot(fall.x, fall.y);
      if (length < 1e-6) return;
      const g = { x: fall.x / length, y: fall.y / length };
      this.accumulator += Math.min(seconds, 0.05);
      const solids = obstacles.filter((r) => [r.x, r.y, r.width, r.height, r.radius ?? 0].every(Number.isFinite) && r.width > 0 && r.height > 0).slice(0, 24);
      while (this.accumulator + 1e-9 >= STEP) {
        this.accumulator -= STEP;
        this.elapsed += STEP;
        if (emitting) {
          this.emission += STEP * 18;
          if (this.emission >= 1) {
            this.emission -= 1;
            const edge = this.random(), gust = (this.random() - 0.5) * 28;
            this.addDrop(
              Math.abs(g.x) > Math.abs(g.y) ? g.x > 0 ? RAIN_RADIUS : this.width - RAIN_RADIUS : RAIN_RADIUS + edge * (this.width - 2 * RAIN_RADIUS),
              Math.abs(g.x) > Math.abs(g.y) ? RAIN_RADIUS + edge * (this.height - 2 * RAIN_RADIUS) : g.y > 0 ? RAIN_RADIUS : this.height - RAIN_RADIUS,
              g.x * 210 + g.y * gust,
              g.y * 210 - g.x * gust
            );
          }
        }
        this.integrate(g, solids, impulse, flow);
        for (let i = this.particles.length - 1; i >= 0; i--) {
          const p = this.particles[i], margin = RAIN_RADIUS * 2 - 0.01;
          if (p.x <= -margin || p.x >= this.width + margin || p.y <= -margin || p.y >= this.height + margin) {
            this.lastImpact.delete(p.id);
            this.particles.splice(i, 1);
            this.drainedDrops++;
          }
        }
      }
    }
    neighbors() {
      const grid = /* @__PURE__ */ new Map(), pairs = [];
      for (let i = 0; i < this.particles.length; i++) {
        const p = this.particles[i], cx = Math.floor(p.x / H), cy = Math.floor(p.y / H);
        for (let y = cy - 1; y <= cy + 1; y++) for (let x = cx - 1; x <= cx + 1; x++) {
          for (const j of grid.get(`${x},${y}`) ?? []) {
            const q = this.particles[j], dx = p.x - q.x, dy = p.y - q.y, d2 = dx * dx + dy * dy;
            if (d2 < H2) {
              const d = Math.sqrt(d2);
              pairs.push({ a: i, b: j, dx: d > 1e-8 ? dx / d : p.id % 2 ? 1 : -1, dy: d > 1e-8 ? dy / d : 0, d, weight: POLY6 * (H2 - d2) ** 3 * RAIN_DROP_AREA });
            }
          }
        }
        const key = `${cx},${cy}`, bucket = grid.get(key);
        if (bucket) bucket.push(i);
        else grid.set(key, [i]);
      }
      return pairs;
    }
    constrain(p, solids, impact) {
      for (const r of solids) {
        if (p.x < r.x - RAIN_RADIUS || p.x > r.x + r.width + RAIN_RADIUS || p.y < r.y - RAIN_RADIUS || p.y > r.y + r.height + RAIN_RADIUS) continue;
        const hit = rainSolidContact(p, r);
        if (hit.distance <= RAIN_RADIUS + 1e-6) {
          if (hit.distance < RAIN_RADIUS) impact?.(hit, r);
          const push = Math.max(0, RAIN_RADIUS - hit.distance);
          p.x += hit.x * push;
          p.y += hit.y * push;
          p.touching = true;
          p.wet = true;
        }
      }
    }
    integrate(g, solids, impulse, flow) {
      const particles = this.particles, n = particles.length;
      const ox = new Float64Array(n), oy = new Float64Array(n);
      const incidentX = new Float64Array(n), incidentY = new Float64Array(n);
      const impactX = new Float64Array(n), impactY = new Float64Array(n), impactSpeed = new Float64Array(n), impactTangent = new Float64Array(n);
      for (let i = 0; i < n; i++) {
        const p = particles[i];
        p.touching = false;
        this.constrain(p, solids);
        ox[i] = p.x;
        oy[i] = p.y;
        const drag = Math.exp(-STEP * 2.4);
        const acceleration = p.wet && Math.hypot(flow.x, flow.y) > 0.01 ? flow : g;
        let filmX = 0, filmY = 0;
        for (const solid of solids) {
          const hit = rainSolidContact(p, solid), tx = -hit.y, ty = hit.x;
          if (hit.distance > RAIN_RADIUS + 0.2 || hit.x * g.x + hit.y * g.y > -0.7) continue;
          if (Math.abs(tx * g.x + ty * g.y) < 0.15) {
            const offset = (p.x - solid.x - solid.width / 2) * tx + (p.y - solid.y - solid.height / 2) * ty;
            const direction = Math.abs(offset) > 0.05 ? Math.sign(offset) : p.id % 2 ? 1 : -1;
            filmX = tx * direction * 115;
            filmY = ty * direction * 115;
          }
        }
        p.vx = (p.vx + (acceleration.x * 550 + filmX + clamp(impulse.x, -1.5, 1.5) * 420) * STEP) * drag;
        p.vy = (p.vy + (acceleration.y * 550 + filmY + clamp(impulse.y, -1.5, 1.5) * 420) * STEP) * drag;
        incidentX[i] = p.vx;
        incidentY[i] = p.vy;
        p.x += p.vx * STEP;
        p.y += p.vy * STEP;
      }
      const density = new Float64Array(n), gx = new Float64Array(n), gy = new Float64Array(n), sum = new Float64Array(n), lambda = new Float64Array(n), dx = new Float64Array(n), dy = new Float64Array(n);
      for (let iteration = 0; iteration < 3; iteration++) {
        const pairs = this.neighbors();
        density.fill(POLY6 * H ** 6 * RAIN_DROP_AREA);
        gx.fill(0);
        gy.fill(0);
        sum.fill(0);
        dx.fill(0);
        dy.fill(0);
        for (const pair of pairs) {
          const { a, b, weight, d } = pair;
          density[a] += weight;
          density[b] += weight;
          const grad = SPIKY * (H - d) ** 2 * RAIN_DROP_AREA / REST_DENSITY, x = pair.dx * grad, y = pair.dy * grad;
          gx[a] += x;
          gy[a] += y;
          gx[b] -= x;
          gy[b] -= y;
          sum[a] += x * x + y * y;
          sum[b] += x * x + y * y;
        }
        for (let i = 0; i < n; i++) lambda[i] = -Math.max(0, density[i] / REST_DENSITY - 1) / (sum[i] + gx[i] ** 2 + gy[i] ** 2 + 1e-3);
        for (const pair of pairs) {
          const { a, b, d } = pair;
          const pressure = (lambda[a] + lambda[b]) * SPIKY * (H - d) ** 2 * RAIN_DROP_AREA / REST_DENSITY;
          const separation = Math.max(0, RAIN_RADIUS * 1.8 - d) * 0.5;
          const collected = (particles[a].wet || particles[a].runoff) && (particles[b].wet || particles[b].runoff);
          const cohesion = d > RAIN_RADIUS * 2 ? Math.min(collected ? 0.06 : 8e-3, (d - RAIN_RADIUS * 2) * (collected ? 0.018 : 2e-3)) : 0;
          const correction = clamp(pressure + separation - cohesion, -0.06, RAIN_RADIUS * 0.45);
          dx[a] += pair.dx * correction;
          dy[a] += pair.dy * correction;
          dx[b] -= pair.dx * correction;
          dy[b] -= pair.dy * correction;
        }
        for (let i = 0; i < n; i++) {
          const p = particles[i], length = Math.hypot(dx[i], dy[i]), scale = length > RAIN_RADIUS * 0.45 ? RAIN_RADIUS * 0.45 / length : 1;
          p.x += dx[i] * scale;
          p.y += dy[i] * scale;
          this.constrain(p, solids, (normal, solid) => {
            const speed = -(incidentX[i] * normal.x + incidentY[i] * normal.y);
            if (speed < 70 || speed <= impactSpeed[i] || this.elapsed - (this.lastImpact.get(p.id) ?? -1) < 0.24) return;
            impactSpeed[i] = speed;
            impactX[i] = normal.x;
            impactY[i] = normal.y;
            const tx = -normal.y, ty = normal.x, downhill = tx * g.x + ty * g.y;
            const offset = (p.x - solid.x - solid.width / 2) * tx + (p.y - solid.y - solid.height / 2) * ty;
            impactTangent[i] = Math.abs(downhill) > 0.15 ? Math.sign(downhill) : Math.abs(offset) > 0.05 ? Math.sign(offset) : p.id % 2 ? 1 : -1;
          });
        }
      }
      for (let i = 0; i < n; i++) {
        const p = particles[i];
        p.vx = clamp((p.x - ox[i]) / STEP, -300, 300);
        p.vy = clamp((p.y - oy[i]) / STEP, -300, 300);
        if (impactSpeed[i] > 0) {
          const nx = impactX[i], ny = impactY[i], inward = p.vx * nx + p.vy * ny;
          const bounce = Math.min(78, impactSpeed[i] * 0.26);
          const spread = Math.min(100, impactSpeed[i] * 0.32) * impactTangent[i];
          p.vx = clamp(p.vx + nx * (bounce - inward) - ny * spread, -300, 300);
          p.vy = clamp(p.vy + ny * (bounce - inward) + nx * spread, -300, 300);
          this.lastImpact.set(p.id, this.elapsed);
        }
      }
      const contacts = this.neighbors();
      const parents = Array.from({ length: n }, (_, i) => i);
      const root = (start) => {
        let i = start;
        while (parents[i] !== i) {
          parents[i] = parents[parents[i]];
          i = parents[i];
        }
        return i;
      };
      for (const pair of contacts) if (pair.d <= RAIN_RADIUS * 2.5) parents[root(pair.a)] = root(pair.b);
      const wet = /* @__PURE__ */ new Set();
      for (let i = 0; i < n; i++) if (particles[i].touching) wet.add(root(i));
      for (let i = 0; i < n; i++) {
        particles[i].wet = wet.has(root(i));
        if (particles[i].wet) particles[i].runoff = true;
      }
      for (const pair of contacts) {
        const a = particles[pair.a], b = particles[pair.b], weight = Math.min(0.08, pair.weight * 0.12);
        const x = (b.vx - a.vx) * weight, y = (b.vy - a.vy) * weight;
        a.vx += x;
        a.vy += y;
        b.vx -= x;
        b.vy -= y;
      }
    }
  };

  // ../moirion-conversation-dev/iphone/src/lib/living-background.ts
  var clamp2 = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  function screenGravity(x, y) {
    if (!Number.isFinite(x) || !Number.isFinite(y)) return { x: 0, y: 0 };
    const length = Math.hypot(x, y);
    return length < 1e-6 ? { x: 0, y: 0 } : { x: x / length, y: y / length };
  }
  function followDirection(current, target, follow) {
    const angle = Math.atan2(current.y, current.x);
    const difference = Math.atan2(Math.sin(Math.atan2(target.y, target.x) - angle), Math.cos(Math.atan2(target.y, target.x) - angle));
    return { x: Math.cos(angle + difference * follow), y: Math.sin(angle + difference * follow) };
  }
  function polygonArea(points) {
    return Math.abs(points.reduce((sum, a, i) => {
      const b = points[(i + 1) % points.length];
      return sum + a.x * b.y - b.x * a.y;
    }, 0)) / 2;
  }
  function cutToWater(width, height, gravity, level) {
    const polygon = [{ x: 0, y: 0 }, { x: width, y: 0 }, { x: width, y: height }, { x: 0, y: height }];
    const result = [];
    for (let i = 0; i < polygon.length; i++) {
      const a = polygon[i], b = polygon[(i + 1) % polygon.length];
      const da = a.x * gravity.x + a.y * gravity.y - level;
      const db = b.x * gravity.x + b.y * gravity.y - level;
      if (da >= 0) result.push(a);
      if (da >= 0 !== db >= 0) {
        const t = da / (da - db);
        result.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
      }
    }
    return result;
  }
  function waterPolygon(width, height, gravity, area) {
    if (width <= 0 || height <= 0 || area <= 0) return [];
    const extent = width + height;
    let low = -extent, high = extent;
    const target = clamp2(area, 0, width * height * 0.16);
    for (let i = 0; i < 28; i++) {
      const mid2 = (low + high) / 2;
      if (polygonArea(cutToWater(width, height, gravity, mid2)) > target) low = mid2;
      else high = mid2;
    }
    return cutToWater(width, height, gravity, (low + high) / 2);
  }
  var LivingWorld = class {
    constructor(scene, random = Math.random) {
      __publicField(this, "width", 1);
      __publicField(this, "height", 1);
      __publicField(this, "gravity", { x: 0, y: 1 });
      // Precipitation has its own downward fall even when screen-plane gravity is
      // zero. Pooled water/snow retain their last resting shape in that pose.
      __publicField(this, "fallDirection", { x: 0, y: 1 });
      __publicField(this, "particles", []);
      __publicField(this, "rain");
      __publicField(this, "fish", []);
      __publicField(this, "snowDepth", 0);
      __publicField(this, "time", 0);
      __publicField(this, "emit", 0);
      __publicField(this, "scene");
      __publicField(this, "random");
      this.scene = scene;
      this.random = random;
      this.rain = new RainFluid(random);
    }
    resize(width, height) {
      if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) return;
      if (this.scene === "rain") {
        this.width = width;
        this.height = height;
        this.rain.resize(width, height);
        return;
      }
      const oldWidth = this.width, oldHeight = this.height;
      this.width = width;
      this.height = height;
      if (oldWidth > 1) {
        for (const p of [...this.particles, ...this.fish]) {
          p.x *= width / oldWidth;
          p.y *= height / oldHeight;
        }
      } else {
        this.snowDepth = 7;
        for (let i = 0; i < 5; i++) this.fish.push({ x: width * (0.12 + i * 0.18), y: height * (0.22 + i % 3 * 0.24), direction: i % 2 ? 1 : -1, scale: 0.65 + this.random() * 0.4, phase: this.random() * 6.28, species: i % 3 });
        for (let i = 0; i < (this.scene === "snow" ? 40 : 18); i++) {
          this.particles.push(this.particle(this.random() * width, this.random() * height));
        }
      }
    }
    particle(x, y) {
      return { x, y, vx: 0, vy: 0, size: 0.8 + this.random() * (this.scene === "snow" ? 2.7 : 1.5), phase: this.random() * 6.28 };
    }
    step(seconds, target, obstacles, movement = { x: 0, y: 0 }) {
      const dt = clamp2(Number.isFinite(seconds) ? seconds : 0, 0, 0.05);
      if (dt === 0) return;
      const impulse = { x: Number.isFinite(movement.x) ? clamp2(movement.x, -1.5, 1.5) : 0, y: Number.isFinite(movement.y) ? clamp2(movement.y, -1.5, 1.5) : 0 };
      if (!Number.isFinite(target.x) || !Number.isFinite(target.y)) return;
      const plane = Math.hypot(target.x, target.y);
      const force = Math.hypot(impulse.x, impulse.y);
      const resting = plane <= Math.sin(4 * Math.PI / 180) && force <= 0.08;
      if (resting && this.scene === "reef") return;
      const strength = resting ? 0 : clamp2(plane + force * 0.35, 0, 1);
      this.time += dt;
      let normal = screenGravity(target.x + impulse.x * 0.35, target.y + impulse.y * 0.35);
      if (normal.x === 0 && normal.y === 0) normal = screenGravity(target.x, target.y);
      if (!resting) this.gravity = followDirection(this.gravity, normal, 1 - Math.exp(-dt * 10 * strength));
      const g = this.gravity;
      if (this.scene === "reef") {
        for (const fish2 of this.fish) {
          fish2.x += (fish2.direction * (14 + fish2.scale * 9) + g.x * 5 + impulse.x * 15) * dt * strength;
          fish2.y += (Math.sin(this.time * 0.65 + fish2.phase) * 4 + impulse.y * 10) * dt * strength;
          fish2.y = clamp2(fish2.y, this.height * 0.14, this.height * 0.86);
          if (fish2.x < -65) {
            fish2.x = -65;
            fish2.direction = 1;
          }
          if (fish2.x > this.width + 65) {
            fish2.x = this.width + 65;
            fish2.direction = -1;
          }
        }
        for (const p of this.particles) {
          p.y -= dt * (7 + p.size * 5) * strength;
          p.x += (Math.sin(this.time + p.phase) * 4 - g.x * 10) * dt * strength;
          if (p.y < -8) {
            p.y = this.height + 8;
            p.x = this.random() * this.width;
          }
          p.x = (p.x + this.width) % this.width;
        }
        return;
      }
      const fallTarget = resting ? { x: 0, y: 1 } : normal;
      this.fallDirection = followDirection(this.fallDirection, fallTarget, 1 - Math.exp(-dt * 12));
      const fall = this.fallDirection;
      if (this.scene === "rain") {
        this.rain.step(dt, fall, obstacles, impulse, true, resting ? { x: 0, y: 0 } : g);
        return;
      }
      this.emit += dt * 9;
      const limit = 94;
      while (this.emit >= 1 && this.particles.length < limit) {
        const edge = this.random();
        const p = Math.abs(fall.x) > Math.abs(fall.y) ? this.particle(fall.x > 0 ? -5 : this.width + 5, edge * this.height) : this.particle(edge * this.width, fall.y > 0 ? -5 : this.height + 5);
        this.particles.push(p);
        this.emit--;
      }
      this.emit = Math.min(1, this.emit);
      const speed = 24;
      const keep = [];
      for (const p of this.particles) {
        p.vx += (fall.x * speed - p.vx) * Math.min(1, dt * 6);
        p.vy += (fall.y * speed - p.vy) * Math.min(1, dt * 6);
        p.vx += impulse.x * 280 * dt;
        p.vy += impulse.y * 280 * dt;
        p.x += (p.vx + Math.sin(this.time + p.phase) * (this.scene === "snow" ? 3.5 * (0.35 + 0.65 * strength) : 2 * strength)) * dt;
        p.y += p.vy * dt;
        if (p.x < -12 || p.x > this.width + 12 || p.y < -12 || p.y > this.height + 12) {
          this.snowDepth = Math.min(22, this.snowDepth + 0.035);
        } else keep.push(p);
      }
      this.particles = keep;
      if (this.scene === "snow" && Math.hypot(impulse.x, impulse.y) > 0.35 && this.particles.length < limit && this.snowDepth > 0) {
        const across = 0.2 + this.random() * 0.6;
        const p = Math.abs(g.x) > Math.abs(g.y) ? this.particle(g.x > 0 ? this.width - this.snowDepth - 2 : this.snowDepth + 2, this.height * across) : this.particle(this.width * across, g.y > 0 ? this.height - this.snowDepth - 2 : this.snowDepth + 2);
        p.vx = -g.x * 60 + impulse.x * 100;
        p.vy = -g.y * 60 + impulse.y * 100;
        this.particles.push(p);
        this.snowDepth = Math.max(0, this.snowDepth - dt * 2);
      }
    }
  };

  // ../moirion-conversation-dev/iphone/src/lib/rain-lens.ts
  var mid = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
  var cross = (a, b) => a.x * b.y - a.y * b.x;
  function rainLensArea(points) {
    let area = 0;
    for (let i = 0; i < points.length; i++) {
      const control = points[i], start = mid(points[(i + points.length - 1) % points.length], control);
      const end = mid(control, points[(i + 1) % points.length]);
      area += (cross(start, control) + cross(control, end)) / 3 + cross(start, end) / 6;
    }
    return Math.abs(area);
  }
  function rainLensContour(drop, rounded = false) {
    const shape = rainDropShape(rounded ? { ...drop, touching: true } : drop);
    const speed = Math.min(1, Math.hypot(drop.vx, drop.vy) / 230);
    const taper = rounded || drop.touching ? 0 : speed * 0.32;
    const variation = (drop.id * 0.61803398875 % 1 - 0.5) * 0.1;
    const raw = Array.from({ length: 20 }, (_, i) => {
      const a = i * Math.PI / 10, y = Math.sin(a);
      return { x: Math.cos(a) * (1 - taper * Math.max(0, -y) ** 2) * (1 + variation * y), y };
    });
    const scale = Math.sqrt(Math.PI / rainLensArea(raw));
    const stretch = Math.min(3.1, shape.ry / shape.rx);
    const rx = Math.sqrt(RAIN_DROP_AREA / (Math.PI * stretch)), ry = rx * stretch;
    const cos = Math.cos(shape.angle), sin = Math.sin(shape.angle);
    return raw.map((p) => {
      const x = p.x * scale * rx, y = p.y * scale * ry;
      return { x: x * cos - y * sin, y: x * sin + y * cos };
    });
  }
  function traceRainLens(ctx, points, x = 0, y = 0) {
    const first = mid(points[points.length - 1], points[0]);
    ctx.beginPath();
    ctx.moveTo(x + first.x, y + first.y);
    for (let i = 0; i < points.length; i++) {
      const control = points[i], end = mid(control, points[(i + 1) % points.length]);
      ctx.quadraticCurveTo(x + control.x, y + control.y, x + end.x, y + end.y);
    }
    ctx.closePath();
  }

  // ../moirion-conversation-dev/iphone/src/lib/rain-surface.ts
  var SUPPORT = RAIN_RADIUS * 4.5;
  var MAX_CELLS = 16384;
  var areaOf = (points) => Math.abs(points.reduce((sum, p, i) => {
    const q = points[(i + 1) % points.length];
    return sum + p.x * q.y - p.y * q.x;
  }, 0)) / 2;
  function groupsOf(drops) {
    const groups = [], seen = /* @__PURE__ */ new Set();
    for (let i = 0; i < drops.length; i++) {
      if (seen.has(i)) continue;
      const indices = [i], group = [];
      seen.add(i);
      for (let k = 0; k < indices.length; k++) {
        const a = drops[indices[k]];
        group.push(a);
        for (let j = 0; j < drops.length; j++) {
          if (!seen.has(j) && (a.x - drops[j].x) ** 2 + (a.y - drops[j].y) ** 2 < (SUPPORT * 1.8) ** 2) {
            seen.add(j);
            indices.push(j);
          }
        }
      }
      groups.push(group);
    }
    return groups;
  }
  function fraction(level, lo, mid2, hi) {
    if (level <= lo) return 1;
    if (level >= hi) return 0;
    return level < mid2 ? 1 - (level - lo) ** 2 / ((mid2 - lo) * (hi - lo)) : (hi - level) ** 2 / ((hi - lo) * (hi - mid2));
  }
  function cut(vertices, level) {
    const polygon = [], edge = [];
    for (let i = 0; i < vertices.length; i++) {
      const a = vertices[i], b = vertices[(i + 1) % vertices.length];
      const inside = a.value >= level;
      if (inside) polygon.push({ x: a.x, y: a.y });
      if (inside !== b.value >= level) {
        const t = (level - a.value) / (b.value - a.value);
        const point = { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
        polygon.push(point);
        edge.push(point);
      }
    }
    return { polygon, edge };
  }
  function rainSurface(particles) {
    const drops = particles.slice(0, RAIN_LIMIT).filter((p) => (p.wet || p.runoff) && Number.isFinite(p.x) && Number.isFinite(p.y));
    const result = { polygons: [], highlights: [], beads: [], area: 0, budget: drops.length * RAIN_DROP_AREA, cells: 0 };
    for (const group of groupsOf(drops)) {
      if (group.length === 1) {
        const p = group[0], count = 24, angle = Math.PI * 2 / count;
        result.beads.push(p);
        const radius = Math.sqrt(2 * RAIN_DROP_AREA / (count * Math.sin(angle)));
        const polygon = Array.from({ length: count }, (_, i) => ({ x: p.x + Math.cos(i * angle) * radius, y: p.y + Math.sin(i * angle) * radius }));
        result.polygons.push(polygon);
        result.area += RAIN_DROP_AREA;
        for (let i = 0; i < count; i++) {
          const a = polygon[i], b = polygon[(i + 1) % count];
          if (((a.x + b.x) / 2 - p.x) * -0.6 + ((a.y + b.y) / 2 - p.y) * -0.8 > 0) result.highlights.push([a, b]);
        }
        continue;
      }
      const minX = Math.min(...group.map((p) => p.x)) - SUPPORT, minY = Math.min(...group.map((p) => p.y)) - SUPPORT;
      const spanX = Math.max(...group.map((p) => p.x)) + SUPPORT - minX;
      const spanY = Math.max(...group.map((p) => p.y)) + SUPPORT - minY;
      let cell = RAIN_RADIUS * 0.7;
      while (Math.ceil(spanX / cell) * Math.ceil(spanY / cell) > MAX_CELLS) cell *= 1.25;
      const cols = Math.ceil(spanX / cell), rows = Math.ceil(spanY / cell), stride = cols + 1;
      const field = new Float64Array(stride * (rows + 1));
      for (const p of group) {
        const x0 = Math.max(0, Math.floor((p.x - SUPPORT - minX) / cell)), x1 = Math.min(cols, Math.ceil((p.x + SUPPORT - minX) / cell));
        const y0 = Math.max(0, Math.floor((p.y - SUPPORT - minY) / cell)), y1 = Math.min(rows, Math.ceil((p.y + SUPPORT - minY) / cell));
        for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
          const d2 = (minX + x * cell - p.x) ** 2 + (minY + y * cell - p.y) ** 2;
          if (d2 < SUPPORT ** 2) field[y * stride + x] += (1 - d2 / SUPPORT ** 2) ** 3;
        }
      }
      const triangles = [], levels = [];
      let maximum = 0;
      for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
        const a = y * stride + x, b = a + 1, c = a + stride + 1, d = a + stride;
        for (const ids of [[a, b, c], [a, c, d]]) {
          const values = ids.map((id) => field[id]).sort((u, v) => u - v);
          if (!values[2]) continue;
          triangles.push(...ids);
          levels.push(...values);
          maximum = Math.max(maximum, values[2]);
        }
      }
      result.cells += cols * rows;
      const budget = group.length * RAIN_DROP_AREA, triangleArea = cell * cell / 2;
      const measured = (level) => {
        let area = 0;
        for (let i = 0; i < levels.length; i += 3) area += triangleArea * fraction(level, levels[i], levels[i + 1], levels[i + 2]);
        return area;
      };
      let low = 0, high = maximum;
      for (let i = 0; i < 16; i++) {
        const mid2 = (low + high) / 2;
        if (measured(mid2) > budget) low = mid2;
        else high = mid2;
      }
      for (let i = 0; i < triangles.length; i += 3) {
        const vertices = triangles.slice(i, i + 3).map((id) => ({ x: minX + id % stride * cell, y: minY + Math.floor(id / stride) * cell, value: field[id] }));
        if (Math.max(...vertices.map((v) => v.value)) <= high) continue;
        const { polygon, edge } = cut(vertices, high);
        if (polygon.length < 3) continue;
        result.polygons.push(polygon);
        result.area += areaOf(polygon);
        if (edge.length === 2) {
          const inside = vertices.filter((v) => v.value >= high);
          const x = inside.reduce((sum, v) => sum + v.x, 0) / inside.length;
          const y = inside.reduce((sum, v) => sum + v.y, 0) / inside.length;
          if (((edge[0].x + edge[1].x) / 2 - x) * -0.6 + ((edge[0].y + edge[1].y) / 2 - y) * -0.8 > 0) result.highlights.push([edge[0], edge[1]]);
        }
      }
    }
    return result;
  }

  // ../moirion-conversation-dev/iphone/src/lib/living-background-painter.ts
  function path(ctx, points) {
    if (!points.length) return;
    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    for (const p of points.slice(1)) ctx.lineTo(p.x, p.y);
    ctx.closePath();
  }
  function glassDrop(ctx, p, rounded = false) {
    const points = rainLensContour(p, rounded);
    const reach = Math.max(...points.map((q) => Math.hypot(q.x, q.y)));
    ctx.save();
    ctx.translate(p.x, p.y);
    traceRainLens(ctx, points, 0.25, 0.5);
    ctx.fillStyle = "rgba(25,43,49,.055)";
    ctx.fill();
    traceRainLens(ctx, points);
    const lens = ctx.createRadialGradient(-reach * 0.36, -reach * 0.48, 0.08, 0, 0, reach * 1.12);
    lens.addColorStop(0, "rgba(255,255,255,.22)");
    lens.addColorStop(0.35, "rgba(236,246,241,.025)");
    lens.addColorStop(0.72, "rgba(80,108,112,.06)");
    lens.addColorStop(1, "rgba(26,54,63,.42)");
    ctx.fillStyle = lens;
    ctx.fill();
    ctx.lineWidth = 0.35;
    ctx.strokeStyle = "rgba(31,59,63,.2)";
    ctx.stroke();
    ctx.clip();
    const reflection = ctx.createLinearGradient(-reach * 0.6, -reach * 0.8, reach * 0.6, reach * 0.8);
    reflection.addColorStop(0, "rgba(255,255,255,.62)");
    reflection.addColorStop(0.23, "rgba(255,255,255,.025)");
    reflection.addColorStop(0.55, "rgba(255,255,255,0)");
    reflection.addColorStop(0.82, "rgba(25,56,65,.17)");
    reflection.addColorStop(1, "rgba(247,255,248,.52)");
    ctx.fillStyle = reflection;
    ctx.fillRect(-reach, -reach, reach * 2, reach * 2);
    ctx.fillStyle = "rgba(255,255,255,.74)";
    ctx.beginPath();
    ctx.ellipse(-0.42, -0.62, 0.24, 0.13, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  function fish(ctx, f, time) {
    ctx.save();
    ctx.translate(f.x, f.y);
    ctx.scale(f.direction * f.scale, f.scale);
    ctx.rotate(Math.sin(time * 0.7 + f.phase) * 0.045);
    const tail = Math.sin(time * 3.2 + f.phase) * 3;
    const clown = f.species === 0, tang = f.species === 1;
    ctx.shadowColor = "#062c42";
    ctx.shadowBlur = 10;
    ctx.fillStyle = clown ? "#ff9455" : tang ? "#f6cd63" : "#d996df";
    ctx.beginPath();
    ctx.moveTo(-22, 0);
    ctx.lineTo(-45, -16 + tail);
    ctx.quadraticCurveTo(-37, tail, -45, 16 + tail);
    ctx.closePath();
    ctx.fill();
    const body = ctx.createLinearGradient(0, -19, 0, 19);
    body.addColorStop(0, clown ? "#ffd090" : tang ? "#65b9e0" : "#efb7e7");
    body.addColorStop(0.45, clown ? "#ed773b" : tang ? "#286ac0" : "#ae73c5");
    body.addColorStop(1, clown ? "#a84a2a" : tang ? "#204776" : "#6f4388");
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.ellipse(0, 0, tang ? 29 : 32, tang ? 21 : 17, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(0, 0, 32, tang ? 21 : 17, 0, 0, Math.PI * 2);
    ctx.clip();
    if (clown) {
      for (const x of [-21, -2, 20]) {
        ctx.strokeStyle = "#633e36";
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.moveTo(x - 4, -22);
        ctx.quadraticCurveTo(x + 8, 0, x - 2, 22);
        ctx.stroke();
        ctx.strokeStyle = "#fff5dd";
        ctx.lineWidth = 6;
        ctx.stroke();
      }
    } else if (tang) {
      ctx.strokeStyle = "#173658";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(-22, 1);
      ctx.bezierCurveTo(4, -15, 24, -14, 11, 4);
      ctx.bezierCurveTo(3, 12, -4, 2, -22, 1);
      ctx.stroke();
    }
    ctx.restore();
    ctx.fillStyle = clown ? "#e28a58aa" : "#a7d1df88";
    ctx.beginPath();
    ctx.moveTo(2, 3);
    ctx.quadraticCurveTo(-9, 20 + tail, -13, 2);
    ctx.fill();
    ctx.fillStyle = "#fff4da";
    ctx.beginPath();
    ctx.arc(23, -4, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#182a36";
    ctx.beginPath();
    ctx.arc(24, -4, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  function paintLivingWorld(ctx, world) {
    const { width: w, height: h, scene, gravity: g, time: t } = world;
    ctx.clearRect(0, 0, w, h);
    const bg = ctx.createLinearGradient(0, 0, w * 0.6, h);
    const colors = scene === "reef" ? ["#b6d8d6", "#4b9ca5", "#123f55"] : scene === "snow" ? ["#d5dfe8", "#f2f5f4", "#b3c5ce"] : ["#c7d0cf", "#e8ede7", "#a5b8b9"];
    bg.addColorStop(0, colors[0]);
    bg.addColorStop(0.5, colors[1]);
    bg.addColorStop(1, colors[2]);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
    if (scene === "reef") {
      ctx.save();
      ctx.globalAlpha = 0.075;
      for (let i = 0; i < 7; i++) {
        ctx.fillStyle = "#f3ffe9";
        ctx.beginPath();
        const x = w * i / 6 + Math.sin(t * 0.2 + i) * 16 + g.x * 14;
        ctx.moveTo(x, 0);
        ctx.lineTo(x + 35, 0);
        ctx.lineTo(x + 140, h);
        ctx.lineTo(x + 60, h);
        ctx.fill();
      }
      ctx.restore();
      for (let i = 0; i < 11; i++) {
        const x = i * w / 10, length = 20 + i % 4 * 12;
        ctx.strokeStyle = i % 2 ? "#d9a49a88" : "#7db3aa88";
        ctx.lineWidth = 4;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(x, h + 4);
        ctx.quadraticCurveTo(x - 9, h - length / 2, x + Math.sin(t * 0.6 + i) * 6, h - length);
        ctx.moveTo(x - 3, h - length * 0.4);
        ctx.lineTo(x - 13, h - length * 0.65);
        ctx.moveTo(x - 3, h - length * 0.55);
        ctx.lineTo(x + 10, h - length * 0.8);
        ctx.stroke();
      }
      for (const f of world.fish) fish(ctx, f, t);
      for (const p of world.particles) {
        ctx.strokeStyle = "#effffb66";
        ctx.lineWidth = 0.7;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 1.4, 0, Math.PI * 2);
        ctx.stroke();
      }
      return;
    }
    if (scene === "snow") {
      const glow = ctx.createRadialGradient(w * 0.3, h * 0.2, 0, w * 0.5, h * 0.5, Math.max(w, h) * 0.7);
      glow.addColorStop(0, "#ffffff55");
      glow.addColorStop(1, "#7393ad00");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);
      const bed = waterPolygon(w, h, g, w * world.snowDepth);
      path(ctx, bed);
      ctx.fillStyle = "#fafdf3bb";
      ctx.fill();
      ctx.fillStyle = "#ffffffc9";
      ctx.shadowColor = "#ffffff";
      ctx.shadowBlur = 4;
      for (const p of world.particles) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.shadowBlur = 0;
      return;
    }
    const water = rainSurface(world.rain.particles);
    ctx.save();
    ctx.beginPath();
    for (const polygon of water.polygons) {
      ctx.moveTo(polygon[0].x, polygon[0].y);
      for (let i = 1; i < polygon.length; i++) ctx.lineTo(polygon[i].x, polygon[i].y);
      ctx.closePath();
    }
    const liquid = ctx.createLinearGradient(0, 0, w, h);
    liquid.addColorStop(0, "rgba(243,251,246,.18)");
    liquid.addColorStop(0.45, "rgba(130,162,161,.055)");
    liquid.addColorStop(1, "rgba(38,75,85,.16)");
    ctx.fillStyle = liquid;
    ctx.fill();
    ctx.clip();
    ctx.beginPath();
    for (const [a, b] of water.highlights) {
      ctx.moveTo(a.x + 0.8, a.y + 1.1);
      ctx.lineTo(b.x + 0.8, b.y + 1.1);
    }
    ctx.strokeStyle = "rgba(28,56,65,.28)";
    ctx.lineWidth = 1.6;
    ctx.lineCap = "round";
    ctx.stroke();
    ctx.beginPath();
    for (const [a, b] of water.highlights) {
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
    }
    ctx.strokeStyle = "rgba(255,255,255,.84)";
    ctx.lineWidth = 0.85;
    ctx.stroke();
    ctx.restore();
    for (const p of world.rain.particles) if (!p.wet && !p.runoff) glassDrop(ctx, p);
    for (const p of water.beads) glassDrop(ctx, p, true);
  }
  return __toCommonJS(stdin_exports);
})();
