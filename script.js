(() => {
  'use strict';

  const $ = (selector, root = document) => root.querySelector(selector);
  const stage = $('#stage');
  const scene = $('#scene');
  const film = $('#film');
  const wash = $('#transition-wash');
  const startButton = $('#start-button');
  const controls = $('#media-controls');
  const nextButton = $('#next-scene-button');
  const pauseButton = $('#pause-button');
  const volumeInput = $('#volume');
  const announcer = $('#announcer');
  const devNotice = $('#dev-notice');
  const progress = $('#film-progress');
  const progressLabel = $('#film-progress-label');
  const progressFill = $('#film-progress-fill');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const isDevelopment = location.hostname === 'localhost' || location.hostname === '127.0.0.1' || new URLSearchParams(location.search).has('dev');
  const CHAPTER_CARD_MS = 20_000;
  const PRECIEUSE_CHAPTER_CARD_MS = 24_000;
  const TRIBUTE_MESSAGE_MS = 40_000;
  const OM_SHOWCASE_MS = 60_000;

  const people = {
    gama: {
      name: 'Gama', theme: 'gama', asset: 'poupee.svg', assetClass: 'doll',
      floatingCount: 50,
      message: 'Papa, je suis ta petite dernière, et ton amour est mon plus beau repère.',
      video: 'gama.mp4', portrait: 'gama.webp', portraitOrientation: 'portrait'
    },
    gadiel: {
      name: 'Gadiel', theme: 'gadiel', asset: 'voiture.svg', assetClass: 'car',
      floatingCount: 50,
      message: 'Papa, je suis ton troisième enfant, et je suis heureux de partager ces moments avec toi.',
      video: 'gadiel.mp4', portrait: 'gadiel.webp', portraitOrientation: 'portrait'
    },
    brayan: {
      name: 'Brayan', theme: 'brayan', asset: 'ballon.svg', assetClass: 'ball',
      floatingCount: 50,
      message: 'Papa, je suis ton deuxième enfant et ton premier garçon. Je suis fier de toi et je t’aime très fort.',
      video: 'brayan.mp4', portrait: 'brayan.webp', portraitOrientation: 'portrait'
    },
    gabriella: {
      name: 'Gabriella', theme: 'gabriella', asset: 'papillon.svg',
      floatingCount: 50,
      message: 'Papa, je suis ta fille aînée et je serai toujours à tes côtés.',
      video: 'gabriella.mp4', portrait: 'gabriella.webp', portraitOrientation: 'portrait'
    },
    precieux: {
      name: 'Précieuse', theme: 'precieux', asset: 'coeur.svg',
      floatingCount: 50,
      message: 'Mon amour, merci d’être l’homme avec qui je partage ma vie et construis notre famille. Dans les joies comme dans les épreuves, je suis heureuse d’avancer à tes côtés. Je t’aime profondément, aujourd’hui et pour toutes les années à venir.',
      portrait: 'precieuse.webp', portraitOrientation: 'portrait'
    },
    maman: {
      name: 'Kulutu', theme: 'family', video: 'kulutu.mp4', floatingCount: 0
    }
  };

  const flow = [
    { type: 'tribute' },
    {
      type: 'letter', theme: 'tribute', kicker: 'De la part de tes enfants', title: 'Notre papa, notre complice',
      paragraphs: [
        'On dit souvent que les papas, par nature, sont parfois impressionnants, voire un peu intimidants. Mais nous, nous avons la chance d’avoir un papa qui est aussi notre pote, notre confident et notre complice.',
        'Papa, si seulement tu savais à quel point nous t’aimons ! Derrière nos taquineries, nos petites disputes et nos moments de folie se cache un amour immense.',
        'Tu es bien plus qu’un père pour nous. Tu es aussi cette personne avec qui nous pouvons rire, plaisanter et partager tant de beaux moments.',
        'Ne change surtout pas. Nous aimons notre papa comme il est ! ❤️'
      ],
      duration: 50_000
    },
    { type: 'chapter', person: 'gabriella', number: '01' }, { type: 'video', person: 'gabriella' },
    { type: 'chapter', person: 'brayan', number: '02' }, { type: 'video', person: 'brayan' },
    { type: 'chapter', person: 'gadiel', number: '03' }, { type: 'video', person: 'gadiel' },
    { type: 'chapter', person: 'gama', number: '04' }, { type: 'video', person: 'gama' },
    { type: 'chapter', person: 'precieux', number: '05' },
    {
      type: 'letter', theme: 'tribute', kicker: 'Une reconnaissance immense', title: 'Nous voyons tout',
      paragraphs: [
        'Notre papa ne manque jamais une occasion de nous rappeler combien il nous aime. À travers ses paroles, ses gestes et surtout ses sacrifices, il nous montre chaque jour l’importance que nous avons dans sa vie.',
        'Il fait tellement pour nous, parfois même au prix de ses propres envies et de son confort. Il se donne les moyens de nous voir avancer, grandir et réussir.',
        'Aujourd’hui, c’est à notre tour de lui rappeler quelque chose d’essentiel : nous aussi, nous l’aimons profondément.',
        'Papa, sache que tous tes efforts ne passent pas inaperçus. Nous voyons tes sacrifices, nous apprécions tout ce que tu fais et nous sommes reconnaissants de t’avoir comme père. Même si nous ne trouvons pas toujours les mots pour te le dire, notre amour et notre reconnaissance envers toi sont immenses.',
        'Chacun de tes enfants tenait à sa manière à vous témoignez son amour, à vous faire comprendre combien vous comptez pour lui.'
      ],
      duration: 63_000
    },
    {
      type: 'letter', theme: 'family', kicker: 'Encore une surprise', title: 'Mais attendez…',
      paragraphs: [
        'Mais attendez… la surprise n’est pas encore terminée !',
        'Il y a encore une personne qui tient particulièrement à vous et qui souhaite, elle aussi, vous montrer à quel point vous comptez dans sa vie.',
        'Parce qu’aujourd’hui, ce n’est pas seulement vos enfants qui veulent vous célébrer. D’autres personnes portent également une grande affection pour vous.',
        'Alors, papa, préparez-vous à découvrir un autre témoignage rempli d’amour et d’attention…',
        'Place à cette autre belle surprise ! ❤️'
      ],
      duration: 43_000
    },
    { type: 'video', person: 'maman' },
    { type: 'om' }, { type: 'family' }
  ];

  let stepIndex = -1;
  let phase = 'introduction';
  let transitionLocked = false;
  let hasStarted = false;
  let isPaused = false;
  let audioUnlocked = false;
  let autoTimer = null;
  let autoDeadline = 0;
  let autoRemaining = 0;
  let autoAction = null;
  let currentVideo = null;
  let currentVideoSource = '';
  let resizeVideoFrame = null;
  let videoAdvanced = false;
  let music = null;
  let omAnthem = null;
  let birthdaySong = null;

  const announce = (message) => { announcer.textContent = message; };
  const track = (filename) => `assets/${filename}`;

  function updateFilmProgress(index) {
    const step = flow[index];
    if (!step) return;
    const sequence = String(index + 1).padStart(2, '0');
    const label = step.type === 'chapter'
      ? `PORTRAIT · ${people[step.person].name}`
      : step.type === 'video'
        ? `TÉMOIGNAGE · ${people[step.person].name}`
        : step.type === 'tribute'
          ? 'OUVERTURE'
          : step.type === 'letter'
            ? 'LETTRE'
            : step.type === 'om'
              ? 'PASSION'
              : 'DÉNOUEMENT';
    progressLabel.textContent = `${label}  /  ${sequence} — ${String(flow.length).padStart(2, '0')}`;
    progressFill.style.transform = `scaleX(${(index + 1) / flow.length})`;
  }

  function setTheme(theme) {
    film.className = `film theme-${theme || 'gama'}`;
  }

  function showDevelopmentHint(message) {
    if (!isDevelopment) return;
    devNotice.textContent = message;
    devNotice.hidden = false;
  }

  function clearAutoAdvance() {
    if (autoTimer !== null) window.clearTimeout(autoTimer);
    autoTimer = null;
    autoAction = null;
    autoRemaining = 0;
    autoDeadline = 0;
  }

  function scheduleAutoAdvance(milliseconds, action) {
    clearAutoAdvance();
    autoRemaining = milliseconds;
    autoAction = action;
    if (isPaused) return;
    autoDeadline = Date.now() + milliseconds;
    autoTimer = window.setTimeout(() => {
      const next = autoAction;
      autoTimer = null;
      autoAction = null;
      autoRemaining = 0;
      autoDeadline = 0;
      if (!isPaused && next) next();
    }, milliseconds);
  }

  function pauseAutoAdvance() {
    if (autoTimer !== null) {
      autoRemaining = Math.max(0, autoDeadline - Date.now());
      window.clearTimeout(autoTimer);
      autoTimer = null;
    }
  }

  function resumeAutoAdvance() {
    if (autoAction && autoTimer === null) {
      const action = autoAction;
      autoDeadline = Date.now() + autoRemaining;
      autoTimer = window.setTimeout(() => {
        autoTimer = null;
        autoAction = null;
        autoRemaining = 0;
        autoDeadline = 0;
        if (!isPaused) action();
      }, autoRemaining);
    }
  }

  function setMusicLevel(ducked = false) {
    const master = Number(volumeInput.value);
    if (music) music.volume = audioUnlocked && phase !== 'om' && phase !== 'complete' ? master * (ducked ? 0.025 : 0.18) : 0;
    if (omAnthem) omAnthem.volume = phase === 'om' ? master * 0.34 : 0;
    if (birthdaySong) birthdaySong.volume = phase === 'complete' ? master * 0.72 : 0;
  }

  function startMusic() {
    if (audioUnlocked) return;
    audioUnlocked = true;
    music = new Audio(track('musique.mp3'));
    music.loop = true;
    music.preload = 'auto';
    setMusicLevel(false);
    music.play().catch(() => showDevelopmentHint('Ajoutez assets/musique.mp3 pour entendre la musique d’ambiance.'));
  }

  function setVideoVolume() {
    if (currentVideo) currentVideo.volume = Number(volumeInput.value);
  }

  function setAudioFocus(isVideo) {
    setMusicLevel(isVideo);
  }

  function stopOmAnthem() {
    if (!omAnthem) return;
    omAnthem.pause();
    omAnthem.currentTime = 0;
    omAnthem = null;
  }

  function stopBirthdaySong() {
    if (!birthdaySong) return;
    birthdaySong.pause();
    birthdaySong.currentTime = 0;
    birthdaySong = null;
  }

  function startOmAnthem() {
    stopOmAnthem();
    const status = $('.om-audio-status', scene);
    omAnthem = new Audio(track('hymne-om.mp3'));
    omAnthem.loop = true;
    omAnthem.preload = 'auto';
    setMusicLevel(false);
    omAnthem.addEventListener('error', () => {
      if (status) {
        status.hidden = false;
        status.querySelector('span').textContent = 'Ajoutez le fichier audio assets/hymne-om.mp3 pour entendre l’hymne.';
      }
    }, { once: true });
    omAnthem.play().then(() => {
      if (status) status.hidden = true;
    }).catch(() => {
      if (status) {
        status.hidden = false;
        status.querySelector('span').textContent = 'La lecture de l’hymne n’a pas démarré. Vous pouvez réessayer.';
      }
    });
  }

  function startBirthdaySong() {
    stopBirthdaySong();
    birthdaySong = new Audio(track('joyeux-anniversaire.mp3'));
    birthdaySong.loop = false;
    birthdaySong.preload = 'auto';
    setMusicLevel(false);
    birthdaySong.play().catch(() => showDevelopmentHint('Ajoutez assets/joyeux-anniversaire.mp3 pour entendre le message final.'));
  }

  function decorate(personKey, surface = 'chapter') {
    const person = people[personKey];
    const layer = document.createElement('div');
    layer.className = `chapter-decoration chapter-decoration--${personKey} chapter-decoration--${surface}`;
    layer.setAttribute('aria-hidden', 'true');

    const edgePosition = (index) => surface === 'chapter'
      ? 5 + ((index * 17) % 90)
      : (index % 2 === 0 ? 3 + ((index * 7) % 13) : 84 + ((index * 5) % 12));
    const stagger = .42;
    const motionFor = (index, allowVertical = true) => {
      const lane = index % (allowVertical && surface === 'chapter' ? 4 : 2);
      if (lane === 1) return { left: '112%', top: `${edgePosition(index)}%`, name: 'object-cross-reverse' };
      if (lane === 2) return { left: `${6 + ((index * 29) % 88)}%`, top: '104%', name: 'object-rise' };
      if (lane === 3) return { left: `${6 + ((index * 23) % 88)}%`, top: '-14%', name: 'object-fall' };
      return { left: '-14%', top: `${edgePosition(index)}%`, name: 'object-cross' };
    };

    function addIcon(asset, index, className, size) {
      const img = document.createElement('img');
      img.className = className;
      img.src = track(asset);
      img.alt = '';
      img.draggable = false;
      const isPrecieuxVideo = personKey === 'precieux' && surface === 'video';
      const motion = isPrecieuxVideo
        ? { left: `${4 + ((index * 37) % 92)}%`, top: '108%', name: 'heart-bubble-rise' }
        : motionFor(index);
      img.style.left = motion.left;
      img.style.top = motion.top;
      const chapterSize = surface === 'chapter' ? 92 + ((index * 11) % 44) : size;
      img.style.setProperty('--size', `${chapterSize}px`);
      img.style.setProperty('--opacity', `${isPrecieuxVideo ? .58 + ((index % 5) * .04) : surface === 'chapter' ? .62 + ((index % 4) * .05) : .56 + ((index % 3) * .05)}`);
      img.style.setProperty('--duration', `${isPrecieuxVideo ? 16 + ((index * 7) % 8) : surface === 'chapter' ? 18 + ((index * 5) % 7) : 18 + ((index * 3) % 7)}s`);
      img.style.setProperty('--delay', isPrecieuxVideo ? `${-((index * 11) % 90) / 10}s` : `${-index * stagger}s`);
      img.style.setProperty('--flight', motion.name);
      if (isPrecieuxVideo) {
        img.style.setProperty('--bubble-drift-a', `${((index * 13) % 49) - 24}px`);
        img.style.setProperty('--bubble-drift-b', `${((index * 17) % 51) - 25}px`);
        img.style.setProperty('--bubble-drift-c', `${((index * 19) % 47) - 23}px`);
      }
      img.addEventListener('error', () => {
        img.hidden = true;
        showDevelopmentHint(`SVG absent : ${track(asset)}`);
      }, { once: true });
      layer.append(img);
    }

    const isPrecieuxVideo = personKey === 'precieux' && surface === 'video';
    const count = person.floatingCount;
    if (personKey === 'gabriella') {
      const butterflyCount = surface === 'chapter' ? count : count - 4;
      for (let i = 0; i < butterflyCount; i += 1) addIcon(person.asset, i, 'float-object float-object--butterfly', surface === 'chapter' ? 96 + ((i * 13) % 44) : 112 + ((i * 7) % 40));
      if (surface === 'video') {
        for (let i = 0; i < 4; i += 1) addIcon('coeur.svg', i + 20, 'float-object float-object--heart', 96 + i * 8);
      }
    } else if (personKey === 'precieux') {
      if (isPrecieuxVideo) {
        for (let i = 0; i < count; i += 1) addIcon('coeur-bulle.svg', i, 'float-object float-object--heart float-object--bubble', 112 + ((i * 19) % 48));
      } else {
        for (let i = 0; i < count; i += 1) addIcon(person.asset, i, 'float-object float-object--heart', surface === 'chapter' ? 76 + (i % 4) * 9 : 112 + (i % 3) * 12);
      }
    } else if (personKey === 'gama') {
      for (let i = 0; i < count; i += 1) addIcon(person.asset, i, `float-object float-object--${person.assetClass}`, surface === 'chapter' ? 112 + ((i * 17) % 49) : 112 + ((i * 11) % 39));
    } else {
      const mainIconCount = surface === 'chapter' ? count : count - 4;
      for (let i = 0; i < mainIconCount; i += 1) addIcon(person.asset, i, `float-object float-object--${person.assetClass}`, surface === 'chapter' ? 96 + ((i * 19) % 49) : 112 + ((i * 11) % 39));
      if (surface === 'video') {
        for (let i = 0; i < 4; i += 1) addIcon('coeur.svg', i + 20, 'float-object float-object--heart', 96 + i * 8);
      }
    }

    return layer;
  }

  function addAmbientDecoration(container, theme, assets, iconCount) {
    const layer = document.createElement('div');
    layer.className = `ambient-decoration ambient-decoration--${theme}`;
    layer.setAttribute('aria-hidden', 'true');
    const compactOm = theme === 'om' && window.matchMedia('(max-width: 700px)').matches;
    for (let i = 0; i < iconCount; i += 1) {
      const asset = assets[i % assets.length];
      const icon = document.createElement('img');
      icon.className = 'ambient-icon';
      icon.src = track(asset);
      icon.alt = '';
      icon.draggable = false;
      const omLane = i % 4;
      const omTop = `${4 + ((i * 29) % 92)}%`;
      const omLeft = `${4 + ((i * 31) % 92)}%`;
      const motion = theme === 'om'
        ? omLane === 0
          ? { left: '-12%', top: omTop, name: 'football-cross' }
          : omLane === 1
            ? { left: '112%', top: omTop, name: 'football-cross-reverse' }
            : omLane === 2
              ? { left: omLeft, top: '108%', name: 'football-rise' }
              : { left: omLeft, top: '-12%', name: 'football-fall' }
        : i % 2 === 0
          ? { left: '-12%', name: 'object-cross' }
          : { left: '112%', name: 'object-cross-reverse' };
      icon.style.left = motion.left;
      icon.style.top = motion.top || `${i % 2 === 0 ? 7 + ((i * 9) % 15) : 78 + ((i * 7) % 17)}%`;
      icon.style.setProperty('--size', `${theme === 'om' ? compactOm ? 28 + ((i * 7) % 16) : 34 + ((i * 23) % 52) : 34 + ((i * 11) % 28)}px`);
      icon.style.setProperty('--opacity', `${theme === 'om' ? compactOm ? .36 + ((i % 3) * .08) : .7 + ((i % 4) * .06) : .84 + ((i % 4) * .04)}`);
      icon.style.setProperty('--duration', `${theme === 'om' ? 15 + ((i * 7) % 12) : 24 + ((i * 3) % 7)}s`);
      icon.style.setProperty('--delay', `${-i * (theme === 'om' ? 1.1 : 3.8)}s`);
      icon.style.setProperty('--flight', motion.name);
      if (theme === 'om') icon.classList.add('ambient-icon--football');
      icon.addEventListener('error', () => {
        icon.hidden = true;
        showDevelopmentHint(`SVG absent : ${track(asset)}`);
      }, { once: true });
      layer.append(icon);
    }
    container.append(layer);
  }

  function chapterMarkup(person, number) {
    const portraitClass = person.portraitOrientation === 'portrait' ? ' chapter-still--portrait' : '';
    const featureClass = person.portraitOrientation === 'portrait' ? ' chapter-feature--portrait' : '';
    const portrait = person.portrait
      ? `<figure class="chapter-still${portraitClass}">
          <img class="chapter-photo" src="${track(person.portrait)}" alt="Souvenir de ${person.name} et de son papa" decoding="async">
          <figcaption>UN SOUVENIR · ${person.name.toUpperCase()}</figcaption>
        </figure>`
      : `<div class="chapter-still chapter-still--letter" aria-hidden="true"><span>À</span><span>deux</span></div>`;
    return `<article class="chapter-feature${featureClass}">
      ${portrait}
      <div class="chapter-copy">
        <p class="chapter-eyebrow">Un chapitre de votre histoire <span>${number}</span></p>
        <h1 class="chapter-title">${person.name}</h1>
        <span class="chapter-trace" aria-hidden="true"></span>
        <p class="chapter-message">${person.message}</p>
        ${person.video ? '<p class="chapter-watch">SA VOIX, JUSTE APRÈS</p>' : ''}
      </div>
    </article>`;
  }

  function renderChapter(personKey, number) {
    const person = people[personKey];
    scene.innerHTML = `<div class="scene-content">${chapterMarkup(person, number)}</div>`;
    if (personKey !== 'maman') scene.append(decorate(personKey, 'chapter'));
    const photo = $('.chapter-photo', scene);
    if (photo) {
      photo.addEventListener('error', () => {
        photo.closest('.chapter-still').classList.add('chapter-still--missing');
        photo.hidden = true;
        showDevelopmentHint(`Photo absente : ${track(person.portrait)}`);
      }, { once: true });
    }
    setTheme(person.theme);
    phase = 'chapter';
    announce(person.video
      ? `À toi, ${person.name}. Un souvenir et son message vidéo.`
      : `À toi, ${person.name}. Un message d’amour pour Guy.`);
    scheduleAutoAdvance(personKey === 'precieux' ? PRECIEUSE_CHAPTER_CARD_MS : CHAPTER_CARD_MS, nextStep);
  }

  function renderLetter(step) {
    const article = document.createElement('article');
    article.className = 'letter-scene scene-content';
    article.dataset.frame = String(stepIndex + 1).padStart(2, '0');
    const kicker = document.createElement('p');
    kicker.className = 'letter-kicker';
    kicker.textContent = step.kicker;
    const title = document.createElement('h1');
    title.className = 'letter-title';
    title.textContent = step.title;
    const body = document.createElement('div');
    body.className = 'letter-body';
    step.paragraphs.forEach((text, index) => {
      const paragraph = document.createElement('p');
      paragraph.className = `letter-paragraph letter-paragraph--${index + 1}`;
      paragraph.textContent = text;
      body.append(paragraph);
    });
    const signature = document.createElement('p');
    signature.className = 'letter-signature';
    signature.textContent = 'Avec tout notre amour';
    article.append(kicker, title, body, signature);
    scene.replaceChildren(article);
    setTheme(step.theme);
    phase = 'letter';
    announce(`${step.title}. ${step.paragraphs.join(' ')}`);
    scheduleAutoAdvance(step.duration, nextStep);
  }

  function renderVideo(personKey) {
    const person = people[personKey];
    const dedication = personKey === 'maman'
      ? 'Un message de Kulutu, pour son fils.'
      : personKey === 'precieux'
        ? 'Un message de Précieuse, pour son mari.'
        : `Un message de ${person.name}, pour Papa.`;
    const chapterNumber = ['gabriella', 'brayan', 'gadiel', 'gama'].indexOf(personKey);
    const chapterLabel = chapterNumber < 0 ? 'UNE SURPRISE POUR PAPA' : `TÉMOIGNAGE  ${String(chapterNumber + 1).padStart(2, '0')} / 04`;
    scene.innerHTML = `<div class="video-layout scene-content">
      <div class="video-heading-group">
        <p class="video-prelude">${chapterLabel}</p>
        <h2 class="video-heading">${person.name}</h2>
      </div>
      <div class="video-frame">
        <video class="personal-video" playsinline preload="metadata" aria-label="Vidéo de ${person.name}"></video>
      </div>
      <div class="media-feedback" hidden></div>
      <p class="video-dedication">${dedication}</p>
    </div>`;
    if (personKey !== 'maman') scene.append(decorate(personKey, 'video'));
    setTheme(person.theme);
    film.classList.add('film--video');
    if (personKey === 'precieux') film.classList.add('film--precieux-video');
    phase = 'video';
    videoAdvanced = false;
    currentVideo = $('.personal-video', scene);
    currentVideoSource = track(person.video);
    currentVideo.src = currentVideoSource;
    currentVideo.volume = Number(volumeInput.value);
    const fitVideoFrame = () => {
      if (!currentVideo || !currentVideo.videoWidth || !currentVideo.videoHeight) return;
      const frame = $('.video-frame', scene);
      if (!frame) return;
      const ratio = currentVideo.videoWidth / currentVideo.videoHeight;
      const layout = $('.video-layout', scene);
      const heading = $('.video-heading-group', scene);
      const dedicationText = $('.video-dedication', scene);
      const feedback = $('.media-feedback', scene);
      const sceneStyle = window.getComputedStyle(scene);
      const layoutStyle = window.getComputedStyle(layout);
      const availableHeight = window.innerHeight
        - parseFloat(sceneStyle.paddingTop)
        - parseFloat(sceneStyle.paddingBottom)
        - heading.getBoundingClientRect().height
        - dedicationText.getBoundingClientRect().height
        - (feedback.hidden ? 0 : feedback.getBoundingClientRect().height)
        - parseFloat(layoutStyle.rowGap) * (feedback.hidden ? 2 : 3);
      const maxHeight = Math.max(120, Math.min(availableHeight, 660));
      const maxWidth = Math.min(layout.clientWidth, 960);
      frame.classList.remove('video-frame--unavailable');
      frame.style.width = `${Math.floor(Math.min(maxWidth, maxHeight * ratio))}px`;
      frame.style.aspectRatio = `${currentVideo.videoWidth} / ${currentVideo.videoHeight}`;
    };
    resizeVideoFrame = fitVideoFrame;
    window.addEventListener('resize', resizeVideoFrame);
    currentVideo.addEventListener('loadedmetadata', fitVideoFrame, { once: true });
    if (currentVideo.readyState >= HTMLMediaElement.HAVE_METADATA) fitVideoFrame();
    currentVideo.addEventListener('ended', onVideoEnded, { once: true });
    currentVideo.addEventListener('error', onVideoError);
    currentVideo.addEventListener('playing', () => {
      setAudioFocus(true);
      announce(`Lecture du message vidéo de ${person.name}.`);
      const feedback = $('.media-feedback', scene);
      if (feedback) feedback.hidden = true;
      if (resizeVideoFrame) resizeVideoFrame();
    });
    currentVideo.addEventListener('pause', () => {
      if (currentVideo && !currentVideo.ended && !isPaused) setAudioFocus(false);
    });
    setAudioFocus(true);
    currentVideo.play().then(() => {
      if (isPaused && currentVideo) currentVideo.pause();
    }).catch(() => {
      if (currentVideo && currentVideo.error) return;
      setAudioFocus(false);
      showVideoFeedback('play', person);
    });
  }

  function showVideoFeedback(kind, person) {
    const feedback = $('.media-feedback', scene);
    if (!feedback) return;
    feedback.hidden = false;
    feedback.className = `media-feedback ${kind === 'play' ? 'media-feedback--play' : ''}`;
    if (kind === 'play') {
      currentVideo.controls = true;
      feedback.innerHTML = `<p>La lecture ne s’est pas lancée automatiquement.</p><button class="button" type="button" data-action="play-video">Lire la vidéo</button>`;
      $('[data-action="play-video"]', feedback).addEventListener('click', () => {
        if (!currentVideo) return;
        currentVideo.play().catch(() => showVideoFeedback('error', person));
      }, { once: true });
    } else {
      if (currentVideo) currentVideo.controls = false;
      const frame = $('.video-frame', scene);
      if (frame) {
        frame.classList.add('video-frame--unavailable');
        frame.style.removeProperty('width');
        frame.style.removeProperty('aspect-ratio');
      }
      const mediaError = window.MediaError;
      const isMissing = !currentVideo || (mediaError && (currentVideo.error?.code === mediaError.MEDIA_ERR_SRC_NOT_SUPPORTED || currentVideo.error?.code === mediaError.MEDIA_ERR_NETWORK));
      const detail = isMissing ? `Vérifiez le fichier ${currentVideoSource}.` : 'Vous pouvez réessayer la lecture ou continuer le parcours.';
      feedback.innerHTML = `<p>Cette vidéo n’est pas disponible pour le moment.</p><small>${detail}</small><button class="button" type="button" data-action="retry-video">Réessayer</button><button class="button" type="button" data-action="continue-video">Continuer</button>`;
      $('[data-action="retry-video"]', feedback).addEventListener('click', () => {
        if (!currentVideo) return;
        currentVideo.controls = true;
        currentVideo.load();
        currentVideo.play().catch(() => showVideoFeedback('error', person));
      }, { once: true });
      $('[data-action="continue-video"]', feedback).addEventListener('click', advanceAfterVideo, { once: true });
      if (isDevelopment) showDevelopmentHint(`Vidéo indisponible : ${currentVideoSource}`);
    }
    if (kind === 'play' && resizeVideoFrame) resizeVideoFrame();
  }

  function onVideoEnded() {
    setAudioFocus(false);
    advanceAfterVideo();
  }

  function onVideoError() {
    setAudioFocus(false);
    const current = flow[stepIndex];
    if (current && current.type === 'video') showVideoFeedback('error', people[current.person]);
  }

  function advanceAfterVideo() {
    if (videoAdvanced || phase !== 'video') return;
    videoAdvanced = true;
    nextStep();
  }

  function $$(selector, root = document) { return [...root.querySelectorAll(selector)]; }

  function renderTribute() {
    scene.innerHTML = `<article class="tribute-scene scene-content">
      <p class="tribute-kicker">Avant les souvenirs de chacun</p>
      <h1 class="tribute-title">Papa, merci.</h1>
      <p class="tribute-message">Papa, merci d’être notre père, de nous aimer et nous chérir malgré nos caprices. La vie n’a pas toujours été facile, mais tu as pris soin de nous et cherché à nous offrir la meilleure vie possible. Même dans les épreuves, tu nous as montré ton amour. À cinquante ans — un demi-siècle — tu restes notre papa cool et frais. Nous t’aimons, nous te chérissons. Tu seras toujours le papa le plus cool du monde.</p>
      <p class="tribute-signoff">Tes enfants et Précieuse</p>
      <span class="tribute-watermark" aria-hidden="true">50</span>
    </article>`;
    $('.tribute-scene', scene).dataset.frame = '00';
    setTheme('tribute');
    phase = 'tribute';
    announce('Papa, merci. Merci d’être notre père et de nous avoir aimés et soutenus. Nous t’aimons et tu resteras le papa le plus cool du monde.');
    scheduleAutoAdvance(TRIBUTE_MESSAGE_MS, nextStep);
  }

  function renderOm() {
    scene.innerHTML = `<section class="final-om scene-content">
      <svg class="om-arena" viewBox="0 0 1400 800" aria-hidden="true">
        <g class="om-roof">
          <path d="M28 492C160 220 372 82 700 82s540 138 672 410"/>
          <path d="M72 518C205 280 390 150 700 150s495 130 628 368"/>
          <path d="M112 544C248 338 426 222 700 222s452 116 588 322"/>
        </g>
        <g class="om-seat-lines">
          <path d="M82 504C244 448 452 420 700 420s456 28 618 84"/>
          <path d="M104 540C272 496 468 474 700 474s428 22 596 66"/>
          <path d="M128 574C300 544 492 528 700 528s400 16 572 46"/>
          <path d="M154 608C326 590 510 580 700 580s374 10 546 28"/>
          <path d="M188 640H1212"/>
        </g>
        <g class="om-floodlights">
          <path d="M186 410V260h120v150M1094 410V260H974v150"/>
          <path d="M202 248h88M216 232h60M234 216h24M988 248h88M1002 232h60M1020 216h24"/>
          <circle class="om-light-core" cx="218" cy="248" r="4"/>
          <circle class="om-light-core" cx="254" cy="248" r="4"/>
          <circle class="om-light-core" cx="990" cy="248" r="4"/>
          <circle class="om-light-core" cx="1026" cy="248" r="4"/>
        </g>
      </svg>
      <svg class="om-pitch" viewBox="0 0 900 600" aria-hidden="true">
        <rect x="28" y="28" width="844" height="544"></rect>
        <line x1="450" y1="28" x2="450" y2="572"></line>
        <circle cx="450" cy="300" r="82"></circle>
        <circle cx="450" cy="300" r="4" fill="rgba(218,241,255,.3)"></circle>
        <path d="M28 178h112v244H28M872 178H760v244h112M28 230h48v140H28M872 230h-48v140h48"></path>
        <path d="M140 230a112 112 0 0 1 0 140M760 230a112 112 0 0 0 0 140"></path>
      </svg>
      <div class="om-copy">
        <img class="om-logo" src="${track('drapeau.webp')}" alt="Drapeau de l’Olympique de Marseille">
        <p class="om-kicker">Olympique de Marseille</p>
        <h1 class="om-slogan">À JAMAIS LES PREMIERS</h1>
        <p class="om-claim">Premier club français à remporter la Ligue des champions, en 1993.</p>
        <p class="om-life">Les émotions du stade, le plaisir des belles voitures, et surtout l’amour de ta famille : tout ce qui fait battre ton cœur.</p>
        <p class="om-ribbon">Football · Famille · Passion</p>
        <p class="om-motto">DROIT AU BUT</p>
      </div>
      <aside class="om-legacy" aria-label="Les cinquante ans de Guy et l’histoire de Marseille">
        <p class="om-legacy-kicker">LE BOSS · 50 ANS</p>
        <p class="om-legacy-number">50</p>
        <p class="om-legacy-caption">CINQUANTE ANS DE VIE, UNE FAMILLE EN TRIBUNE</p>
        <div class="om-legacy-record">
          <strong>1993</strong>
          <span>Le sacre européen de Marseille</span>
        </div>
        <p class="om-legacy-signoff">Son plus beau public : sa famille.</p>
        <figure class="om-family-photo">
          <img src="${track('famille.webp')}" alt="La famille de Guy réunie" loading="lazy" decoding="async">
          <figcaption>TOUS ENSEMBLE</figcaption>
        </figure>
      </aside>
      <div class="om-chant" aria-hidden="true">
        <div class="om-chant-track">
          <span>ALLEZ L’OM · DROIT AU BUT · POUR TOI PAPA · BLEU ET BLANC ·</span>
          <span>ALLEZ L’OM · DROIT AU BUT · POUR TOI PAPA · BLEU ET BLANC ·</span>
        </div>
      </div>
      <p class="om-audio-status" aria-live="polite" hidden>
        <span>Ajoutez le fichier audio assets/hymne-om.mp3 pour entendre l’hymne.</span>
        <button class="button" type="button" data-action="retry-anthem">Réessayer</button>
      </p>
    </section>`;
    addAmbientDecoration(scene, 'om', ['foot.svg'], 8);
    const logo = $('.om-logo', scene);
    logo.addEventListener('error', () => {
      logo.hidden = true;
      showDevelopmentHint(`Drapeau absent : ${track('drapeau.webp')}`);
    }, { once: true });
    const familyPhoto = $('.om-family-photo img', scene);
    familyPhoto.addEventListener('error', () => {
      familyPhoto.closest('.om-family-photo').hidden = true;
      showDevelopmentHint(`Photo de famille absente : ${track('famille.webp')}`);
    }, { once: true });
    $('[data-action="retry-anthem"]', scene).addEventListener('click', startOmAnthem);
    setTheme('om');
    phase = 'om';
    announce('Hommage à l’Olympique de Marseille.');
    if (music) music.pause();
    startOmAnthem();
    scheduleAutoAdvance(OM_SHOWCASE_MS, nextStep);
  }

  function renderFamily() {
    scene.innerHTML = `<section class="family-scene family-scene--finale scene-content">
      <p class="family-eyebrow">Le dernier message · pour toi, Papa</p>
      <figure class="family-frame">
        <img src="${track('guy.webp')}" alt="Portrait de Guy Shulungu" decoding="async">
        <figcaption class="family-photo-caption">GUY · LE BOSS</figcaption>
        <div class="photo-missing family-photo-missing" role="status" hidden></div>
      </figure>
      <div class="family-copy-block">
        <p class="family-kicker">Cinquante ans · toute une vie d’amour</p>
        <h1 class="family-title">Joyeux 50 ans,<br><span>notre papa.</span></h1>
        <p class="family-final-quote">Bref, papa, nous ne le dirons jamais assez, mais vous êtes le meilleur papa du monde.</p>
        <p class="family-copy family-copy--promise">Nous vous aimons de tout notre cœur et nous espérons que vous ne douterez jamais de l’immense place que vous occupez dans nos vies.</p>
        <p class="family-copy family-copy--birthday">Joyeux anniversaire, Papa !<br>On vous aime Baba! ❤️</p>
        <p class="family-signoff">Tes enfants et Précieuse</p>
      </div>
      <footer class="family-footer">
        <p class="postscript"><span>Achète-moi une</span><strong>PS5 et GTA 6</strong><span>quand tu auras le temps. ps(BRAYAN)</span></p>
        <button class="button end-button" type="button" data-action="replay">Revoir la surprise</button>
      </footer>
    </section>`;
    const image = $('img', scene);
    const missing = $('.family-photo-missing', scene);
    image.addEventListener('error', () => {
      image.hidden = true;
      missing.hidden = false;
      missing.textContent = 'Le portrait de Guy apparaîtra ici.';
      showDevelopmentHint(`Portrait de Guy absent : ${track('guy.webp')}`);
    }, { once: true });
    setTheme('family');
    scene.classList.add('scene--family');
    phase = 'complete';
    $('[data-action="replay"]', scene).addEventListener('click', restartExperience);
    announce('Bref, papa, nous ne le dirons jamais assez, mais vous êtes le meilleur papa du monde. Nous vous aimons de tout notre cœur et nous espérons que vous ne douterez jamais de l’immense place que vous occupez dans nos vies. Joyeux anniversaire, Papa ! On vous aime Baba ! Achète-moi une PS5 et GTA 6 quand tu auras le temps.');
    setAudioFocus(false);
    if (music) music.pause();
    startBirthdaySong();
  }

  function cleanupCurrentScene() {
    clearAutoAdvance();
    stopOmAnthem();
    stopBirthdaySong();
    if (resizeVideoFrame) {
      window.removeEventListener('resize', resizeVideoFrame);
      resizeVideoFrame = null;
    }
    if (currentVideo) {
      currentVideo.removeEventListener('ended', onVideoEnded);
      currentVideo.removeEventListener('error', onVideoError);
      currentVideo.pause();
      currentVideo.removeAttribute('src');
      currentVideo.load();
      currentVideo = null;
      currentVideoSource = '';
    }
  }

  function renderStep(index) {
    stepIndex = index;
    const step = flow[index];
    if (!step) return;
    nextButton.hidden = index >= flow.length - 1;
    updateFilmProgress(index);
    scene.replaceChildren();
    scene.hidden = false;
    scene.classList.toggle('scene--tribute', step.type === 'tribute');
    scene.classList.toggle('scene--letter', step.type === 'letter');
    scene.classList.toggle('scene--chapter', step.type === 'chapter');
    scene.classList.toggle('scene--video', step.type === 'video');
    scene.classList.toggle('scene--family', step.type === 'family');
    scene.classList.toggle('scene--om', step.type === 'om');
    switch (step.type) {
      case 'tribute': renderTribute(); break;
      case 'letter': renderLetter(step); break;
      case 'chapter': renderChapter(step.person, step.number); break;
      case 'video': renderVideo(step.person); break;
      case 'om': renderOm(); break;
      case 'family': renderFamily(); break;
      default: break;
    }
  }

  function nextStep() {
    if (transitionLocked) return;
    transitionLocked = true;
    clearAutoAdvance();
    scene.classList.add('is-leaving');
    wash.classList.add('is-on');
    window.setTimeout(() => {
      cleanupCurrentScene();
      renderStep(stepIndex + 1);
      scene.classList.remove('is-leaving');
      requestAnimationFrame(() => wash.classList.remove('is-on'));
      transitionLocked = false;
    }, reducedMotion.matches ? 30 : 420);
  }

  function beginExperience() {
    if (hasStarted) return;
    hasStarted = true;
    startButton.disabled = true;
    startMusic();
    controls.hidden = false;
    progress.hidden = false;
    $('.intro-scene', stage).hidden = true;
    renderStep(0);
  }

  function setPaused(paused) {
    isPaused = paused;
    controls.classList.toggle('is-paused', paused);
    pauseButton.setAttribute('aria-label', paused ? 'Reprendre la lecture' : 'Mettre en pause');
    pauseButton.title = paused ? 'Reprendre la lecture' : 'Mettre en pause';
    if (paused) {
      pauseAutoAdvance();
      if (currentVideo) currentVideo.pause();
      if (music) music.pause();
      if (omAnthem) omAnthem.pause();
      if (birthdaySong) birthdaySong.pause();
    } else {
      resumeAutoAdvance();
      if (currentVideo && !currentVideo.ended) currentVideo.play().then(() => setAudioFocus(true)).catch(() => {});
      if (music && audioUnlocked && phase !== 'om' && phase !== 'complete') music.play().catch(() => {});
      if (omAnthem && phase === 'om') omAnthem.play().catch(() => {
        const status = $('.om-audio-status', scene);
        if (status) status.hidden = false;
      });
      if (birthdaySong && phase === 'complete') birthdaySong.play().catch(() => showDevelopmentHint('Ajoutez assets/joyeux-anniversaire.mp3 pour entendre le message final.'));
    }
  }

  function restartExperience() {
    clearAutoAdvance();
    stopOmAnthem();
    stopBirthdaySong();
    if (resizeVideoFrame) {
      window.removeEventListener('resize', resizeVideoFrame);
      resizeVideoFrame = null;
    }
    if (currentVideo) {
      currentVideo.pause();
      currentVideo.removeAttribute('src');
      currentVideo.load();
      currentVideo = null;
    }
    stepIndex = -1;
    phase = 'introduction';
    transitionLocked = false;
    videoAdvanced = false;
    isPaused = false;
    controls.classList.remove('is-paused');
    controls.hidden = true;
    nextButton.hidden = true;
    progress.hidden = true;
    progressFill.style.transform = 'scaleX(0)';
    scene.replaceChildren();
    scene.hidden = true;
    $('.intro-scene', stage).hidden = false;
    setTheme('gama');
    if (music) music.pause();
    audioUnlocked = false;
    music = null;
    hasStarted = false;
    startButton.disabled = false;
    announce('');
    devNotice.hidden = true;
  }

  startButton.addEventListener('click', beginExperience);
  pauseButton.addEventListener('click', () => setPaused(!isPaused));
  nextButton.addEventListener('click', nextStep);
  volumeInput.addEventListener('input', () => {
    setVideoVolume();
    setMusicLevel(phase === 'video' && currentVideo && !currentVideo.paused);
  });

  const introPortrait = $('.intro-portrait img');
  const introPortraitFallback = $('.intro-portrait-fallback');
  function showPortraitFallback() {
    introPortrait.hidden = true;
    introPortraitFallback.hidden = false;
  }
  introPortrait.addEventListener('error', showPortraitFallback, { once: true });
  if (introPortrait.complete && introPortrait.naturalWidth === 0) showPortraitFallback();

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && !isPaused) setPaused(true);
  });
})();
