/* Original, bounded decorative scenes. All state is local and disposable. */
(() => {
  const scenes = Object.freeze(['spring', 'summer', 'autumn', 'winter']);
  const palettes = {
    spring: ['#d5e3d6', '#f5e7e5', '#c1d6c8'],
    summer: ['#b8d2ba', '#ede9cd', '#77ac9f'],
    autumn: ['#d5c7b1', '#f1e1c6', '#bca88d'],
    winter: ['#cbd7e4', '#eff1f4', '#acbfce'],
  };
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));

  class World {
    constructor(scene, random = Math.random) {
      if (!scenes.includes(scene)) throw new RangeError('Unknown decorative season');
      this.scene = scene; this.random = random;
      this.width = 1; this.height = 1; this.time = 0; this.particles = [];
      this.snowProfile = []; this.burst = []; this.lastShake = -1000;
    }
    get maxSnow() { return Math.min(28, this.height * .045); }
    get snowArea() { return this.snowProfile.reduce((sum, depth) => sum + depth, 0) * this.width / Math.max(1, this.snowProfile.length); }
    resize(width, height) {
      if (![width, height].every(Number.isFinite) || width < 1 || height < 1) return;
      const previousWidth = this.width, previousHeight = this.height;
      this.width = width; this.height = height;
      if (this.particles.length) {
        for (const p of this.particles) { p.x *= width / previousWidth; p.y *= height / previousHeight; }
        this.snowProfile = this.snowProfile.map(depth => clamp(depth * previousWidth / width, 0, this.maxSnow));
        for (const p of this.burst) { p.x *= width / previousWidth; p.y *= height / previousHeight; }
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
        });
      }
      // A light initial dusting makes the winter landscape readable at rest.
      if (this.scene === 'winter') this.snowProfile = Array.from({ length: 32 }, (_, i) => Math.min(this.maxSnow, 4 + Math.sin(i * .55) ** 2 * 2));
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
      for (const p of this.particles) {
        if (this.scene === 'summer') {
          p.x = (p.x + dt * (3 + p.depth * 5)) % this.width;
          p.y = (p.y + Math.sin(this.time * .2 + p.phase) * dt * 2 + this.height) % this.height;
          continue;
        }
        const breeze = this.scene === 'winter' ? 5 : this.scene === 'spring' ? 9 : 14;
        p.x += (breeze + Math.sin(this.time * .55 + p.phase) * breeze) * dt * (.4 + p.depth);
        p.y += p.speed * dt;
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

  function leaf(ctx, p, time) {
    const s = p.size;
    ctx.save(); ctx.translate(p.x, p.y);
    ctx.rotate(p.angle + Math.sin(time * .45 + p.phase) * .55 + time * p.spin * .4);
    ctx.scale(.22 + Math.abs(Math.cos(time * .55 + p.phase)) * .78, 1);
    ctx.globalAlpha = .45 + p.depth * .4;
    ctx.beginPath();
    if (p.kind === 0) {
      // An asymmetric maple silhouette with five lobes.
      const points = [[0, 1], [-.25, .35], [-.8, .35], [-.57, .02], [-1, -.24], [-.52, -.3], [-.63, -.7], [-.2, -.52], [0, -1], [.19, -.56], [.64, -.77], [.5, -.25], [.98, -.27], [.6, .08], [.8, .4], [.23, .34]];
      points.forEach(([x, y], i) => i ? ctx.lineTo(x * s, y * s) : ctx.moveTo(x * s, y * s));
    } else if (p.kind === 1) {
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
    const amber = ctx.createLinearGradient(-s, -s, s * .7, s);
    const colors = p.kind === 1 ? ['#e8c969', '#be8e32'] : p.kind === 0 ? ['#cb8f62', '#994b38'] : ['#c9ab69', '#8e6e37'];
    amber.addColorStop(0, colors[0]); amber.addColorStop(1, colors[1]); ctx.fillStyle = amber; ctx.fill();
    ctx.strokeStyle = '#67482d50'; ctx.lineWidth = .5; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, s * 1.25); ctx.lineTo(0, -s * .68);
    for (const side of [-1, 1]) {
      ctx.moveTo(0, s * .1); ctx.lineTo(side * s * .55, -s * .32);
      ctx.moveTo(0, s * .45); ctx.lineTo(side * s * .4, 0);
    }
    ctx.strokeStyle = '#694c324f'; ctx.lineWidth = .5; ctx.stroke(); ctx.restore();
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
    ctx.save();
    // Slow, interlacing caustics: sunlight moving through a summer garden pool.
    for (let i = 0; i < 8; i++) {
      const y = h * (.15 + i * .11) + Math.sin(t * .18 + i) * 12;
      ctx.beginPath(); ctx.moveTo(-w * .1, y);
      ctx.bezierCurveTo(w * .23, y - 25 + Math.sin(t * .24 + i) * 14, w * .52, y + 30, w * 1.1, y + Math.cos(t * .19 + i) * 26);
      ctx.strokeStyle = i % 2 ? '#fff9cf22' : '#f0fff12b'; ctx.lineWidth = 1.3 + (i % 3) * .7; ctx.stroke();
    }
    // Filtered leaf shadows sit at the edge, never over the writing surface.
    ctx.fillStyle = '#325f4c'; ctx.globalAlpha = .035;
    for (let i = 0; i < 7; i++) {
      ctx.beginPath(); ctx.ellipse(w * (.8 + (i % 3) * .09), h * (.02 + i * .05), 24 + i * 3, 9 + i, -.7 + Math.sin(t * .12 + i) * .1, 0, Math.PI * 2); ctx.fill();
    }
    for (const p of world.particles) {
      const gleam = (.5 + Math.sin(t * .65 + p.phase) * .5) ** 3;
      ctx.globalAlpha = .12 * gleam; ctx.fillStyle = '#fff9d8';
      ctx.beginPath(); ctx.ellipse(p.x, p.y, p.size * 2.6, p.size * .3, -.3, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = .32 * gleam; ctx.beginPath(); ctx.ellipse(p.x, p.y, p.size * .9, .6, -.3, 0, Math.PI * 2); ctx.fill();
    }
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
    if (world.scene === 'winter') { snowBank(ctx, world); for (const p of world.burst) snow(ctx, p, world.time); }
    ctx.restore();
  }
  window.MoirionSeasons = Object.freeze({ World, paint, scenes });
})();
