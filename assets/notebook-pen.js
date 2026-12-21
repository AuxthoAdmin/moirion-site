/* Original single-line pen forms. Each path is a pen-down gesture, in writing
   order; punctuation and pen lifts have their own time. No font-outline wipe. */
(() => {
  const NS = 'http://www.w3.org/2000/svg';
  const latin = {
    a: [17, 'M14 11C7 6 2 14 3 20C4 27 12 24 14 12L12 24Q14 26 17 23'],
    b: [17, 'M5 24Q6 9 9 3Q10 0 8 1Q5 2 4 16C8 7 17 10 15 18Q13 26 5 23'],
    c: [16, 'M14 12C11 6 3 11 3 19Q3 27 14 22'],
    d: [18, 'M14 11C8 6 2 13 3 20Q4 27 12 22L17 2Q14 13 13 23Q14 26 18 23'],
    e: [16, 'M3 17Q17 16 13 11C8 6 0 17 4 23Q8 27 15 22'],
    f: [13, 'M2 32C4 23 4 7 9 2Q12 -1 13 4', 'M1 12Q7 11 12 12'],
    g: [18, 'M14 11C8 7 2 14 3 20Q4 27 13 21L15 11C14 24 13 34 6 34Q1 34 3 29'],
    h: [18, 'M4 24Q5 11 8 2', 'M4 21C8 8 17 8 14 18L13 23Q14 26 18 23'],
    i: [8, 'M5 12L3 22Q3 26 8 23', 'M6 5L6.1 5.3'],
    j: [9, 'M6 12L4 28Q3 35 -2 32', 'M7 5L7.1 5.3'],
    k: [17, 'M4 25L8 2', 'M15 11L5 19Q10 17 12 22Q14 26 18 23'],
    l: [9, 'M3 23C4 16 9 7 8 2Q6 -2 4 7Q1 19 4 24Q6 25 9 22'],
    m: [27, 'M4 12L2 24C6 9 14 8 11 18L10 24C15 9 24 8 21 18L20 23Q22 26 26 23'],
    n: [18, 'M4 12L2 24C7 9 17 8 14 18L13 23Q15 26 18 23'],
    o: [17, 'M11 10C3 8 0 21 5 24C11 28 18 17 14 12Q12 9 9 11'],
    p: [18, 'M5 12L1 34', 'M4 19C10 7 19 10 15 19Q11 28 4 22'],
    q: [17, 'M14 11C7 7 1 15 3 22Q6 28 13 19L11 33'],
    r: [14, 'M4 12L2 24L5 15Q10 8 14 12'],
    s: [15, 'M14 12C8 5 0 14 8 17C17 21 7 29 2 22'],
    t: [12, 'M8 4L5 20Q4 28 12 22', 'M1 12L12 11'],
    u: [18, 'M5 11L3 19Q1 28 9 23Q13 19 15 11L13 23Q14 26 18 23'],
    v: [17, 'M3 11Q2 18 6 24Q14 16 15 11'],
    w: [25, 'M3 11Q1 20 6 24L13 13Q10 21 16 24Q24 16 23 11'],
    x: [16, 'M4 11Q9 20 14 24', 'M14 11L2 24'],
    y: [17, 'M4 11L3 20Q3 28 12 20L15 11C13 25 9 37 2 32'],
    z: [16, 'M3 12Q8 9 15 11L2 24Q8 22 15 24'],
    A: [23, 'M1 25L14 2Q16 12 20 25', 'M5 17L18 16'],
    B: [22, 'M5 3L2 25', 'M5 4C23 -2 23 10 6 13C24 9 23 28 3 24'],
    D: [24, 'M6 3L3 25', 'M5 3C28 -1 26 27 3 25'],
    E: [21, 'M20 3L6 4L3 25L20 24', 'M5 14L17 13'],
    F: [21, 'M3 25L6 4L21 3', 'M5 14L17 13'],
    I: [12, 'M3 3L12 3', 'M8 3L5 25', 'M1 25L10 25'],
    O: [25, 'M15 2C2 -1 -3 23 10 26C24 29 29 4 17 2Q12 1 9 5'],
    P: [23, 'M3 25L6 3', 'M6 4C26 -2 26 16 5 15'],
    U: [25, 'M5 3L2 18C0 31 18 28 21 17L24 2'],
    V: [24, 'M3 3L8 26Q18 14 24 2'],
    R: [24, 'M3 25L6 4C25 -1 26 14 5 15', 'M11 15L22 25'],
    S: [21, 'M20 5C13 -4 -1 6 11 13C28 21 9 32 1 23'],
    W: [31, 'M4 3L5 25L17 4L19 25L31 3'],
    Y: [23, 'M3 3L10 15L23 2', 'M10 15L8 25'],
    '.': [7, 'M3 24L3.1 24.2'], ',': [7, 'M4 23Q5 26 2 29'],
    '?': [17, 'M2 7C3 -2 20 0 14 10Q8 14 8 18', 'M8 24L8.1 24.2'],
    '!': [8, 'M6 3L4 18', 'M3 24L3.1 24.2'],
    "'": [6, 'M4 3L2 8'], '’': [6, 'M4 3L2 8'],
    '—': [23, 'M2 15L21 14'], '-': [12, 'M2 15L10 15'],
  };
  // Hangul component strokes use a 20×20 square. Composition keeps the usual
  // initial → vowel → final order, including compound vowels and final pairs.
  const jamo = {
    'ㄱ':['M2 3L18 3L17 18'], 'ㄴ':['M3 2L3 18L18 18'],
    'ㄷ':['M18 3L3 3','M3 3L3 18L18 18'],
    'ㄹ':['M2 3L18 3L18 10L3 10','M3 10L3 18L18 18'],
    'ㅁ':['M3 3L3 18','M3 3L18 3L18 18','M3 18L18 18'],
    'ㅂ':['M3 2L3 18','M18 2L18 18','M3 10L18 10','M3 18L18 18'],
    'ㅅ':['M10 3Q10 12 2 18','M10 7L19 18'],
    'ㅇ':['M10 3C-1 2 -1 20 10 18C22 20 22 2 10 3'],
    'ㅈ':['M2 3L18 3','M11 4Q10 12 2 18','M10 10L19 18'],
    'ㅊ':['M7 0L14 1','M2 6L18 6','M11 7Q10 14 2 19','M10 12L19 19'],
    'ㅋ':['M2 3L18 3L17 18','M3 10L17 10'],
    'ㅌ':['M18 3L3 3','M3 10L18 10','M3 3L3 18L18 18'],
    'ㅍ':['M1 3L19 3','M5 4L5 18','M15 4L15 18','M1 18L19 18'],
    'ㅎ':['M7 0L14 1','M1 5L19 5','M10 9C0 8 0 20 10 19C21 20 21 8 10 9'],
    'ㅏ':['M8 1L8 20','M8 10L18 10'], 'ㅑ':['M8 1L8 20','M8 6L18 6','M8 14L18 14'],
    'ㅓ':['M2 10L13 10','M13 1L13 20'], 'ㅕ':['M2 6L13 6','M2 14L13 14','M13 1L13 20'],
    'ㅗ':['M10 2L10 13','M1 14L20 14'], 'ㅛ':['M6 2L6 13','M14 2L14 13','M1 14L20 14'],
    'ㅜ':['M1 6L20 6','M10.5 6L10.5 19'], 'ㅠ':['M1 6L20 6','M6 7L6 19','M14 7L14 19'],
    'ㅡ':['M1 10L20 10'], 'ㅣ':['M10 1L10 20'],
  };
  const doubles = { 'ㄲ':'ㄱㄱ', 'ㄸ':'ㄷㄷ', 'ㅃ':'ㅂㅂ', 'ㅆ':'ㅅㅅ', 'ㅉ':'ㅈㅈ', 'ㄳ':'ㄱㅅ', 'ㄵ':'ㄴㅈ', 'ㄶ':'ㄴㅎ', 'ㄺ':'ㄹㄱ', 'ㄻ':'ㄹㅁ', 'ㄼ':'ㄹㅂ', 'ㄽ':'ㄹㅅ', 'ㄾ':'ㄹㅌ', 'ㄿ':'ㄹㅍ', 'ㅀ':'ㄹㅎ', 'ㅄ':'ㅂㅅ' };
  const verticals = { 'ㅐ':'ㅏ', 'ㅒ':'ㅑ', 'ㅔ':'ㅓ', 'ㅖ':'ㅕ' };
  const compounds = { 'ㅘ':['ㅗ','ㅏ'], 'ㅙ':['ㅗ','ㅐ'], 'ㅚ':['ㅗ','ㅣ'], 'ㅝ':['ㅜ','ㅓ'], 'ㅞ':['ㅜ','ㅔ'], 'ㅟ':['ㅜ','ㅣ'], 'ㅢ':['ㅡ','ㅣ'] };
  const initials = [...'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'];
  const vowels = [...'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ'];
  const finals = ['', ...'ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ'];
  const svg = (name, attrs = {}) => {
    const node = document.createElementNS(NS, name);
    for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, String(value));
    return node;
  };
  function component(parent, char, x, y, w, h) {
    const group = svg('g', { transform: `translate(${x} ${y}) scale(${w / 20} ${h / 20})` });
    parent.append(group);
    if (doubles[char]) [...doubles[char]].forEach((part, i) => component(group, part, i * 10, 0, 9, 20));
    else if (verticals[char]) { component(group, verticals[char], 0, 0, 14, 20); component(group, 'ㅣ', 12, 0, 8, 20); }
    else for (const d of jamo[char] || []) group.append(svg('path', { d, 'vector-effect': 'non-scaling-stroke' }));
  }
  function glyph(char, index) {
    const code = char.codePointAt(0) - 0xac00;
    const hangul = code >= 0 && code <= 11171;
    const decomposed = char.normalize('NFD');
    const form = latin[char] || latin[decomposed[0]];
    if (!hangul && !form) return null;
    const width = hangul ? 31 : form[0] + 1;
    const node = svg('svg', { viewBox: `-2 -3 ${width + 3} 41`, 'aria-hidden': 'true', focusable: 'false', class: 'pen-glyph' });
    node.style.width = `${(width + 3) / 34}em`;
    // Minute, deterministic baseline variation; it never changes while reading.
    node.style.transform = `translateY(${Math.sin(index * 2.31) * .025}em)`;
    const group = svg('g', { fill: 'none', stroke: 'currentColor', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-width': hangul ? 1.15 : 1.6 });
    node.append(group);
    if (hangul) {
      const initial = initials[Math.floor(code / 588)];
      const vowel = vowels[Math.floor(code / 28) % 21];
      const final = finals[code % 28];
      const bottom = final ? 19 : 27;
      if (compounds[vowel]) {
        component(group, initial, 1, 1, 16, bottom * .61);
        component(group, compounds[vowel][0], 0, bottom * .58, 19, bottom * .39);
        component(group, compounds[vowel][1], 20, 0, 10, bottom);
      } else if ('ㅗㅛㅜㅠㅡ'.includes(vowel)) {
        component(group, initial, 3, 0, 24, bottom * .58);
        // Without a final consonant, let the downstroke of ㅜ reach the baseline.
        // Keep the horizontal stroke at the same height and leave room for 받침 elsewhere.
        if (vowel === 'ㅜ' && !final) component(group, vowel, 1, 14.6, 28, 15.6);
        else component(group, vowel, 1, bottom * .60, 28, bottom * .38);
      } else {
        component(group, initial, 1, 1, 16, bottom - 1);
        component(group, vowel, 19, 0, 11, bottom);
      }
      if (final) component(group, final, 4, 22, 23, 9);
    } else form.slice(1).forEach(d => group.append(svg('path', { d })));
    const accents = { '\u0301': 'M7 0 L12 -3', '\u0300': 'M7 -3 L12 0', '\u0302': 'M5 0 L9 -3 L13 0', '\u0308': 'M6 -2 L6 -1 M12 -2 L12 -1', '\u0327': 'M9 29 Q14 32 8 35' };
    for (const mark of decomposed.slice(1)) if (accents[mark]) group.append(svg('path', { d: accents[mark] }));
    return node;
  }
  function build(node) {
    const text = node.textContent;
    const content = document.createElement('span');
    content.className = 'pen-content'; content.setAttribute('aria-hidden', 'true');
    const original = document.createElement('span');
    original.className = 'pen-original'; original.textContent = text;
    let length = 0, index = 0;
    const strokes = [];
    for (const token of text.split(/(\s+)/u)) {
      if (!token) continue;
      if (/^\s+$/.test(token)) { content.append(document.createTextNode(token)); length += 5; continue; }
      const word = document.createElement('span'); word.className = 'pen-word';
      for (const char of token) {
        const shape = glyph(char, index++);
        if (!shape) {
          // A future glyph must never leak onto an otherwise blank page.
          const fallback = document.createElement('span');
          fallback.textContent = char; fallback.style.opacity = '0';
          word.append(fallback);
          strokes.push({ node: fallback, start: length, length: 24, painted: -1, text: true });
          length += 27;
          continue;
        }
        word.append(shape);
        for (const path of shape.querySelectorAll('path')) {
          const distance = Math.max(1, path.getTotalLength());
          path.setAttribute('stroke-dasharray', `${distance} ${distance + 1}`);
          path.setAttribute('stroke-dashoffset', String(distance));
          path.style.opacity = '0';
          strokes.push({ node: path, start: length, length: distance, painted: -1 });
          length += distance + 2.8; // pen lift
        }
        length += /[.!?]/.test(char) ? 62 : /[,;:]/.test(char) ? 30 : 3;
      }
      content.append(word);
    }
    node.replaceChildren(original, content);
    node.classList.add('pen-ready');
    return { strokes, length: length + 85 };
  }
  function paint(run, fraction) {
    const position = Math.max(0, Math.min(1, fraction)) * run.length;
    run.strokes.forEach(stroke => {
      const amount = Math.max(0, Math.min(1, (position - stroke.start) / stroke.length));
      if (amount === stroke.painted) return;
      if (!stroke.text) stroke.node.setAttribute('stroke-dashoffset', String(stroke.length * (1 - amount)));
      stroke.node.style.opacity = amount > 0 ? '1' : '0';
      stroke.painted = amount;
    });
  }
  window.NotebookPen = { build, paint };
})();
