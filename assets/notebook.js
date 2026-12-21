/* Progressive enhancement: the entire story is readable without JavaScript.
   No form, AI request, analytics, or remote font is used by this preview. */
(() => {
  const copyNodes = [...document.querySelectorAll('[data-copy]')];
  const english = Object.fromEntries(copyNodes.map(node => [node.dataset.copy, node.dataset.english ?? node.textContent]));
  english.motionOn = 'Motion: on';
  english.motionOff = 'Motion: off';
  const translations = /* locale-data */ {
  "ko": {
    "lastPage": "마지막 페이지",
    "turnPage": "다음 장으로",
    "creditsLabel": "공책의 마지막 장에서",
    "creditsTitle": "마지막으로 전하고 싶은 이야기.",
    "backToRelease": "Mac과 iPhone",
    "backToStart": "처음으로 돌아가기",
    "letterGreeting": "이 편지를 읽는 당신에게,",
    "letterOpening": "어떤 하루는 이야기가 되고, 어떤 하루는 한 문장이 되죠. 모두 여기에 남겨도 좋아요.",
    "letterWrite": "조금만 적어 보세요. 스친 생각, 작은 순간, 내 말로 남기는 하루.",
    "letterReturn": "생각날 때 돌아오세요. 날짜를 고르고, 그날의 내가 남긴 말을 읽어 보세요.",
    "letterAsk": "기록에 말을 걸어요. 한 편을 골라 AI와 이야기하고, 원문도 함께 살펴보세요.",
    "letterClose": "일기는 기본적으로 내 기기에 보관해요. 나의 말, 나의 공간이니까요.",
    "skip": "일기 내용으로 바로 가기",
    "backToLetter": "편지로 돌아가기",
    "welcomeFirst": "오늘 하루",
    "welcomeSecond": "어땠나요?",
    "openGallery": "앱 화면 살펴보기",
    "insideLabel": "Moirion 안에서",
    "insideTitle": "편하게 머물러요.",
    "insideIntro": "일기를 쓰고, 지난 하루를 돌아보고, 내가 고른 글에 대해 AI와 이야기해요.",
    "captureLabel": "Mac의 Moirion · 실제 앱 화면",
    "moreScreens": "보관함과 대화 화면도 보기",
    "archiveScreen": "내가 남긴 원문으로 돌아가요.",
    "askScreen": "내가 고른 글에 대해 AI와 이야기해요.",
    "downloadLabel": "Mac과 iPhone에서",
    "downloadTitle": "다음 페이지는, 나의 이야기.",
    "releaseIntro": "Mac과 iPhone의 출시 소식을 전해 드려요.",
    "inPreparation": "출시 준비 중 · 2027 Q1",
    "macRelease": "Mac에 설치한 로컬 AI와 함께 일기를 돌아볼 수 있어요.",
    "iphoneRelease": "지원되는 iPhone에서 Apple의 온디바이스 AI와 대화할 수 있어요.",
    "iphoneReleaseLink": "iPhone 출시 안내",
    "iphoneApproval": "(심사 통과)",
    "iphoneReleaseMarkets": "iPhone 버전은 한국과 미국에서 먼저 출시해요",
    "iphoneReleaseAvailability": "iPhone 버전은 무료로 선보일 예정이에요. 출시되면 여기에 App Store 다운로드 링크를 올릴게요.",
    "contact": "궁금한 점은",
    "setupTitle": "지원 기기와 AI 설정",
    "macSetup": "Apple Silicon이 탑재된 Mac과 macOS 14 이상이 필요해요. AI 없이도 일기를 쓰고 보관함에서 지난 기록을 찾을 수 있어요. AI와 대화하려면 Ollama와 호환되는 로컬 언어 모델을 함께 설치해 주세요. 필요한 메모리와 저장 공간은 모델에 따라 달라요.",
    "iphoneSetup": "iOS 17 이상에서 일기를 쓸 수 있어요. AI와 대화하려면 Apple Intelligence를 지원하는 iPhone과 iOS 26 이상이 필요해요. Apple Intelligence를 켜고 기기에서 모델을 사용할 준비가 될 때까지 기다려 주세요.",
    "finalCompatibility": "현재 버전 기준이에요. 출시 후에는 App Store에서 지원 기기와 이용 가능 지역을 확인해 주세요.",
    "languageTitle": "지원 언어",
    "languages": "앱은 한국어, 영어, 프랑스어로 사용할 수 있어요. AI 대화는 영어를 중심으로 지원하며, 한국어와 프랑스어는 알파 단계예요. 선택한 모델에 따라 대화 품질이 달라질 수 있어요.",
    "connectionsTitle": "iPhone과 Mac 연결 · 미리보기",
    "connections": "두 앱이 출시되면 iPhone과 Mac을 같은 네트워크에 연결하고 잠금을 푼 뒤 각 기기에서 앱을 열어 주세요. iPhone으로 Mac에 표시된 QR 코드를 스캔하면 두 기기를 연결할 수 있어요. 복사를 허용하면 iPhone의 새 일기와 저장한 수정본을 Mac으로 옮길 수 있어요. 원본은 iPhone에 남아요. Mac에 호환되는 로컬 모델이 있으면 요청을 확인한 뒤 Mac에서 답변을 받을 수도 있어요.",
    "accountTitle": "계정이나 AI 모델이 필요한가요?",
    "accountAnswer": "계정 없이 시작할 수 있어요. AI 없이도 일기를 쓰고 보관함에서 지난 글을 읽을 수 있어요. 일기에 대해 AI와 이야기하고 싶을 때만 지원되는 모델을 준비해 주세요.",
    "footerNote": "나의 하루를 위한 작은 공간.",
    "privacy": "개인정보",
    "terms": "이용약관",
    "support": "문의",
    "membership": "Moirion을 만드는 Auxtho는 NVIDIA Inception 프로그램 회원사예요.",
    "motionOn": "움직임 효과: 켜짐",
    "motionOff": "움직임 효과: 꺼짐",
    "previewNote": "직접 써 볼 수 있는 미리보기예요. 창을 닫으면 입력한 글이 사라져요. 저장과 AI 대화는 지원하지 않아요.",
    "actualScreens": "실제 앱 화면 보기",
    "description": "내 기기에 일기를 쓰고,\n그날의 기록을 AI와 함께 돌아봐요.",
    "lookInside": "앱 화면 보기",
    "readLetter": "편지 읽기 ↓",
    "notesLink": "개발노트 ↗"
  },
  "fr": {
    "lastPage": "Une dernière page",
    "turnPage": "Tourner la page",
    "creditsLabel": "Au creux des dernières pages",
    "creditsTitle": "Quelques mots encore.",
    "backToRelease": "Mac et iPhone",
    "backToStart": "Revenir au commencement",
    "letterGreeting": "À vous qui passez ici,",
    "letterOpening": "Il est des jours qui font une histoire. D’autres tiennent en une phrase. Ici, chacun trouve sa place.",
    "letterWrite": "Posez quelques mots. Une pensée, un instant, un peu de votre journée.",
    "letterReturn": "Revenez quand vous le souhaitez. Choisissez une date et relisez ce que vous aviez écrit.",
    "letterAsk": "Choisissez une page et parlez-en avec l’IA. Votre texte reste sous vos yeux.",
    "letterClose": "Par défaut, votre journal demeure sur votre appareil. Vos mots. Votre espace.",
    "skip": "Aller au journal",
    "backToLetter": "Revenir à la lettre",
    "welcomeFirst": "Et votre journée,",
    "welcomeSecond": "comment était-elle ?",
    "openGallery": "Découvrir l’application",
    "insideLabel": "Dans Moirion",
    "insideTitle": "Un endroit où se poser.",
    "insideIntro": "Écrivez, retrouvez une journée passée et parlez avec l’IA des textes que vous choisissez.",
    "captureLabel": "Moirion sur Mac · capture réelle",
    "moreScreens": "Voir aussi les archives et les conversations",
    "archiveScreen": "Retrouver les mots que vous avez écrits.",
    "askScreen": "Échangez avec l’IA à propos de vos écrits.",
    "downloadLabel": "Sur Mac et iPhone",
    "downloadTitle": "La prochaine page vous attend.",
    "releaseIntro": "Suivez ici la sortie de Moirion sur Mac et iPhone.",
    "inPreparation": "Sortie en préparation · T1 2027",
    "macRelease": "Relisez votre journal avec l’aide d’un modèle d’IA compatible installé sur votre Mac.",
    "iphoneRelease": "Sur les iPhone compatibles, discutez de vos notes avec l’IA d’Apple intégrée à l’appareil.",
    "iphoneReleaseLink": "Sortie sur iPhone",
    "iphoneApproval": "(Approuvée par Apple)",
    "iphoneReleaseMarkets": "La version iPhone sortira d’abord aux États-Unis et en Corée du Sud",
    "iphoneReleaseAvailability": "Nous prévoyons de lancer Moirion gratuitement sur iPhone. Le lien de téléchargement sur l’App Store apparaîtra ici dès que Moirion sera disponible.",
    "contact": "Écrivez-nous :",
    "setupTitle": "Appareils compatibles et configuration de l’IA",
    "macSetup": "Mac : Apple silicon, macOS 14 ou ultérieur. L’écriture, les archives et la recherche fonctionnent sans IA. Pour converser, installez Ollama et un modèle de langage local compatible. La mémoire et l’espace disque nécessaires dépendent du modèle.",
    "iphoneSetup": "iPhone : iOS 17 ou ultérieur pour le journal. L’IA embarquée d’Apple nécessite iOS 26 ou ultérieur, un appareil compatible avec Apple Intelligence, son activation et un modèle prêt sur l’appareil.",
    "finalCompatibility": "Ces indications correspondent à la version actuelle. La compatibilité et la disponibilité définitives seront précisées sur l’App Store.",
    "languageTitle": "Langues",
    "languages": "L’application est disponible en français, en anglais et en coréen. Les conversations avec l’IA sont principalement prises en charge en anglais. En français et en coréen, cette fonction est encore en version alpha. La qualité des échanges dépend aussi du modèle choisi.",
    "connectionsTitle": "iPhone et Mac · Aperçu",
    "connections": "Une fois les deux versions disponibles, connectez vos appareils au même réseau local, déverrouillez-les et ouvrez Moirion sur chacun. Avec votre iPhone, scannez le code QR affiché sur le Mac. Vous pourrez alors autoriser la copie de vos nouvelles notes et de leurs versions successives sur le Mac. Les originaux resteront sur votre iPhone. Si un modèle local compatible est installé sur le Mac, celui-ci pourra aussi répondre à vos questions après confirmation de votre part.",
    "accountTitle": "Faut-il un compte ou un modèle d’IA ?",
    "accountAnswer": "Vous pouvez commencer sans compte. Écrire, parcourir les archives et ouvrir vos notes ne nécessitent aucun modèle d’IA. Un modèle compatible sera nécessaire si vous souhaitez converser avec votre journal.",
    "footerNote": "Un petit espace pour votre quotidien.",
    "privacy": "Confidentialité",
    "terms": "Conditions d’utilisation",
    "support": "Contact",
    "membership": "Auxtho, la société qui développe Moirion, fait partie du programme NVIDIA Inception.",
    "motionOn": "Mouvements : activés",
    "motionOff": "Mouvements : désactivés",
    "previewNote": "Essayez d’écrire quelques mots. Ils disparaîtront à la fermeture de l’aperçu. L’enregistrement et les conversations avec l’IA sont désactivés ici.",
    "actualScreens": "Captures réelles de l’application",
    "description": "Un journal sur votre appareil. Relisez une page et parlez-en avec l’IA.",
    "lookInside": "Découvrir l’appli",
    "readLetter": "Lire la lettre ↓",
    "notesLink": "Notes techniques en anglais ↗"
  }
} /* end-locale-data */;
  const dictionaries = { en: english, ...translations };
  const resolveLocale = value => Object.hasOwn(dictionaries, value) ? value : "en";

  const preference = 'moirion.site.language';
  const picker = document.querySelector('.welcome-language select');
  function supportedLanguage(value) {
    const key = value?.trim().toLowerCase().split(/[-_]/)[0];
    return Object.hasOwn(dictionaries, key) ? key : null;
  }
  function initialLanguage() {
    // A link can request a language for this visit without changing a saved choice.
    const linked = supportedLanguage(new URLSearchParams(location.search).get('lang'));
    if (linked) return linked;
    if (document.documentElement.dataset.edition) return document.documentElement.dataset.edition;
    try {
      const remembered = supportedLanguage(localStorage.getItem(preference));
      if (remembered) return remembered;
    } catch { /* Storage is optional in private browsing. */ }
    for (const tag of navigator.languages || []) {
      const choice = supportedLanguage(tag);
      if (choice) return choice;
    }
    return supportedLanguage(navigator.language);
  }

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const forcedColors = window.matchMedia('(forced-colors: active)');
  const supportsInk = Boolean(window.NotebookPen && window.NotebookSheet);
  const story = document.querySelector('.story-scroll');
  const bookStage = story?.querySelector('.book-stage');
  const coverPage = story?.querySelector('.cover-page');
  const paper = story?.querySelector('.letter-page') || story?.querySelector('.notebook');
  const releasePage = story?.querySelector('.release-page');
  const creditsPage = story?.querySelector('.credits-page');
  const creditsViewport = creditsPage?.querySelector('.credits-viewport');
  const creditsContent = creditsPage?.querySelector('.credits-content');
  const deck = story?.querySelector('.scene-deck');
  const scenes = story ? [...story.querySelectorAll('.story-scene')] : [];
  const passages = [...document.querySelectorAll('[data-ink]')];
  const completed = new WeakMap();
  let runs = [];
  let letterRuns = [];
  let letterLength = 1;
  let frame = 0;
  let layoutPending = false;
  let motionDisabled = false;
  let printing = false;
  let readingMode = false;
  let stationary = false;
  let travel = 1;
  let introTravel = 1;
  let blankHold = 1;
  let coverTurnStart = 1;
  let letterStart = 1;
  let writingStart = 2;
  let writingTravel = 1;
  let turnTravel = 1;
  let releaseStart = 1;
  let releaseRead = 1;
  let creditsStart = 1;
  let creditsHeight = 1;
  let viewportHeight = window.innerHeight;
  let layoutWidth = window.innerWidth;
  let locale = 'en';
  let curl = null;
  const main = document.querySelector('main');
  const welcome = document.querySelector('.welcome');
  const languageGate = document.querySelector('.language-gate');
  const signature = document.querySelector('.brand-signature');
  let started = false;
  let starting = false;
  let navigationFrame = 0;
  const motionButton = document.querySelector('[data-motion-toggle]');
  const clamp = value => Math.max(0, Math.min(1, value));
  const motionAllowed = () => supportsInk && !motionDisabled && !readingMode && !printing && !reducedMotion.matches && !forcedColors.matches;

  function updateMotionLabel() {
    const enabled = motionAllowed();
    document.documentElement.dataset.ambientMotion = enabled ? 'on' : 'off';
    document.dispatchEvent(new CustomEvent('moirion-motion-change'));
    if (!motionButton) return;
    motionButton.textContent = dictionaries[locale][enabled ? 'motionOn' : 'motionOff'];
    motionButton.setAttribute('aria-pressed', String(enabled));
  }

  function showAllText() {
    runs.forEach(run => { run.node.classList.remove('ink-running'); run.painted = false; });
  }

  function finishReading() {
    runs.forEach(run => completed.set(run.node, 1));
    showAllText();
  }

  function paintRun(run, fraction) {
    const previous = completed.get(run.node) || 0;
    const progress = Math.max(previous, clamp(fraction));
    if (progress === previous && run.painted) return;
    run.painted = true;
    completed.set(run.node, progress);
    run.node.classList.add('ink-running');
    NotebookPen.paint(run, progress);
  }

  function focusPageHeading(page) {
    const heading = page?.querySelector('h1, h2') || page;
    if (!heading) return;
    if (!heading.hasAttribute('tabindex')) heading.setAttribute('tabindex', '-1');
    heading.focus({ preventScroll: true });
  }

  function resetPageAccess() {
    [welcome, coverPage, paper, releasePage, creditsPage].forEach(page => {
      page?.removeAttribute('inert');
      page?.removeAttribute('aria-hidden');
      page?.classList.remove('is-turned');
    });
  }

  function updatePageAccess(turn, intro, creditsTurn, coverTurn) {
    // The eased translation has moved the outgoing sheet fully off the book
    // by this point. Don't leave the already-visible page inert until the end.
    const current = creditsTurn >= 0.86 ? creditsPage : turn >= 0.86 ? releasePage : coverTurn >= 0.86 ? paper : intro >= 1 ? coverPage : welcome;
    // Make the destination focusable before removing its predecessor. Native
    // inert prevents controls on the covered page from taking keyboard focus.
    current?.removeAttribute('inert');
    current?.removeAttribute('aria-hidden');
    [welcome, coverPage, paper, releasePage, creditsPage].forEach(page => {
      if (!page || page === current) return;
      if (page.contains(document.activeElement)) focusPageHeading(current);
      page.setAttribute('inert', '');
      page.setAttribute('aria-hidden', 'true');
    });
  }

  function clearCurl() {
    if (!curl) return;
    curl.source.classList.remove('curl-source');
    curl.renderer?.dispose();
    curl.layer?.remove();
    bookStage.classList.remove('has-curl');
    curl = null;
  }

  function paintCurl(source, progress) {
    if (!source || progress <= 0.001 || progress >= 0.999) { clearCurl(); return; }
    if (!curl || curl.source !== source) {
      clearCurl();
      try {
        const renderer = NotebookSheet.create(source, bookStage);
        curl = { source, renderer };
        source.classList.add('curl-source');
        bookStage.classList.add('has-curl');
      } catch (error) {
        console.warn('Notebook paper fallback:', error.message);
        // A readable, single rigid sheet when a browser cannot render WebGL.
        curl = { source };
      }
    }
    curl.renderer?.paint(progress * progress * (3 - 2 * progress));
  }

  let inkPosition = 0;
  let inkTime = 0;
  function paintInk() {
    if (!started) return;
    if (!stationary || !motionAllowed()) { clearCurl(); resetPageAccess(); showAllText(); return; }
    const distance = 16 - story.getBoundingClientRect().top;
    const intro = clamp(distance / introTravel);
    const smooth = value => value * value * (3 - 2 * value);
    const fade = smooth(clamp((intro - 0.86) / 0.14));
    const paperReveal = smooth(clamp((intro - 0.3) / 0.42));
    // Settle the sheet before handing the title over, so two differently
    // scaled copies never cross-fade into a double outline.
    const approach = smooth(clamp((intro - 0.36) / 0.48));
    const welcomeTop = welcome.querySelector('h1').getBoundingClientRect().top - welcome.getBoundingClientRect().top;
    const sheetScale = bookStage.getBoundingClientRect().width / bookStage.clientWidth || 1;
    const coverTop = (coverPage.querySelector('h2').getBoundingClientRect().top - coverPage.getBoundingClientRect().top) / sheetScale;
    main.style.setProperty('--intro-opacity', String(1 - fade));
    main.style.setProperty('--intro-y', `${-(welcomeTop - coverTop) * approach}px`);
    main.style.setProperty('--intro-blur', '0px');
    main.style.setProperty('--cover-title-opacity', String(fade));
    main.style.setProperty('--paper-opacity', String(paperReveal));
    main.style.setProperty('--paper-y', `${48 * (1 - approach)}px`);
    main.style.setProperty('--paper-scale', String(0.7 + 0.3 * approach));
    // The sheet is fully present before headings appear or ink begins.
    // Fragment scroll positions can round down by a subpixel.
    const contentsReady = distance >= letterStart - 1;
    main.style.setProperty('--page-contents-ready', contentsReady ? '1' : '0');
    main.style.setProperty('--page-contents-visibility', contentsReady ? 'visible' : 'hidden');
    // Blank paper first, then a slow cumulative letter, then the left page turn.
    const coverTurn = clamp((distance - coverTurnStart) / turnTravel);
    main.style.setProperty('--cover-turn', String(smooth(coverTurn)));
    coverPage.classList.toggle('is-turned', coverTurn >= 0.999);
    const progress = clamp((distance - writingStart) / writingTravel);
    const turn = clamp((distance - writingStart - writingTravel) / turnTravel);
    const creditsTurn = clamp((distance - releaseStart - releaseRead) / turnTravel);
    main.style.setProperty('--page-turn', String(smooth(turn)));
    main.style.setProperty('--credits-turn', String(smooth(creditsTurn)));
    paper.classList.toggle('is-turned', turn >= 0.999);
    releasePage.classList.toggle('is-turned', creditsTurn >= 0.999);
    main.style.setProperty('--letter-footer-opacity', String(clamp((progress - 0.94) / 0.06)));
    main.style.setProperty('--letter-footer-visibility', progress >= 0.94 ? 'visible' : 'hidden');
    if (creditsTurn >= 0.999 && signature?.getBoundingClientRect().top < window.innerHeight * 0.93) {
      signature.classList.add('is-revealed');
    }
    // The final sheet leaves the pinned timeline as one intact page. Never
    // slide its rows underneath a fixed title or through an inner clipping box.
    story.classList.toggle('is-at-credits', distance >= creditsStart - 1);
    story.classList.toggle('is-revealing-credits', creditsTurn > 0);
    const now = performance.now();
    const desiredInk = progress * letterLength;
    const elapsed = Math.min(.05, (now - (inkTime || now)) / 1000);
    inkTime = now;
    // Scroll asks for ink; the pen catches up at a bounded pace rather than
    // stamping entire words in a single wheel event. Leaving the sheet finishes
    // its texture immediately so a fast reader never gets trapped waiting.
    inkPosition = turn > 0 ? letterLength : Math.min(desiredInk, inkPosition + elapsed * 500);
    if (desiredInk < inkPosition) inkPosition = desiredInk;
    letterRuns.forEach(run => paintRun(run, (inkPosition - run.start) / run.length));
    if (inkPosition < desiredInk && turn === 0) queuePaint();
    const turning = [[coverPage, coverTurn], [paper, turn], [releasePage, creditsTurn]].find(([, value]) => value > 0 && value < 1);
    paintCurl(turning?.[0], turning?.[1] || 0);
    updatePageAccess(turn, distance >= introTravel - 1 ? 1 : intro, creditsTurn, coverTurn);
  }

  function cancelNavigation() {
    if (navigationFrame) window.cancelAnimationFrame(navigationFrame);
    navigationFrame = 0;
  }

  function scrollToScene(top, animate, done) {
    cancelNavigation();
    const target = Math.max(0, Math.min(top, document.documentElement.scrollHeight - window.innerHeight));
    if (!animate || !motionAllowed()) { instantScroll(target); done(); return; }
    const from = window.scrollY;
    const duration = Math.min(1150, Math.max(750, Math.abs(target - from) / window.innerHeight * 1050));
    const began = performance.now();
    const step = now => {
      const t = clamp((now - began) / duration);
      const eased = t * t * (3 - 2 * t);
      instantScroll(from + (target - from) * eased);
      paintInk();
      if (t < 1) navigationFrame = window.requestAnimationFrame(step);
      else { navigationFrame = 0; done(); }
    };
    navigationFrame = window.requestAnimationFrame(step);
  }

  function instantScroll(top) {
    window.scrollTo({ top: Math.max(0, top), behavior: 'instant' });
  }

  function configureLayout(preservePosition = true) {
    clearCurl();
    if (!started) return;
    if (!story || !bookStage || !coverPage || !paper || !releasePage || !creditsPage || !creditsViewport || !creditsContent || !deck || scenes.length !== 1) {
      stationary = false;
      story?.classList.remove('is-stationary', 'is-at-credits');
      main.classList.remove('has-letter-stage');
      resetPageAccess();
      showAllText();
      updateMotionLabel();
      return;
    }
    const before = story.getBoundingClientRect();
    const wasStationary = stationary;
    const oldDistance = Math.max(0, 16 - before.top);
    const oldHeight = Math.max(1, viewportHeight);
    const oldCreditsStart = creditsStart;
    const oldReleaseStart = releaseStart;
    const oldInkProgress = clamp((oldDistance - writingStart) / writingTravel);
    const wasAfter = before.bottom <= 16;
    const wasInside = before.top < 16 && before.bottom > 16;
    const staticAnchor = !wasStationary ? [creditsPage, releasePage, paper, welcome].map(page => ({ page, rect: page.getBoundingClientRect() }))
      .find(item => item.rect.top <= window.innerHeight * .5 && item.rect.bottom > 0) : null;
    // svh is independent of Safari's expanding/collapsing address bar.
    // Measure only during layout, never during the scroll animation.
    const mobileViewport = window.matchMedia('(pointer: coarse)').matches;
    if (mobileViewport && CSS.supports('height', '100svh')) {
      const measure = document.createElement('div');
      measure.style.cssText = 'position:fixed;height:100svh;width:0;visibility:hidden;pointer-events:none';
      document.body.append(measure);
      viewportHeight = measure.getBoundingClientRect().height;
      measure.remove();
    } else viewportHeight = window.innerHeight;
    const stageHeight = Math.max(0, viewportHeight - 32);
    introTravel = Math.max(1, viewportHeight * 1.15);
    blankHold = Math.max(1, viewportHeight * 0.2);
    turnTravel = Math.max(1, viewportHeight * 1.05);
    coverTurnStart = introTravel + viewportHeight * 0.4;
    letterStart = coverTurnStart + turnTravel;
    writingStart = letterStart + blankHold;
    writingTravel = Math.max(1, viewportHeight * 5.8);
    releaseStart = writingStart + writingTravel + turnTravel;
    releaseRead = Math.max(1, viewportHeight);
    creditsStart = releaseStart + releaseRead + turnTravel;
    story.style.setProperty('--credits-start', `${creditsStart}px`);
    main.style.setProperty('--stage-height', `${stageHeight}px`);
    story.style.setProperty('--stage-height', `${stageHeight}px`);
    scenes.forEach(scene => {
      scene.classList.add('is-active');
      scene.removeAttribute('aria-hidden');
      scene.removeAttribute('inert');
    });
    const candidate = motionAllowed() && CSS.supports('position', 'sticky') && CSS.supports('overflow', 'clip')
      && 'inert' in HTMLElement.prototype && stageHeight > 0;
    main.classList.toggle('has-letter-stage', candidate);
    story.classList.toggle('is-stationary', candidate);
    story.classList.remove('is-at-credits');
    const available = candidate ? deck.clientHeight : 0;
    stationary = candidate && available > 0
      && scenes.every(scene => scene.scrollHeight <= available + 2)
      && releasePage.scrollHeight <= stageHeight + 2;
    creditsHeight = Math.max(stageHeight, Math.ceil(creditsPage.getBoundingClientRect().height));
    story.style.setProperty('--credits-height', `${creditsHeight}px`);
    // End at the real bottom of the sheet, with the same 16px desk margin.
    travel = creditsStart + creditsHeight - stageHeight + 16;
    story.style.setProperty('--travel', `${travel}px`);
    story.classList.toggle('is-stationary', stationary);
    main.classList.toggle('has-letter-stage', stationary);
    if (!stationary) { resetPageAccess(); showAllText(); }
    if (preservePosition) {
      const after = story.getBoundingClientRect();
      if (!wasStationary && stationary && staticAnchor) {
        // Returning from motion-off or a short viewport keeps the visible page,
        // instead of interpreting its ordinary scroll offset as intro progress.
        const destination = staticAnchor.page === creditsPage ? creditsStart + Math.max(0, 16 - staticAnchor.rect.top)
          : staticAnchor.page === releasePage ? releaseStart
          : staticAnchor.page === paper ? writingStart + writingTravel : 0;
        if (staticAnchor.page !== welcome) finishReading();
        instantScroll(window.scrollY + after.top - 16 + destination);
      } else if (wasAfter) instantScroll(window.scrollY + after.bottom - before.bottom);
      else if (wasInside && wasStationary && stationary) {
        // A longer final sheet adds ordinary document space, without moving
        // the reader to a different part of the earlier page-turn timeline.
        const nextDistance = oldDistance >= oldCreditsStart
          ? creditsStart + Math.min(oldDistance - oldCreditsStart, travel - creditsStart)
          : oldDistance / oldHeight * viewportHeight;
        instantScroll(window.scrollY + after.top - 16 + nextDistance);
      } else if (wasInside && wasStationary && !stationary) {
        const target = oldDistance >= oldCreditsStart ? creditsPage
          : oldDistance >= oldReleaseStart ? releasePage
          : letterRuns.find(run => run.start / letterLength >= oldInkProgress)?.node || scenes[0];
        instantScroll(window.scrollY + target.getBoundingClientRect().top - 24);
      }
    }
    updateMotionLabel();
  }

  function queuePaint(needsLayout = false) {
    layoutPending ||= needsLayout;
    if (frame) return;
    frame = window.requestAnimationFrame(() => {
      frame = 0;
      if (layoutPending) { layoutPending = false; configureLayout(); }
      paintInk();
    });
  }

  function buildInk() {
    if (!supportsInk) { runs = []; letterRuns = []; return; }
    let offset = 0;
    inkPosition = 0; inkTime = 0;
    runs = passages.map(node => {
      node.classList.remove('ink-running');
      const pen = NotebookPen.build(node);
      const run = { node, ...pen, start: offset, painted: false };
      if (paper?.contains(node)) offset += run.length;
      return run;
    });
    letterRuns = runs.filter(run => paper?.contains(run.node));
    letterLength = Math.max(1, offset);
  }

  function setLanguage(next, updateUrl = false, preservePosition = true) {
    // Completion belongs to this rendering of the letter, not to its DOM node.
    // Reusing a node after translation must not reveal the entire new language.
    runs.forEach(run => completed.delete(run.node));
    locale = resolveLocale(next);
    const dictionary = dictionaries[locale];
    copyNodes.forEach(node => { node.textContent = dictionary[node.dataset.copy] || english[node.dataset.copy]; });
    document.documentElement.lang = locale;
    const siteLanguage=locale==='ko'?'ko':'en';
    document.querySelector('[data-notes]').href='https://auxtho.com/evidence-notes.html?lang='+siteLanguage+'&product=Moirion#notes-'+siteLanguage;
    document.querySelector('[data-home]').href='https://auxtho.com/?lang='+siteLanguage;
    const edition = document.querySelector('link[hreflang="' + locale + '"]');
    if (edition) {
      document.title = edition.title;
      document.querySelector('link[rel="canonical"]').href = edition.href;
      document.querySelector('meta[property="og:url"]').content = edition.href;
      document.querySelectorAll('meta[property="og:title"],meta[name="twitter:title"]').forEach(tag => tag.content = edition.title);
      document.querySelectorAll('meta[name="description"],meta[property="og:description"],meta[name="twitter:description"]').forEach(tag => tag.content = edition.dataset.summary);
      const json = document.querySelector('script[type="application/ld+json"]');
      if (json) {
        const app = JSON.parse(json.textContent);
        app.mainEntityOfPage = edition.href;
        app.description = edition.dataset.summary;
        json.textContent = JSON.stringify(app);
      }
    }
    document.querySelectorAll('[data-language]').forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.language === locale));
    });
    const labels = [
      ['.wordmark[aria-label]', 'Moirion home', 'Moirion 처음으로'],
      ['.language-switch', 'Website language', '홈페이지 언어'],
      ['.chapter-nav', 'The journal story', '일기 이야기'],
      ['.conversation-example', 'Illustrative conversation about the example entry', '예시 기록으로 구성한 대화'],
      ['.site-footer nav', 'Support and company', '문의 및 회사 안내'],
      ['section.closing-chapter[aria-label]', 'More about Moirion', 'Moirion 자세히 보기'],
    ];
    const frenchLabels = ['Accueil Moirion', 'Langue du site', 'Le récit du journal', 'Exemple de conversation à propos d’une note', 'Contact et société', 'En savoir plus sur Moirion'];
    labels.forEach(([selector, en, ko], index) => document.querySelector(selector)?.setAttribute('aria-label', locale === 'fr' ? frenchLabels[index] : locale === 'ko' ? ko : en));
    document.querySelectorAll('.page-navigation').forEach(nav => nav.setAttribute('aria-label', locale === 'fr' ? 'Pages du carnet' : locale === 'ko' ? '공책 페이지' : 'Notebook pages'));
    document.querySelectorAll('.app-capture img, .screen-pair img').forEach((img, index) => {
      const names = locale === 'fr' ? ['Écran réel d’écriture de Moirion sur Mac', 'Archives réelles de Moirion sur Mac', 'Conversation réelle dans Moirion sur Mac'] : locale === 'ko'
        ? ['Mac의 실제 Moirion 글쓰기 화면', 'Mac의 실제 Moirion 보관함', 'Mac의 실제 Moirion 대화 화면']
        : ['Actual Moirion writing screen on Mac', 'Actual Moirion archive on Mac', 'Actual Moirion conversation on Mac'];
      img.alt = names[index];
    });
    picker.value = locale;
    picker.setAttribute('aria-label', locale === 'ko' ? '홈페이지 언어' : locale === 'fr' ? 'Langue du site' : 'Website language');
    document.querySelector('[data-current-language]').textContent = locale === 'ko' ? '한국어' : locale.toUpperCase();
    if (updateUrl) {
      // Only a manual choice updates the browser preference.
      try { localStorage.setItem(preference, locale); } catch { /* Keep the explicit URL. */ }
      const url = new URL(window.location.href);
      url.pathname = locale === 'en' ? '/' : '/' + locale;
      url.searchParams.set('lang', locale);
      window.history.replaceState(null, '', url);
    }
    buildInk();
    configureLayout(preservePosition);
    paintInk();
  }

  function hashTarget() {
    try { return document.getElementById(decodeURIComponent(window.location.hash.slice(1))); }
    catch { return null; }
  }

  function revealTarget(target, focus = false, restartLetter = false, openDisclosure = true, animate = false) {
    if (!target || !started) return;
    if (target.id === 'top') {
      letterRuns.forEach(run => { completed.delete(run.node); run.painted = false; });
      inkPosition = 0; inkTime = 0;
      signature?.classList.remove('is-revealed');
    }
    let parent = target;
    while (parent) {
      if (openDisclosure && parent instanceof HTMLDetailsElement) parent.open = true;
      parent = parent.parentElement;
    }
    if (stationary && creditsPage.contains(target)) configureLayout(false);
    if (stationary && story.contains(target)) {
      let destination;
      if (creditsPage.contains(target)) {
        const offset = target === creditsPage || target.id === 'inside' ? 0 : Math.max(0, target.getBoundingClientRect().top - creditsPage.getBoundingClientRect().top - 24);
        destination = creditsStart + offset;
      } else if (releasePage.contains(target)) {
        destination = releaseStart;
      } else if (coverPage.contains(target)) {
        destination = introTravel;
      } else {
        const targetRuns = letterRuns.filter(run => target.contains(run.node) || run.node.contains(target));
        const last = target === scenes[0] ? null : targetRuns.at(-1);
        // A visitor following a letter link can read it without another scroll.
        // Manual scrolling still travels through the blank sheet and the pen strokes.
        destination = target === scenes[0] ? writingStart + writingTravel
          : last ? writingStart + (last.start + last.length) / letterLength * writingTravel : letterStart;
        const desiredCharacters = last ? last.start + last.length : 0;
        letterRuns.forEach(run => {
          if (run.start < desiredCharacters) paintRun(run, (desiredCharacters - run.start) / run.length);
        });
      }
      const top = window.scrollY + story.getBoundingClientRect().top - 16 + destination;
      scrollToScene(top, animate, () => {
        if (target === scenes[0]) {
          inkPosition = letterLength;
          letterRuns.forEach(run => paintRun(run, 1));
        }
        paintInk();
        if (focus) focusPageHeading(target);
      });
      return;
    } else {
      // Opening a disclosure or enabling the book changes document height.
      // Resolve ordinary anchors after that layout instead of relying on the
      // browser's earlier fragment position.
      instantScroll(window.scrollY + target.getBoundingClientRect().top - 24);
    }
    if (focus) {
      if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
    }
    queuePaint();
  }

  function syncLocation() {
    if (!started) {
      const target = hashTarget();
      if (starting || !target || !(releasePage.contains(target) || creditsPage.contains(target))) return;
      languageGate.hidden = true;
      main.hidden = false;
      main.removeAttribute('inert');
      document.querySelector('.skip-link').hidden = false;
      document.body.classList.add('film-ready');
      started = true;
      setLanguage(initialLanguage() || 'en', false, false);
    }
    const next = supportedLanguage(new URLSearchParams(location.search).get('lang')) || supportedLanguage(location.pathname.slice(1)) || locale;
    if (next !== locale) setLanguage(next, false, false);
    revealTarget(hashTarget());
  }

  document.querySelectorAll('[data-language]').forEach(button => {
    button.addEventListener('click', () => setLanguage(button.dataset.language, true));
  });
  picker.addEventListener('change', () => setLanguage(picker.value, true));
  picker.closest('label').hidden = false;
  const languageSwitch = document.querySelector('.language-switch');
  if (languageSwitch) languageSwitch.hidden = false;
  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest?.('a[href^="#"]');
    if (!link) return;
    let target;
    try { target = document.getElementById(decodeURIComponent(link.getAttribute('href').slice(1))); }
    catch { return; }
    if (!target || !stationary || (!story.contains(target) && target !== main)) return;
    event.preventDefault();
    const url = new URL(window.location.href);
    url.hash = target.id;
    if (url.href !== window.location.href) window.history.pushState(null, '', url);
    revealTarget(target, event.detail === 0, false, true, target.id !== 'inside');
  });
  window.addEventListener('scroll', () => queuePaint(), { passive: true });
  window.addEventListener('wheel', cancelNavigation, { passive: true });
  window.addEventListener('touchstart', cancelNavigation, { passive: true });
  window.addEventListener('resize', () => {
    // Mobile browser chrome expands on upward scroll. Keep the book timeline
    // stable rather than switching to the fully readable fallback mid-story.
    const chromeOnly = window.matchMedia('(pointer: coarse)').matches
      && window.innerWidth === layoutWidth;
    if (chromeOnly) { queuePaint(); return; }
    layoutWidth = window.innerWidth;
    cancelNavigation(); queuePaint(true);
  }, { passive: true });
  window.addEventListener('hashchange', syncLocation);
  window.addEventListener('popstate', syncLocation);
  window.addEventListener('pageshow', event => {
    if (event.persisted) configureLayout(false);
    syncLocation();
    queuePaint();
  });
  window.addEventListener('beforeprint', () => { printing = true; configureLayout(); finishReading(); });
  window.addEventListener('afterprint', () => { printing = false; configureLayout(); queuePaint(); });
  document.addEventListener('toggle', () => queuePaint(true), true);
  document.addEventListener('focusin', event => {
    if (!stationary || !creditsContent?.contains(event.target)) return;
    const rect = event.target.getBoundingClientRect();
    if (rect.top < 16 || rect.bottom > window.innerHeight - 16) revealTarget(event.target, false, false, false);
  });
  document.addEventListener('keydown', event => {
    if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(event.key)) cancelNavigation();
    if (event.key === 'Tab') {
      finishReading();
      if (curl) { readingMode = true; configureLayout(); }
    }
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'f') {
      readingMode = true;
      configureLayout();
      finishReading();
    }
  });
  const onPreferenceChange = () => queuePaint(true);
  for (const media of [reducedMotion, forcedColors]) {
    if (media.addEventListener) media.addEventListener('change', onPreferenceChange);
    else media.addListener(onPreferenceChange);
  }
  motionButton?.addEventListener('click', () => {
    // The button reflects the actual state, including browser-Find fallback.
    motionDisabled = motionAllowed();
    readingMode = false;
    configureLayout();
    queuePaint();
  });
  if (motionButton) motionButton.hidden = false;
  async function startFilm(language) {
    if (starting || started) return;
    starting = true;
    languageGate.querySelectorAll('button').forEach(button => { button.disabled = true; });
    if (!reducedMotion.matches && languageGate.animate) {
      await languageGate.animate([{ opacity: 1 }, { opacity: 0, transform: 'translateY(-4px)' }],
        { duration: 400, easing: 'ease', fill: 'forwards' }).finished.catch(() => {});
    }
    languageGate.hidden = true;
    document.body.classList.add('film-ready');
    main.hidden = false;
    document.querySelector('.skip-link').hidden = false;
    main.removeAttribute('inert');
    started = true;
    const url = new URL(window.location.href);
    url.hash = '';
    window.history.replaceState(null, '', url);
    instantScroll(0);
    setLanguage(language, true, false);
    instantScroll(0);
    paintInk();
    focusPageHeading(welcome);
  }
  document.querySelectorAll('[data-start-language]').forEach(button => {
    button.addEventListener('click', () => startFilm(button.dataset.startLanguage));
  });
  // Keep direct release and support links accessible even without a language match.
  const directTarget = hashTarget();
  const directReference = directTarget && (releasePage.contains(directTarget) || creditsPage.contains(directTarget));
  const chosenLanguage = initialLanguage();
  if (languageGate && !directReference && !chosenLanguage) {
    languageGate.hidden = false;
    document.querySelector('.skip-link').hidden = true;
    main.hidden = true;
    main.setAttribute('inert', '');
    instantScroll(0);
  } else {
    document.body.classList.add('film-ready');
    started = true;
    setLanguage(chosenLanguage || 'en', false, false);
    revealTarget(directTarget);
  }
  document.fonts?.ready.then(() => queuePaint(true));
})();
