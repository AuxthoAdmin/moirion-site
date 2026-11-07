/* Fictional examples; editable drafts exist only in this disposable document. */
(() => {
  const en = Object.fromEntries([...document.querySelectorAll('[data-text]')].map(n => [n.dataset.text, n.textContent]));
  const dictionaries = {
    en,
    ko: {
      sceneLabel: '머물고 싶은 풍경', sceneRain: '비', sceneSpring: '봄', sceneSummer: '여름', sceneAutumn: '가을', sceneWinter: '겨울', shakeSnow: '눈 털기',
      archive: '기록', write: '쓰기', talk: '대화', writeTitle: '스쳐 가기 전에,', writeIntro: '스친 생각, 작은 순간, 내 말로 남기는 하루.',
      writeLabel: '잠깐, 적어 보세요.', writePlaceholder: '오늘 하루 어땠나요?', ephemeral: '이 미리보기를 닫으면 사라져요. 저장하거나 전송하지 않아요.',
      archiveTitle: '다시 펼쳐보는 하루.', archiveIntro: '잠시 잊고 있던 작은 순간을 만나 보세요.', sampleLabel: '예시 일기', sampleTitle: '조금 돌아온 길',
      sampleEntry: '오늘은 조금 돌아서 집에 왔다. 서늘한 공기를 느끼며, 잠깐은 어디에도 서두르지 않아도 괜찮았다.', sampleNote: '미리보기를 위해 지어낸 한 페이지예요.',
      talkTitle: '생각에 잠시 머물러요.', talkIntro: '내가 쓴 말 곁에서, 조금 더 돌아보는 시간.', exampleConversation: '예시 대화 · 실시간 AI가 아니에요',
      question: '이날은 평소와 다르게 뭘 했지?', answer: '집으로 돌아오는 길에, 나에게 조금 더 시간을 주었네요.', questionLabel: '질문 초안', questionPlaceholder: '생각을 잠시 남겨 보세요…',
      inactive: '저장과 AI는 이 미리보기에서 작동하지 않아요.', privacy: '위치 요청도, 날씨 추적도 없어요.',
    },
    fr: {
      sceneLabel: 'Une saison où se poser.', sceneRain: 'Pluie', sceneSpring: 'Printemps', sceneSummer: 'Été', sceneAutumn: 'Automne', sceneWinter: 'Hiver', shakeSnow: 'Chasser la neige',
      archive: 'Retrouver', write: 'Écrire', talk: 'Parler', writeTitle: 'Avant que l’instant ne passe.', writeIntro: 'Une pensée, un instant, un peu de votre journée.',
      writeLabel: 'Posez quelques mots.', writePlaceholder: 'Et votre journée, comment était-elle ?', ephemeral: 'Vos mots s’effacent en fermant cet aperçu. Rien n’est enregistré ni transmis.',
      archiveTitle: 'Un jour à rouvrir.', archiveIntro: 'Retrouvez un petit instant que vous aviez presque oublié.', sampleLabel: 'Page imaginée', sampleTitle: 'Le chemin le plus long',
      sampleEntry: 'J’ai pris le chemin le plus long pour rentrer. L’air était frais et, un instant, je n’avais besoin d’être nulle part ailleurs.', sampleNote: 'Une page inventée, le temps de cet aperçu.',
      talkTitle: 'Rester auprès d’une pensée.', talkIntro: 'Vos mots tout près. Un peu de place pour y revenir.', exampleConversation: 'Conversation imaginée · sans IA en direct',
      question: 'Qu’avait ce jour de différent ?', answer: 'Sur le chemin du retour, vous vous êtes offert un peu plus de temps.', questionLabel: 'Brouillon de question', questionPlaceholder: 'Laissez une pensée ici…',
      inactive: 'Ni sauvegarde ni IA ne sont actives dans cet aperçu.', privacy: 'Sans accès à votre position ni suivi météo.',
    },
  };
  const requested = new URLSearchParams(location.search).get('lang');
  const locale = Object.hasOwn(dictionaries, requested) ? requested : 'en';
  document.documentElement.lang = locale;
  const copy = dictionaries[locale];
  document.title = { en: 'Moirion · Screen preview', ko: 'Moirion · 화면 미리보기', fr: 'Moirion · Aperçu' }[locale];
  document.querySelector('nav').setAttribute('aria-label', { en: 'Preview pages', ko: '미리보기 화면', fr: 'Pages de l’aperçu' }[locale]);
  document.querySelectorAll('[data-text]').forEach(n => { n.textContent = copy[n.dataset.text] ?? en[n.dataset.text]; });
  const placeholders = { writePlaceholder: 'How was your day?', questionPlaceholder: 'Leave a thought here…' };
  document.querySelectorAll('[data-placeholder]').forEach(n => { n.placeholder = copy[n.dataset.placeholder] ?? placeholders[n.dataset.placeholder]; });
  const buttons = [...document.querySelectorAll('[data-tab]')];
  const panels = [...document.querySelectorAll('[data-panel]')];
  buttons.forEach(button => button.addEventListener('click', () => {
    buttons.forEach(b => b.setAttribute('aria-pressed', String(b === button)));
    panels.forEach(p => { p.hidden = p.dataset.panel !== button.dataset.tab; });
    window.dispatchEvent(new Event('resize'));
  }));
  document.querySelectorAll('form').forEach(form => form.addEventListener('submit', event => event.preventDefault()));
  document.documentElement.dataset.previewScene = 'rain';
  const sceneButtons = [...document.querySelectorAll('[data-scene]')];
  const snowButton = document.querySelector('[data-snow-shake]');
  snowButton.title = { en: 'Move the empty background side to side, or brush off the snow.', ko: '빈 배경을 좌우로 흔들거나 버튼으로 눈을 털어 보세요.', fr: 'Faites glisser le fond de côté, ou chassez la neige.' }[locale];
  sceneButtons.forEach(button => {
    if (button.dataset.scene !== 'rain' && !window.MoirionSeasons) button.disabled = true;
    button.addEventListener('click', () => {
      const next = button.dataset.scene;
      if (next !== 'rain' && !window.MoirionSeasons?.scenes.includes(next)) return;
      document.documentElement.dataset.previewScene = next;
      snowButton.hidden = next !== 'winter';
      sceneButtons.forEach(b => b.setAttribute('aria-pressed', String(b === button)));
      document.dispatchEvent(new CustomEvent('moirion-preview-scene'));
    });
  });
  snowButton.addEventListener('click', () => document.dispatchEvent(new CustomEvent('moirion-preview-shake')));
  document.addEventListener('moirion-preview-snow-cleared', () => {
    document.querySelector('[data-snow-status]').textContent = { en: 'Snow brushed away.', ko: '쌓인 눈을 털었어요.', fr: 'La neige s’est envolée.' }[locale];
  });
  document.documentElement.dataset.ambientMotion = window.parent === window ? 'on' : 'off';
  window.addEventListener('message', event => {
    if (event.source !== window.parent || event.data?.type !== 'moirion-preview-motion' || typeof event.data.enabled !== 'boolean') return;
    document.documentElement.dataset.ambientMotion = event.data.enabled ? 'on' : 'off';
    document.dispatchEvent(new CustomEvent('moirion-motion-change'));
  });
})();
