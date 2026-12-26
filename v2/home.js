// Home page: greeting, sun game, photo viewer, map.
(function () {
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ── GREETING ── "Welcome" in 49 languages, Swahili first
  var words = [
    ['Karibu','sw'], ['Bienvenue','fr'], ['Bienvenido','es'], ['Bem-vindo','pt'], ['欢迎','zh'],
    ['स्वागत है','hi'], ['مرحباً','ar'], ['স্বাগতম','bn'], ['Добро пожаловать','ru'], ['خوش آمدید','ur'], ['Selamat datang','id'],
    ['Willkommen','de'], ['ようこそ','ja'], ['स्वागत आहे','mr'], ['స్వాగతం','te'], ['Hoş geldiniz','tr'], ['வரவேற்கிறோம்','ta'],
    ['歡迎','yue'], ['Chào mừng','vi'], ['환영합니다','ko'], ['Benvenuto','it'], ['ยินดีต้อนรับ','th'], ['આપનું સ્વાગત છે','gu'],
    ['Sugeng rawuh','jv'], ['Witamy','pl'], ['Ласкаво просимо','uk'], ['ਜੀ ਆਇਆਂ ਨੂੰ','pa'], ['ಸ್ವಾಗತ','kn'], ['സ്വാഗതം','ml'],
    ['Barka da zuwa','ha'], ['ကြိုဆိုပါတယ်','my'], ['Welkom','nl'], ['Bine ați venit','ro'], ['Καλώς ήρθατε','el'], ['Vítejte','cs'],
    ['Välkommen','sv'], ['Üdvözöljük','hu'], ['ברוכים הבאים','he'], ['እንኳን ደህና መጡ','am'], ['Siyakwamukela','zu'], ['Ẹ káàbọ̀','yo'],
    ['Nnọọ','ig'], ['Maligayang pagdating','fil'], ['स्वागत छ','ne'], ['සාදරයෙන් පිළිගනිමු','si'], ['ស្វាគមន៍','km'], ['Murakaza neza','rw'],
    ['Soo dhawoow','so'], ['Xush kelibsiz','uz']
  ];
  var greet = document.getElementById('greet'), gi = 0, names = new Intl.DisplayNames(['en'], { type: 'language' });
  function next() {
    greet.classList.add('swap');
    setTimeout(function () {
      gi = (gi + 1) % words.length;
      var w = words[gi], b = greet.firstElementChild;
      b.textContent = w[0]; b.lang = w[1]; b.dir = 'auto';
      greet.lastElementChild.textContent = 'welcome in ' + names.of(w[1]);
      greet.classList.remove('swap');
    }, 380);
  }
  if (!calm) setInterval(next, 3000);

  // ── SUN GAME ── the sun in the photo is the Kabani ball; catch it with the paddle
  (function() {
    const hero = document.getElementById('hero');
    const ball = document.getElementById('hero-ball');
    if (!hero || !ball) return;
    const $ = function(id) { return document.getElementById(id); };
    const paddle = $('game-paddle'), hud = $('game-hud'), over = $('game-over'), hint = $('hero-ball-hint'), stage = hero.querySelector('.stage');
    const ballSize = function() { return window.innerWidth <= 768 ? 46 : 62; };
    let SIZE = ballSize();
    const PH = 14, PB0 = 32, BOOST_EVERY = 5, BOOST = 1.15;
    let state = 'idle', raf = 0, last = 0, visible = true;
    let balls = [], speed, elapsed, nextBoost, level, catches, paddleX, PW = 130, W, H;
    let best = 0;
    try { best = +localStorage.getItem('kabani_ball_best') || 0; } catch (e) {}

    new IntersectionObserver(function(e) { visible = e[0].isIntersecting; last = performance.now(); }).observe(hero);

    function placeIdle(from) { // exactly where the sun stands in the photograph
      const sw = stage.offsetWidth, sh = stage.offsetHeight;
      SIZE = sw * 0.0645;
      const x = stage.offsetLeft + sw * 0.4956, y = stage.offsetTop + sh * 0.6544;
      ball.style.width = ball.style.height = SIZE + 'px';
      ball.style.transform = 'translate(' + (x - SIZE / 2) + 'px,' + (y - SIZE / 2 + (from || 0)) + 'px)';
      hint.style.left = (x - SIZE * 0.72) + 'px'; hint.style.top = y + 'px';
    }
    // sunrise on load: it starts below the horizon
    placeIdle(calm ? 0 : stage.offsetHeight * 0.16);
    ball.getBoundingClientRect(); ball.classList.add('idle'); placeIdle();
    window.addEventListener('resize', function() { if (state === 'idle') placeIdle(); });

    function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
    function setVel(b, angle) { const sp = speed * b.mult; b.vx = sp * Math.sin(angle); b.vy = sp * Math.cos(angle); }
    function rescale(b) { const m = Math.hypot(b.vx, b.vy) || 1, sp = speed * b.mult; b.vx = b.vx / m * sp; b.vy = b.vy / m * sp; }
    function newBall(el, mult, x, y) { const b = { el: el, mult: mult, x: x, y: y, vx: 0, vy: 0, rot: 0 }; setVel(b, (Math.random() * 50 - 25) * Math.PI / 180); return b; }

    function spawnExtra(mult) {
      const el = ball.cloneNode(false);
      el.removeAttribute('id'); el.setAttribute('aria-hidden', 'true');
      el.style.width = el.style.height = SIZE + 'px';
      hero.appendChild(el);
      balls.push(newBall(el, mult, W * (0.2 + Math.random() * 0.6) - SIZE / 2, 0));
    }
    function clearExtras() { balls.forEach(function(b) { if (b.el !== ball) b.el.remove(); }); balls = []; }
    function setPaddleWidth() { PW = level >= 15 ? 190 : level >= 5 ? 170 : 130; paddle.style.width = PW + 'px'; }

    function start() {
      cancelAnimationFrame(raf); clearExtras();
      SIZE = ballSize(); ball.classList.remove('idle'); hero.scrollIntoView();
      W = hero.clientWidth; H = Math.min(hero.clientHeight, window.innerHeight);
      state = 'playing'; hero.classList.add('playing');
      hint.hidden = true; over.hidden = true; hud.hidden = false; paddle.hidden = false;
      ball.style.width = ball.style.height = SIZE + 'px';
      speed = 5.5; level = 1; catches = 0; elapsed = 0; nextBoost = BOOST_EVERY;
      balls = [newBall(ball, 1, W / 2 - SIZE / 2, H * 0.3)];
      setPaddleWidth(); paddleX = W / 2;
      $('hud-best').textContent = best; $('hud-level').textContent = 1; $('hud-balls').textContent = 1;
      $('hud-score').textContent = 0; $('hud-sec').textContent = BOOST_EVERY;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    }

    function stopToIdle() {
      cancelAnimationFrame(raf); clearExtras();
      state = 'idle'; hero.classList.remove('playing'); ball.classList.add('idle');
      hud.hidden = true; paddle.hidden = true; over.hidden = true; hint.hidden = false;
      placeIdle();
    }

    function gameOver() {
      state = 'over'; cancelAnimationFrame(raf);
      if (catches > best) { best = catches; try { localStorage.setItem('kabani_ball_best', best); } catch (e) {} }
      $('over-score').textContent = catches; $('over-level').textContent = level; $('over-best').textContent = best;
      $('hud-best').textContent = best;
      over.hidden = false; $('game-again').focus();
    }

    function levelUp() {
      nextBoost += BOOST_EVERY; level++; speed *= BOOST;
      balls.forEach(rescale);
      if (level === 5) spawnExtra(0.8);
      if (level === 15) spawnExtra(1.3);
      setPaddleWidth();
      $('hud-level').textContent = level; $('hud-balls').textContent = balls.length;
      const c = $('hud-sec'); c.classList.add('flash'); setTimeout(function() { c.classList.remove('flash'); }, 350);
    }

    function tick(now) {
      if (state !== 'playing') return;
      const dt = Math.min((now - last) / 16.67, 3); last = now;
      if (visible) {
        W = hero.clientWidth; H = Math.min(hero.clientHeight, window.innerHeight);
        elapsed += dt * 16.67 / 1000;
        if (elapsed >= nextBoost) levelUp();
        $('hud-sec').textContent = Math.max(1, Math.ceil(nextBoost - elapsed));
        paddleX = clamp(paddleX, PW / 2, W - PW / 2);
        const pTop = H - PB0 - PH;
        for (let i = 0; i < balls.length; i++) {
          const b = balls[i], sp = speed * b.mult;
          b.x += b.vx * dt; b.y += b.vy * dt;
          if (b.x < 0) { b.x = 0; b.vx = Math.abs(b.vx); }
          if (b.x > W - SIZE) { b.x = W - SIZE; b.vx = -Math.abs(b.vx); }
          if (b.y < 0) { b.y = 0; b.vy = Math.abs(b.vy); }
          const cx = b.x + SIZE / 2;
          if (b.vy > 0 && b.y + SIZE >= pTop && b.y < pTop + PH && cx >= paddleX - PW / 2 - SIZE / 3 && cx <= paddleX + PW / 2 + SIZE / 3) {
            b.y = pTop - SIZE;
            const off = clamp((cx - paddleX) / (PW / 2), -1, 1);
            let a = off * 60 * Math.PI / 180 + (Math.random() - 0.5) * 0.4;
            if (Math.abs(a) < 0.22) a = (Math.random() < 0.5 ? -1 : 1) * (0.22 + Math.random() * 0.2);
            b.vx = sp * Math.sin(a); b.vy = -sp * Math.cos(a);
            catches++; $('hud-score').textContent = catches;
          } else if (b.y > H) { gameOver(); return; }
          b.rot += b.vx * 3 * dt;
          b.el.style.transform = 'translate(' + b.x + 'px,' + b.y + 'px) rotate(' + b.rot + 'deg)';
        }
        paddle.style.transform = 'translate(' + (paddleX - PW / 2) + 'px,' + pTop + 'px)';
      }
      raf = requestAnimationFrame(tick);
    }

    ball.addEventListener('click', function() { if (state === 'idle') start(); });
    $('game-again').addEventListener('click', start);
    $('game-close').addEventListener('click', stopToIdle);

    hero.addEventListener('mousemove', function(e) {
      if (state !== 'playing') return;
      paddleX = e.clientX - hero.getBoundingClientRect().left;
    });
    hero.addEventListener('touchmove', function(e) {
      if (state !== 'playing') return;
      e.preventDefault();
      paddleX = e.touches[0].clientX - hero.getBoundingClientRect().left;
    }, { passive: false });
    document.addEventListener('keydown', function(e) {
      if (state === 'over' && e.key === 'Escape') { stopToIdle(); return; }
      if (state !== 'playing') return;
      if (e.key === 'ArrowLeft' || e.key === 'a') { paddleX -= 45; e.preventDefault(); }
      else if (e.key === 'ArrowRight' || e.key === 'd') { paddleX += 45; e.preventDefault(); }
      else if (e.key === 'Escape') stopToIdle();
    });
  })();

  // ── PHOTO VIEWER ──
  var GALLERIES = {
    wildlife: {
      label: 'Wildlife Safaris',
      photos: [
        { src: 'images/wildlife/gallery-wildlife-zebras.jpg',         caption: 'Zebra herd on the move, Serengeti, Tanzania' },
        { src: 'images/wildlife/gallery-wildlife-elephants.jpg',      caption: 'A herd crossing the Serengeti plains, Tanzania' },
        { src: 'images/wildlife/gallery-wildlife-giraffes.jpg',       caption: 'Masai giraffes grazing at golden hour, Kenya' },
        { src: 'images/wildlife/gallery-wildlife-gorilla-female.jpg', caption: 'Female mountain gorilla in the forest undergrowth, Uganda' },
        { src: 'images/wildlife/gallery-wildlife-lioness.jpg',        caption: 'Two lionesses resting on a kopje, Tanzania' },
        { src: 'images/wildlife/gallery-wildlife-lion-roar.jpg',      caption: 'Male lion at midday, Serengeti' },
        { src: 'images/wildlife/gallery-wildlife-lion-stare.jpg',     caption: 'Close encounter: a lion looks skyward, East Africa' },
        { src: 'images/photography/gallery-photo-calm-storm.jpg',        caption: 'Calm before the storm: Serengeti at dusk' },
        { src: 'images/photography/gallery-photo-serengeti-sunrise.jpg', caption: 'First light over the Serengeti plains, Tanzania' },
        { src: 'images/photography/gallery-photo-close.jpg',             caption: 'Close yet so far: a wildlife moment, East Africa' },
        { src: 'images/photography/gallery-photo-quiet-proximity.jpg',   caption: 'Quiet proximity: two rhinos head to head' },
        { src: 'images/photography/gallery-photo-sleeping-mother.jpg',   caption: 'A sleeping mother: a leopard on her branch' },
        { src: 'images/photography/gallery-photo-wandering-eyes.jpg',    caption: 'Wandering eyes: an encounter in the wild, East Africa' },
      ]
    },
    agro: {
      label: 'Agro-Tourism Safaris',
      photos: [
        { src: 'images/agro/gallery-agro-coffee-farm.jpg',   caption: 'Kenyan coffee farm: smallholder cooperative, Kenya' },
        { src: 'images/agro/gallery-agro-tea-kenya.jpg',      caption: 'Tea estate in the highlands, Kenya' },
        { src: 'images/agro/gallery-agro-tea-tanzania.jpg',   caption: 'Tea plantation at the foot of the mountains, Tanzania' },
      ]
    },
    adventure: {
      label: 'Adventure Safaris',
      photos: [
        { src: 'images/adventure/gallery-adventure-forest.jpg', caption: 'Lost in the forest: rainforest trekking, East Africa' },
        { src: 'images/adventure/gallery-adventure-walk.jpg',   caption: 'Walk the talk: on the trail, Kenya' },
      ]
    },
    coastline: {
      label: 'Coastline Safaris',
      photos: [
        { src: 'images/coastline/gallery-coastline-wooden-boats.jpg',       caption: 'Wooden boats on the turquoise water, Tanzania' },
        { src: 'images/coastline/gallery-coastline-lagoon-kitesurfers.jpg', caption: 'Turquoise lagoon and kitesurfers, Tanzania' },
        { src: 'images/coastline/gallery-coastline-stone-town.jpg',         caption: 'A cyclist in the lanes of Stone Town, Zanzibar, Tanzania' },
        { src: 'images/coastline/gallery-coastline-dhow-on-sand.jpg',       caption: 'A dhow resting on the white sand, Tanzania' },
        { src: 'images/coastline/gallery-coastline-fisherman.jpg',          caption: "A fisherman at the water's edge, Tanzania" },
        { src: 'images/coastline/gallery-coastline-beach-shade.jpg',        caption: 'Shade and white sand under the trees, Tanzania' },
        { src: 'images/coastline/gallery-coastline-ocean-frame.jpg',        caption: 'A framed view of the Indian Ocean, Tanzania' },
        { src: 'images/coastline/gallery-coastline-dancing-trees.jpg',      caption: 'Dancing trees: palms against the sky, Tanzania' },
      ]
    }
  };
  var dlg = document.getElementById('lightbox'), img = dlg.querySelector('.lb-img'), set, cur, startX = null;
  function show(i) {
    cur = (i + set.length) % set.length;
    img.classList.add('is-loading');
    img.onload = img.onerror = function () { img.classList.remove('is-loading'); };
    img.src = set[cur].src; img.alt = set[cur].caption;
    dlg.querySelector('.lb-cap').textContent = set[cur].caption;
    dlg.querySelector('.lb-count').textContent = (cur + 1) + ' of ' + set.length;
    new Image().src = set[(cur + 1) % set.length].src;
  }
  document.querySelectorAll('[data-gallery]').forEach(function (b) {
    b.addEventListener('click', function () { set = GALLERIES[b.dataset.gallery].photos; show(0); dlg.showModal(); document.body.classList.add('lb-open'); });
  });
  dlg.querySelector('.lb-prev').addEventListener('click', function () { show(cur - 1); });
  dlg.querySelector('.lb-next').addEventListener('click', function () { show(cur + 1); });
  dlg.querySelector('.lb-close').addEventListener('click', function () { dlg.close(); });
  dlg.addEventListener('close', function () { document.body.classList.remove('lb-open'); });
  dlg.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') show(cur - 1); else if (e.key === 'ArrowRight') show(cur + 1); });
  dlg.addEventListener('pointerdown', function (e) { startX = e.clientX; });
  dlg.addEventListener('pointerup', function (e) { var dx = e.clientX - startX; if (startX !== null && Math.abs(dx) > 50) show(cur + (dx < 0 ? 1 : -1)); startX = null; });

  // ── MAP ── pick a country and the Land Cruiser drives there
  var car = document.querySelector('.car'), at = null, stop;
  function go(id) {
    var c = document.querySelector('.map [data-c=' + id + ']'), x = +c.dataset.x, y = +c.dataset.y;
    document.querySelectorAll('.map .c').forEach(function (e) { e.classList.toggle('on', e === c); });
    document.querySelectorAll('.list button').forEach(function (e) { e.setAttribute('aria-pressed', e.dataset.c === id); });
    if (at && at !== id) {
      car.querySelector('.face').style.transform = x < car.x ? 'scaleX(-1)' : 'none';
      car.classList.add('go'); clearTimeout(stop); stop = setTimeout(function () { car.classList.remove('go'); }, 1300);
    }
    at = id; car.x = x;
    car.style.transform = 'translate(' + x + 'px,' + y + 'px)';
  }
  document.querySelector('.places').addEventListener('click', function (e) { var c = e.target.closest('[data-c]'); if (c) go(c.dataset.c); });
  go('kenya');
})();
