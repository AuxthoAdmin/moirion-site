/* One indexed, continuous paper mesh. The left edge stays on the binding.
   The existing DOM remains the source of truth for text and accessibility. */
(() => {
  function printSheet(source, width, height, density) {
    const canvas = document.createElement('canvas');
    canvas.width = Math.ceil(width * density); canvas.height = Math.ceil(height * density);
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Paper texture unavailable');
    ctx.scale(density, density);
    const origin = source.getBoundingClientRect();
    const box = node => { const r = node.getBoundingClientRect(); return { x: r.left - origin.left, y: r.top - origin.top, width: r.width, height: r.height }; };
    const transparent = value => value === 'transparent' || value === 'rgba(0, 0, 0, 0)';
    ctx.fillStyle = getComputedStyle(source).backgroundColor;
    ctx.fillRect(0, 0, width, height);
    function text(node) {
      if (!node.textContent.trim()) return;
      const style = getComputedStyle(node.parentElement);
      ctx.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
      ctx.fillStyle = style.color;
      ctx.textBaseline = 'alphabetic';
      const metrics = ctx.measureText('Hg');
      const ascent = metrics.fontBoundingBoxAscent || Number.parseFloat(style.fontSize) * .8;
      const descent = metrics.fontBoundingBoxDescent || Number.parseFloat(style.fontSize) * .2;
      let offset = 0;
      for (const char of node.textContent) {
        const range = document.createRange();
        range.setStart(node, offset); offset += char.length; range.setEnd(node, offset);
        const r = range.getBoundingClientRect();
        if (r.width && r.height) ctx.fillText(char, r.left - origin.left, r.top - origin.top + (r.height - ascent - descent) / 2 + ascent);
      }
    }
    function paint(element) {
      if (element.classList.contains('pen-original')) return;
      const style = getComputedStyle(element);
      if (style.display === 'none' || element.hidden) return;
      const r = box(element);
      if (element.tagName.toLowerCase() === 'svg') {
        // Preserve the actual pen paths on the turning paper, rather than
        // substituting typeset text or taking an external DOM screenshot.
        for (const path of element.querySelectorAll('path')) {
          const m = path.getScreenCTM();
          if (!m) continue;
          const ps = getComputedStyle(path);
          ctx.save();
          ctx.setTransform(density * m.a, density * m.b, density * m.c, density * m.d, density * (m.e - origin.left), density * (m.f - origin.top));
          ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = ps.color;
          ctx.lineWidth = Number.parseFloat(ps.strokeWidth) / (ps.vectorEffect === 'non-scaling-stroke' ? Math.hypot(m.a, m.b) : 1);
          ctx.stroke(new Path2D(path.getAttribute('d'))); ctx.restore();
        }
        return;
      }
      if (!transparent(style.backgroundColor)) {
        ctx.fillStyle = style.backgroundColor; ctx.beginPath();
        ctx.roundRect(r.x, r.y, r.width, r.height, Math.min(r.width / 2, r.height / 2, Number.parseFloat(style.borderRadius) || 0)); ctx.fill();
      }
      for (const [side, x1, y1, x2, y2] of [
        ['Top', r.x, r.y, r.x + r.width, r.y], ['Bottom', r.x, r.y + r.height, r.x + r.width, r.y + r.height],
        ['Left', r.x, r.y, r.x, r.y + r.height], ['Right', r.x + r.width, r.y, r.x + r.width, r.y + r.height],
      ]) {
        const size = Number.parseFloat(style[`border${side}Width`]);
        if (size > 0 && style[`border${side}Style`] !== 'none') {
          ctx.lineWidth = size; ctx.strokeStyle = style[`border${side}Color`];
          ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
        }
      }
      for (const child of element.childNodes) {
        if (child.nodeType === Node.TEXT_NODE) text(child);
        else if (child.nodeType === Node.ELEMENT_NODE) paint(child);
      }
    }
    paint(source);
    ctx.lineWidth = 1;
    if (source.classList.contains('cover-page')) {
      ctx.strokeStyle = '#e5e4d7'; ctx.strokeRect(11, 11, width - 22, height - 22);
      ctx.strokeStyle = '#d7d6c9'; ctx.beginPath(); ctx.moveTo(11, 0); ctx.lineTo(11, height); ctx.stroke();
    } else {
      const gutter = Number.parseFloat(getComputedStyle(source).getPropertyValue('--gutter'));
      // Computed pseudo geometry resolves clamp()/rem to actual pixels.
      const line = Number.parseFloat(getComputedStyle(source, '::before').left) || gutter;
      ctx.strokeStyle = '#e9ddd5'; ctx.beginPath(); ctx.moveTo(line, 0); ctx.lineTo(line, height); ctx.stroke();
    }
    return canvas;
  }
  const vertexSource = `
    attribute vec2 uv;
    uniform vec2 size;
    uniform mediump float progress;
    varying mediump vec2 tex;
    varying mediump float angle;
    void main() {
      float p = progress;
      float wave = sin(3.14159265 * p);
      // A gently tightening cylindrical bend, not independent DOM slices.
      float bend = 1.12 * wave;
      float start = 3.14159265 * p - bend * .48;
      float s = uv.x * size.x;
      float k = max(.00001, bend / size.x);
      float theta = start + k * s;
      float x = (sin(theta) - sin(start)) / k;
      float z = (cos(start) - cos(theta)) / k;
      if (bend < .001) { x = s * cos(3.14159265 * p); z = s * sin(3.14159265 * p); }
      // Slight corner lift gives the leading edge a soft bow. It cannot move
      // the binding; all displacements are zero along uv.x == 0.
      float y = uv.y * size.y + (uv.y - .5) * wave * uv.x * uv.x * size.x * .035;
      z += sin(uv.y * 3.14159265) * wave * uv.x * uv.x * size.x * .025;
      float depth = max(2200.0, size.x * 3.8);
      float perspective = depth / (depth - z);
      vec2 point = vec2(size.x * .5, size.y * .5) + (vec2(x, y) - vec2(size.x * .5, size.y * .5)) * perspective;
      // Canvas has one page of room to the left and a quarter page above/below.
      gl_Position = vec4((point.x + size.x) / (size.x * 3.0) * 2.0 - 1.0,
        1.0 - (point.y + size.x * .25) / (size.y + size.x * .5) * 2.0, -z / depth, 1.0);
      tex = uv; angle = theta;
    }`;
  const fragmentSource = `
    precision mediump float;
    uniform sampler2D paper;
    uniform mediump float progress;
    varying mediump vec2 tex;
    varying mediump float angle;
    void main() {
      vec3 ink = texture2D(paper, tex).rgb;
      float front = cos(angle);
      vec3 color = front >= 0.0 ? ink : vec3(.978, .974, .948);
      // Quiet paper translucency on the back, never a second readable page.
      if (front < 0.0) color *= .985 + .015 * ink;
      float light = .91 + .09 * abs(cos(angle - .22));
      float fold = .035 * sin(progress * 3.14159265) * pow(1.0 - tex.x, 4.0);
      gl_FragColor = vec4(color * light - fold, 1.0);
    }`;
  function create(source, host) {
    const width = host.clientWidth, height = host.clientHeight;
    const layer = document.createElement('div'); layer.className = 'page-curl';
    layer.setAttribute('aria-hidden', 'true'); layer.setAttribute('inert', '');
    const shadow = document.createElement('div'); shadow.className = 'paper-cast-shadow';
    const canvas = document.createElement('canvas'); canvas.className = 'paper-mesh';
    const gl = canvas.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true });
    if (!gl) throw new Error('Paper rendering unavailable');
    try {
    const density = Math.min(window.devicePixelRatio || 1, 2, 4096 / (width * 3));
    canvas.width = Math.ceil(width * 3 * density); canvas.height = Math.ceil((height + width * .5) * density);
    Object.assign(canvas.style, { width: `${width * 3}px`, height: `${height + width * .5}px`, left: `${-width}px`, top: `${-width * .25}px` });
    const program = gl.createProgram();
    for (const [kind, code] of [[gl.VERTEX_SHADER, vertexSource], [gl.FRAGMENT_SHADER, fragmentSource]]) {
      const shader = gl.createShader(kind); gl.shaderSource(shader, code); gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error('Paper shader unavailable');
      gl.attachShader(program, shader); gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error('Paper shader link unavailable: ' + gl.getProgramInfoLog(program));
    gl.useProgram(program);
    const vertices = [], indices = [], columns = 96, rows = 20;
    for (let y = 0; y <= rows; y++) for (let x = 0; x <= columns; x++) vertices.push(x / columns, y / rows);
    for (let y = 0; y < rows; y++) for (let x = 0; x < columns; x++) {
      const i = y * (columns + 1) + x;
      indices.push(i, i + 1, i + columns + 1, i + 1, i + columns + 2, i + columns + 1);
    }
    const vertexBuffer = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vertexBuffer); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vertices), gl.STATIC_DRAW);
    const attr = gl.getAttribLocation(program, 'uv'); gl.enableVertexAttribArray(attr); gl.vertexAttribPointer(attr, 2, gl.FLOAT, false, 0, 0);
    const indexBuffer = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW);
    const texture = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    let printed;
    const transform = source.style.transform;
    source.style.transform = 'none';
    try { printed = printSheet(source, width, height, Math.min(window.devicePixelRatio || 1, 2)); }
    finally { source.style.transform = transform; }
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, printed);
    printed.width = printed.height = 1;
    gl.uniform2f(gl.getUniformLocation(program, 'size'), width, height);
    const progressUniform = gl.getUniformLocation(program, 'progress');
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
    layer.append(shadow, canvas); host.append(layer);
    return {
      layer,
      paint(p) {
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        gl.uniform1f(progressUniform, p); gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0);
        shadow.style.opacity = String(Math.sin(Math.PI * p) * .17);
        shadow.style.width = `${Math.max(2, width * (1 - p) * .6)}px`;
      },
      dispose() {
        layer.remove(); gl.deleteTexture(texture); gl.deleteBuffer(vertexBuffer); gl.deleteBuffer(indexBuffer); gl.deleteProgram(program);
        gl.getExtension('WEBGL_lose_context')?.loseContext();
      },
    };
    } catch (error) {
      layer.remove();
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      throw error;
    }
  }
  window.NotebookSheet = { create };
})();
