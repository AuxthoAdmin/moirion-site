/* Original, bounded decorative scenes. All state is local and disposable. */
(() => {
  const scenes = Object.freeze(['spring', 'summer', 'autumn', 'winter']);
  const palettes = {
    spring: ['#d5e3d6', '#f5e7e5', '#c1d6c8'],
    summer: ['#65afe7', '#b3dff2', '#e7f0e9'],
    autumn: ['#e4d1b5', '#f5e8d0', '#c5ad8a'],
    winter: ['#cbd7e4', '#eff1f4', '#acbfce'],
  };
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));

  class World {
    constructor(scene, random = Math.random) {
      if (!scenes.includes(scene)) throw new RangeError('Unknown decorative season');
      this.scene = scene; this.random = random;
      this.width = 1; this.height = 1; this.time = 0; this.particles = [];
      this.snowProfile = []; this.burst = []; this.lastShake = -1000;
      this.leafBase = []; this.leafPile = []; this.leafProfile = [];
    }
    get maxSnow() { return Math.min(28, this.height * .045); }
    get snowArea() { return this.snowProfile.reduce((sum, depth) => sum + depth, 0) * this.width / Math.max(1, this.snowProfile.length); }
    get maxLeafDepth() { return Math.min(44, this.height * .06); }
    resize(width, height) {
      if (![width, height].every(Number.isFinite) || width < 1 || height < 1) return;
      const previousWidth = this.width, previousHeight = this.height;
      this.width = width; this.height = height;
      if (this.particles.length) {
        for (const p of this.particles) { p.x *= width / previousWidth; p.y *= height / previousHeight; }
        this.snowProfile = this.snowProfile.map(depth => clamp(depth * previousWidth / width, 0, this.maxSnow));
        for (const p of this.burst) { p.x *= width / previousWidth; p.y *= height / previousHeight; }
        this.leafProfile = this.leafProfile.map(depth => Math.min(depth, this.maxLeafDepth));
        for (const p of [...this.leafBase, ...this.leafPile]) {
          p.x *= width / previousWidth; p.y = Math.min(p.y, this.maxLeafDepth);
        }
        return;
      }
      const limit = this.scene === 'winter' ? 62 : this.scene === 'summer' ? 16 : this.scene === 'spring' ? 34 : 24;
      const count = clamp(Math.ceil(width * height / (this.scene === 'winter' ? 7800 : 15000)), this.scene === 'winter' ? 34 : 14, limit);
      for (let id = 0; id < count; id++) {
        const depth = .15 + this.random() * .85;
        this.particles.push({ id, depth, x: this.random() * width, y: this.random() * height,
          phase: this.random() * Math.PI * 2, angle: this.random() * Math.PI * 2,
          spin: (this.random() - .5) * .8, kind: id % 3,
          speed: this.scene === 'winter' ? 10 + depth * 25 : this.scene === 'autumn' ? 14 + depth * 16 : 10 + depth * 15,
          size: this.scene === 'winter' ? .6 + depth ** 3 * 3.3 : this.scene === 'autumn' ? 6 + depth * 9 : 3 + depth * 4.5,
          tone: this.scene === 'autumn' ? Math.floor(this.random() * 6) : 0,
        });
      }
      // A light initial dusting makes the winter landscape readable at rest.
      if (this.scene === 'winter') this.snowProfile = Array.from({ length: 32 }, (_, i) => Math.min(this.maxSnow, 4 + Math.sin(i * .55) ** 2 * 2));
      if (this.scene === 'autumn') {
        this.leafProfile = Array(40).fill(3);
        const count = Math.min(60, Math.max(14, Math.ceil(width / 15)));
        // A sparse, stable floor layer stays under the bounded new arrivals.
        this.leafBase = Array.from({ length: count }, (_, id) => ({
          id, x: (id + this.random() * .7) / count * width, y: 2 + this.random() * 5,
          size: 8 + this.random() * 6, kind: id % 3, tone: id % 6,
          angle: this.random() * Math.PI * 2, phase: this.random() * Math.PI * 2,
          depth: .9, spin: 0, age: 1, arrival: 0,
        }));
      }
    }
    shake(strength = 1) {
      if (this.scene !== 'winter' || this.time - this.lastShake < .4 || this.snowArea < .5) return 0;
      const removed = this.snowArea, profile = [...this.snowProfile];
      const force = clamp(Number.isFinite(strength) ? strength : 1, .5, 1.8);
      this.lastShake = this.time;
      this.snowProfile.fill(0);
      const count = Math.min(48, Math.max(14, Math.ceil(removed / 70)));
      this.burst = Array.from({ length: count }, (_, id) => {
        const x = this.random() * this.width, bin = Math.min(31, Math.floor(x / this.width * 32));
        const life = .8 + this.random() * .8;
        return { id, x, y: this.height - profile[bin], vx: (this.random() - .5) * 180 * force,
          vy: -(45 + this.random() * 130) * force, life, maxLife: life,
          size: .8 + this.random() * 2, depth: .7, kind: 1, phase: 0, spin: 0 };
      });
      return removed;
    }
    step(seconds) {
      const dt = clamp(Number.isFinite(seconds) ? seconds : 0, 0, .05);
      if (!dt) return;
      this.time += dt;
      for (const p of this.leafPile) p.age = Math.min(1, p.age + dt);
      for (const p of this.particles) {
        if (this.scene === 'summer') {
          p.x = (p.x + dt * (3 + p.depth * 5)) % this.width;
          p.y = (p.y + Math.sin(this.time * .2 + p.phase) * dt * 2 + this.height) % this.height;
          continue;
        }
        const breeze = this.scene === 'winter' ? 5 : this.scene === 'spring' ? 9 : 14;
        p.x += (breeze + Math.sin(this.time * .55 + p.phase) * breeze) * dt * (.4 + p.depth);
        let descent = p.speed;
        if (this.scene === 'autumn') {
          descent *= .76 + Math.sin(this.time * 1.4 + p.phase) ** 2 * .38;
          const bin = clamp(Math.floor(p.x / this.width * this.leafProfile.length), 0, this.leafProfile.length - 1);
          const distance = this.height - this.leafProfile[bin] - p.y;
          if (distance < p.size * 2) descent *= .55; // Ease into the floor, not a hard cut.
          p.y += descent * dt;
          if (p.y + p.size * .35 >= this.height - this.leafProfile[bin]) {
            const arrival = p.angle + Math.sin(this.time * .65 + p.phase) * .65 + this.time * p.spin * .5;
            this.leafPile.push({ id: p.id, x: clamp(p.x, 0, this.width),
              y: Math.min(this.maxLeafDepth, Math.max(0, this.height - p.y)),
              size: p.size, kind: p.kind, tone: p.tone, depth: .95,
              angle: arrival + (this.random() - .5) * .8, arrival,
              phase: p.phase, spin: 0, age: 0,
            });
            if (this.leafPile.length > 100) this.leafPile.shift();
            for (let offset = -1; offset <= 1; offset++) {
              const index = clamp(bin + offset, 0, this.leafProfile.length - 1);
              this.leafProfile[index] = Math.min(this.maxLeafDepth, this.leafProfile[index] + p.size * (offset ? .045 : .15));
            }
            p.y = -24; p.x = this.random() * this.width; p.tone = Math.floor(this.random() * 6);
          }
        } else p.y += descent * dt;
        if (this.scene === 'winter') {
          const bin = clamp(Math.floor(p.x / this.width * this.snowProfile.length), 0, this.snowProfile.length - 1);
          if (p.y >= this.height - this.snowProfile[bin] - p.size) {
            // Small local drifts, capped so the writing surface stays open.
            this.snowProfile[bin] = Math.min(this.maxSnow, this.snowProfile[bin] + p.size * .2);
            p.y = -24; p.x = this.random() * this.width;
          }
        }
        if (p.y > this.height + 24) { p.y = -24; p.x = this.random() * this.width; }
        if (p.x > this.width + 32) p.x = -32;
        if (p.x < -32) p.x = this.width + 32;
      }
      for (const p of this.burst) { p.vy += 95 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt; }
      this.burst = this.burst.filter(p => p.life > 0 && p.x >= -24 && p.x <= this.width + 24 && p.y <= this.height + 24);
    }
  }

  function backdrop(ctx, world) {
    const { width: w, height: h, time: t, scene } = world;
    const colors = palettes[scene];
    const sky = ctx.createLinearGradient(0, 0, w * .65, h);
    sky.addColorStop(0, colors[0]); sky.addColorStop(.48, colors[1]); sky.addColorStop(1, colors[2]);
    ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);
    if (scene === 'summer') return; // The clear sky has its own sun and atmospheric haze.
    const light = ctx.createRadialGradient(w * (.23 + Math.sin(t * .045) * .035), h * .17, 0, w * .3, h * .2, Math.max(w, h) * .68);
    light.addColorStop(0, scene === 'summer' ? '#fff8dc9c' : '#ffffff70');
    light.addColorStop(1, '#ffffff00');
    ctx.fillStyle = light; ctx.fillRect(0, 0, w, h);
    // Broad, faint colour washes give depth without blur filters or image data.
    const shade = ctx.createRadialGradient(w * .9, h * .85, 0, w, h, Math.max(w, h) * .72);
    shade.addColorStop(0, scene === 'autumn' ? '#9b64331b' : scene === 'spring' ? '#927a9212' : '#4e72871a');
    shade.addColorStop(1, '#ffffff00'); ctx.fillStyle = shade; ctx.fillRect(0, 0, w, h);
  }

  function petal(ctx, p, time) {
    ctx.save(); ctx.translate(p.x, p.y);
    ctx.rotate(p.angle + Math.sin(time * .55 + p.phase) * .6 + time * p.spin * .4);
    ctx.scale(.28 + Math.abs(Math.cos(time * .7 + p.phase)) * .72, 1);
    const s = p.size;
    ctx.beginPath(); ctx.moveTo(0, s);
    ctx.bezierCurveTo(-s * 1.2, s * .3, -s * .85, -s, -s * .15, -s * .76);
    ctx.quadraticCurveTo(0, -s * .5, s * .2, -s * .8);
    ctx.bezierCurveTo(s * .95, -s, s * 1.05, s * .2, 0, s);
    ctx.closePath();
    const rose = ctx.createLinearGradient(-s, -s, s, s);
    rose.addColorStop(0, '#fff2eb'); rose.addColorStop(.5, p.kind ? '#edc4cd' : '#e9b0bf'); rose.addColorStop(1, '#d695ac');
    ctx.globalAlpha = .38 + p.depth * .45; ctx.fillStyle = rose; ctx.fill();
    ctx.strokeStyle = '#a55e7124'; ctx.lineWidth = .45; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, s * .8); ctx.quadraticCurveTo(-s * .1, 0, -s * .1, -s * .5);
    ctx.strokeStyle = '#fff5ee8a'; ctx.stroke(); ctx.restore();
  }

  // Each family has a lit edge, midtone, folded face and dry underside.
  const leafColours = [
    ['#ed9173', '#cc5540', '#8f3431', '#bb7960'],
    ['#f4c47a', '#dd8d40', '#a85b30', '#c99c68'],
    ['#f6e293', '#dcc15c', '#ab8734', '#c4b16c'],
    ['#d78b91', '#ad5868', '#773d51', '#ac8582'],
    ['#d1c78b', '#a8a86a', '#747d4e', '#aaa47b'],
    ['#e8c58a', '#c79b5d', '#926a3d', '#bb9b73'],
  ];

  function leafOutline(ctx, kind, s) {
    ctx.beginPath();
    if (kind === 0) {
      const points = [[0, 1], [-.25, .35], [-.8, .35], [-.57, .02], [-1, -.24], [-.52, -.3], [-.63, -.7], [-.2, -.52], [0, -1], [.19, -.56], [.64, -.77], [.5, -.25], [.98, -.27], [.6, .08], [.8, .4], [.23, .34]];
      ctx.moveTo(0, s);
      for (let i = 1; i < points.length; i++) {
        const [x, y] = points[i], [px, py] = points[i - 1];
        ctx.quadraticCurveTo((px * .45 + x * .55) * s, (py * .55 + y * .45) * s, x * s, y * s);
      }
    } else if (kind === 1) {
      ctx.moveTo(0, s * .9);
      ctx.bezierCurveTo(-s * .35, s * .2, -s * 1.2, -s * .3, -s * .8, -s * .65);
      ctx.quadraticCurveTo(-s * .35, -s, 0, -s * .66);
      ctx.quadraticCurveTo(s * .5, -s * 1.05, s * .9, -s * .65);
      ctx.bezierCurveTo(s * 1.1, -s * .2, s * .3, s * .3, 0, s * .9);
    } else {
      ctx.moveTo(0, s);
      ctx.bezierCurveTo(-s, s * .2, -s * .65, -s * .65, 0, -s);
      ctx.bezierCurveTo(s * .7, -s * .6, s * .95, s * .25, 0, s);
    }
    ctx.closePath();
  }

  function leaf(ctx, p, time, floor) {
    const s = p.size, grounded = floor !== undefined;
    const settle = grounded ? 1 - (1 - p.age) ** 3 : 0;
    const flip = Math.cos(time * .8 + p.phase);
    const angle = grounded ? p.arrival * (1 - settle) + p.angle * settle
      : p.angle + Math.sin(time * .65 + p.phase) * .65 + time * p.spin * .5;
    ctx.save(); ctx.translate(p.x, grounded ? floor - p.y + Math.sin(p.age * Math.PI * 2) * (1 - settle) * 2 : p.y);
    if (grounded) {
      ctx.save(); ctx.globalAlpha = .12; ctx.fillStyle = '#49321e';
      ctx.beginPath(); ctx.ellipse(2, 2, s * .9, s * .35, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      ctx.scale(1, .55 + .2 * (1 - settle));
    }
    ctx.rotate(angle);
    ctx.scale(grounded ? .82 : .16 + Math.abs(flip) * .84, 1);
    ctx.globalAlpha = grounded ? .96 : .5 + p.depth * .46;
    const colors = leafColours[p.tone];
    const blade = ctx.createLinearGradient(-s, -s * .3, s, s * .35);
    blade.addColorStop(0, colors[2]); blade.addColorStop(.32, colors[1]);
    blade.addColorStop(.48, colors[0]); blade.addColorStop(.57, !grounded && flip < 0 ? colors[3] : colors[1]);
    blade.addColorStop(1, colors[2]);
    leafOutline(ctx, p.kind, s); ctx.fillStyle = blade; ctx.fill();
    ctx.strokeStyle = '#78452555'; ctx.lineWidth = .45; ctx.stroke();
    // Curved secondary veins and a fine highlight on the raised midrib.
    ctx.beginPath();
    if (p.kind === 1) {
      for (let i = -3; i <= 3; i++) {
        ctx.moveTo(0, s * .8); ctx.quadraticCurveTo(i * s * .12, -s * .08, i * s * .23, -s * (.65 + .08 * (3 - Math.abs(i))));
      }
    } else {
      for (let i = 0; i < 4; i++) for (const side of [-1, 1]) {
        const y = s * (.58 - i * .3), spread = s * (.4 + Math.sin(i * .9) * .19);
        ctx.moveTo(0, y); ctx.quadraticCurveTo(side * spread * .5, y - s * .06, side * spread, y - s * .32);
      }
    }
    ctx.strokeStyle = '#6f4b365e'; ctx.lineWidth = .38; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, s * 1.32); ctx.quadraticCurveTo(-s * .05, s * .26, s * .03, -s * .76);
    ctx.strokeStyle = '#f9e2ab7a'; ctx.lineWidth = .55; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, s * 1.35); ctx.quadraticCurveTo(-s * .13, s * 1.05, 0, s * .72);
    ctx.strokeStyle = '#755036b0'; ctx.lineWidth = .7; ctx.stroke();
    // A small pale curled edge catches the light; no raster texture or blur.
    if (p.kind !== 1) {
      ctx.beginPath(); ctx.moveTo(s * .05, -s * .9);
      ctx.quadraticCurveTo(s * .27, -s * .62, s * .31, -s * .5);
      ctx.strokeStyle = '#f8dca86b'; ctx.lineWidth = .75; ctx.stroke();
    }
    ctx.restore();
  }

  function snow(ctx, p, time) {
    ctx.save(); ctx.translate(p.x, p.y); ctx.globalAlpha = .35 + p.depth * .6;
    if (p.life !== undefined) ctx.globalAlpha *= Math.min(1, p.life / .45);
    if (p.depth > .82 && p.kind === 0) {
      ctx.rotate(time * p.spin * .12 + p.phase);
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = i * Math.PI / 3, x = Math.cos(a) * p.size, y = Math.sin(a) * p.size;
        ctx.moveTo(0, 0); ctx.lineTo(x, y);
        for (const side of [-1, 1]) { ctx.moveTo(x * .68, y * .68); ctx.lineTo(x * .68 + Math.cos(a + side * 2.2) * p.size * .28, y * .68 + Math.sin(a + side * 2.2) * p.size * .28); }
      }
      ctx.lineWidth = .7; ctx.strokeStyle = '#fdfdff'; ctx.stroke();
    } else {
      ctx.fillStyle = '#fcfdff'; ctx.beginPath(); ctx.arc(0, 0, p.size, 0, Math.PI * 2); ctx.fill();
      if (p.depth > .7) { ctx.globalAlpha *= .18; ctx.beginPath(); ctx.arc(0, 0, p.size * 1.65, 0, Math.PI * 2); ctx.fill(); }
    }
    ctx.restore();
  }

  function snowBank(ctx, world) {
    const profile = world.snowProfile, w = world.width, h = world.height;
    if (!profile.some(depth => depth > .01)) return;
    const span = w / (profile.length - 1);
    ctx.save(); ctx.beginPath(); ctx.moveTo(0, h - profile[0]);
    for (let i = 1; i < profile.length; i++) ctx.quadraticCurveTo((i - .5) * span, h - (profile[i - 1] + profile[i]) / 2, i * span, h - profile[i]);
    ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.closePath();
    const frost = ctx.createLinearGradient(0, h - world.maxSnow, 0, h);
    frost.addColorStop(0, '#fffffffa'); frost.addColorStop(1, '#edf3f8e8');
    ctx.fillStyle = frost; ctx.fill(); ctx.restore();
  }

  function summer(ctx, world) {
    const { width: w, height: h, time: t } = world;
    const x = w * .8, y = h * (w < 600 ? .44 : .19), r = clamp(Math.min(w, h) * .082, 25, 56);
    ctx.save();
    // Clear blue zenith, bright warm sun, then pale haze toward the horizon.
    const halo = ctx.createRadialGradient(x, y, r * .45, x, y, r * 5.5);
    halo.addColorStop(0, '#fff9dcad'); halo.addColorStop(.24, '#fff5cf50'); halo.addColorStop(1, '#fff4d000');
    ctx.fillStyle = halo; ctx.fillRect(0, 0, w, h);
    const sun = ctx.createRadialGradient(x - r * .1, y - r * .1, 0, x, y, r);
    sun.addColorStop(0, '#fffdf3'); sun.addColorStop(.75, '#fff6cf'); sun.addColorStop(1, '#ffedb48c');
    ctx.fillStyle = sun; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    // Thin high cirrus, drifting slowly rather than weather-like particle rain.
    for (let i = 0; i < 3; i++) {
      const cx = w * (.12 + i * .32) + Math.sin(t * .018 + i) * 12;
      const cy = h * (.27 + i * .16);
      for (let edge = 0; edge < 4; edge++) {
        ctx.beginPath(); ctx.moveTo(cx - w * .17, cy + edge * 2);
        ctx.bezierCurveTo(cx - w * .02, cy - 7 - edge, cx + w * .05, cy + 2, cx + w * .19, cy - 10);
        ctx.strokeStyle = '#ffffff'; ctx.globalAlpha = .022 + edge * .008;
        ctx.lineWidth = 1 + edge * 1.8; ctx.stroke();
      }
    }
    const haze = ctx.createLinearGradient(0, h * .55, 0, h);
    haze.addColorStop(0, '#fffde800'); haze.addColorStop(1, '#fff9df50');
    ctx.globalAlpha = 1; ctx.fillStyle = haze; ctx.fillRect(0, h * .55, w, h * .45);
    ctx.restore();
  }

  function paint(ctx, world) {
    ctx.save(); backdrop(ctx, world);
    if (world.scene === 'summer') summer(ctx, world);
    else for (const p of world.particles) {
      if (world.scene === 'spring') petal(ctx, p, world.time);
      else if (world.scene === 'autumn') leaf(ctx, p, world.time);
      else snow(ctx, p, world.time);
    }
    if (world.scene === 'autumn') {
      for (const p of world.leafBase) leaf(ctx, p, 0, world.height);
      for (const p of world.leafPile) leaf(ctx, p, 0, world.height);
    }
    if (world.scene === 'winter') { snowBank(ctx, world); for (const p of world.burst) snow(ctx, p, world.time); }
    ctx.restore();
  }
  window.MoirionSeasons = Object.freeze({ World, paint, scenes });
})();
