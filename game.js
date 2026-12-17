/* Escape game : Mission Planète - game.js
   Script classique (pas de module). Three.js est chargé avant ce fichier. */
(function () {
  'use strict';

  /* =====================================================
     1. DONNÉES DU JEU
     ===================================================== */
  var CODE = [4, 7, 2, 9];          // un chiffre par station (panneaux 1 à 4)
  var TOTAL_TIME = 15 * 60;         // secondes
  var HINT_PENALTY = 30;            // secondes retirées par indice
  var LIMITE = 7.3;                 // limites de la salle (demi-largeur)

  var STATIONS = [
    {
      nom: 'Déchets',
      titre: 'Le coin tri des déchets',
      couleur: 0xf1c40f,
      position: [-5, -4],
      ou: 'le coin des poubelles, à gauche près de la porte',
      intro: 'Chaque Français produit en moyenne plus de 500 kg de déchets ménagers par an. Bien trier permet de recycler la matière au lieu de la jeter.',
      questions: [
        {
          q: 'Où jettes-tu une bouteille en plastique vide ?',
          options: [
            'Dans la poubelle de tri (bac jaune)',
            'Dans la poubelle des ordures ménagères',
            'Dans la nature, elle va se dégrader',
            'Dans le conteneur à verre'
          ],
          reponse: 0,
          explication: 'Les bouteilles en plastique se trient pour être recyclées. Dans la nature, un plastique met plusieurs centaines d\'années à disparaître.'
        },
        {
          q: 'Quel geste réduit le plus la quantité de déchets ?',
          options: [
            'Acheter des produits très emballés',
            'Utiliser une gourde réutilisable',
            'Prendre un sac plastique à chaque course',
            'Jeter les piles avec les ordures'
          ],
          reponse: 1,
          explication: 'Le meilleur déchet est celui qu\'on ne produit pas : réduire et réutiliser passent avant recycler.'
        }
      ]
    },
    {
      nom: 'Eau',
      titre: 'Le point d\'eau',
      couleur: 0x3498db,
      position: [5, -4],
      ou: 'le lavabo, à droite près de la porte',
      intro: 'L\'eau potable est précieuse : il faut de l\'énergie pour la traiter et la distribuer, et elle peut manquer pendant les sécheresses.',
      questions: [
        {
          q: 'Quel geste économise le plus d\'eau ?',
          options: [
            'Prendre un bain',
            'Laisser couler l\'eau pendant le brossage des dents',
            'Prendre une douche courte',
            'Arroser le jardin en plein midi'
          ],
          reponse: 2,
          explication: 'Un bain utilise environ 150 à 200 litres d\'eau, une douche courte bien moins. Fermer le robinet pendant le brossage aide aussi.'
        },
        {
          q: 'Quelle part de l\'eau de la Terre est de l\'eau douce ?',
          options: [
            'Environ 97 %',
            'Environ 50 %',
            'Environ 2,5 %',
            'Environ 25 %'
          ],
          reponse: 2,
          explication: 'Environ 97 % de l\'eau est salée. Et la plus grande partie de l\'eau douce est gelée ou souterraine : l\'eau facilement utilisable est rare.'
        }
      ]
    },
    {
      nom: 'Énergie',
      titre: 'Le panneau solaire',
      couleur: 0xe67e22,
      position: [-5, 2.5],
      ou: 'le panneau solaire, à gauche près de l\'entrée',
      intro: 'Produire de l\'énergie avec du charbon, du pétrole ou du gaz rejette beaucoup de gaz à effet de serre, qui réchauffent le climat.',
      questions: [
        {
          q: 'Laquelle de ces sources est une énergie renouvelable ?',
          options: [
            'Le charbon',
            'Le pétrole',
            'Le solaire',
            'Le gaz'
          ],
          reponse: 2,
          explication: 'Le soleil, le vent et l\'eau se renouvellent naturellement. Le charbon, le pétrole et le gaz sont des énergies fossiles : elles s\'épuisent.'
        },
        {
          q: 'Quel est le bon réflexe pour économiser l\'énergie ?',
          options: [
            'Laisser les appareils en veille',
            'Laisser le chargeur branché toute la journée',
            'Éteindre la lumière en quittant une pièce',
            'Ouvrir la fenêtre quand le chauffage est allumé'
          ],
          reponse: 2,
          explication: 'Éteindre ce qu\'on n\'utilise pas est le geste le plus simple. Les appareils en veille consomment aussi de l\'électricité.'
        }
      ]
    },
    {
      nom: 'Biodiversité',
      titre: 'L\'arbre et les abeilles',
      couleur: 0x2ecc71,
      position: [5, 2.5],
      ou: 'l\'arbre dans son bac, à droite près de l\'entrée',
      intro: 'La biodiversité, c\'est toute la vie sur Terre : animaux, plantes, insectes. Tout est lié, et chaque espèce compte.',
      questions: [
        {
          q: 'Pourquoi les abeilles sont-elles si importantes ?',
          options: [
            'Elles font seulement du miel',
            'Elles pollinisent de nombreuses plantes, dont beaucoup de cultures',
            'Elles nettoient l\'air',
            'Elles mangent les déchets'
          ],
          reponse: 1,
          explication: 'En allant de fleur en fleur, les abeilles permettent la reproduction de nombreux fruits et légumes. Sans pollinisateurs, nos repas seraient moins variés.'
        },
        {
          q: 'Quel repas est le plus durable ?',
          options: [
            'Des fraises importées en hiver par avion',
            'Un plat industriel très emballé',
            'Des fruits et légumes de saison produits près de chez toi',
            'De la viande à chaque repas'
          ],
          reponse: 2,
          explication: 'Manger local et de saison limite le transport, les emballages et l\'énergie dépensée pour produire.'
        }
      ]
    }
  ];

  var BILAN = [
    'Trier ses déchets et préférer les objets réutilisables.',
    'Économiser l\'eau : douches courtes, robinet fermé.',
    'Choisir les énergies renouvelables et éteindre ce qu\'on n\'utilise pas.',
    'Protéger la biodiversité et manger local et de saison.'
  ];

  /* =====================================================
     2. ÉTAT ET RACCOURCIS
     ===================================================== */
  function $(id) { return document.getElementById(id); }

  var state = 'menu';               // menu | play | modal | end
  var solved = [false, false, false, false];
  var keypadInput = '';
  var endTime = 0;
  var doorOpening = false;
  var yaw = 0;
  var pitch = 0;
  var keys = {};
  var colliders = [];
  var interactives = [];
  var doorSlab = null;
  var toastTimer = null;
  var currentTarget = null;

  /* =====================================================
     3. OUTILS 3D
     ===================================================== */
  function mat(color) { return new THREE.MeshLambertMaterial({ color: color }); }

  function box(w, h, d, color, x, y, z, parent) {
    var m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(color));
    m.position.set(x, y, z);
    (parent || scene).add(m);
    return m;
  }

  function cyl(rt, rb, h, color, x, y, z, parent) {
    var m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, 20), mat(color));
    m.position.set(x, y, z);
    (parent || scene).add(m);
    return m;
  }

  function ball(r, color, x, y, z, parent) {
    var m = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), mat(color));
    m.position.set(x, y, z);
    (parent || scene).add(m);
    return m;
  }

  function textTexture(lines, w, h, bg, fg, fontSize) {
    var c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    var g = c.getContext('2d');
    if (bg) {
      g.fillStyle = bg;
      g.fillRect(0, 0, w, h);
    }
    g.strokeStyle = fg;
    g.lineWidth = 6;
    g.strokeRect(6, 6, w - 12, h - 12);
    g.fillStyle = fg;
    g.font = 'bold ' + fontSize + 'px Arial, sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    var lh = fontSize * 1.3;
    var y0 = h / 2 - ((lines.length - 1) * lh) / 2;
    for (var i = 0; i < lines.length; i++) {
      g.fillText(lines[i], w / 2, y0 + i * lh);
    }
    return new THREE.CanvasTexture(c);
  }

  function makeLabel(text, parent, x, y, z) {
    var tex = textTexture([text], 512, 128, 'rgba(15,31,24,0.8)', '#f6f3e8', 52);
    var s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true }));
    s.scale.set(2.6, 0.65, 1);
    s.position.set(x, y, z);
    parent.add(s);
    return s;
  }

  function addPoster(lines, x, y, z, rotY, bg, fg) {
    var tex = textTexture(lines, 512, 340, bg, fg, 40);
    var p = new THREE.Mesh(
      new THREE.PlaneGeometry(2.4, 1.6),
      new THREE.MeshBasicMaterial({ map: tex })
    );
    p.position.set(x, y, z);
    p.rotation.y = rotY;
    scene.add(p);
  }

  /* =====================================================
     4. SCÈNE, CAMÉRA, RENDU
     ===================================================== */
  var scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0f1f18);

  var camera = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.1, 60);
  camera.position.set(0, 1.6, 6);
  camera.rotation.order = 'YXZ';

  var renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  $('game').appendChild(renderer.domElement);

  // Lumières
  scene.add(new THREE.AmbientLight(0xffffff, 0.75));
  var plafonnier = new THREE.PointLight(0xfff4d6, 0.55, 28);
  plafonnier.position.set(0, 3.6, 0);
  scene.add(plafonnier);

  /* =====================================================
     5. LA SALLE
     ===================================================== */
  function buildRoom() {
    // Sol en damier
    var c = document.createElement('canvas');
    c.width = c.height = 128;
    var g = c.getContext('2d');
    g.fillStyle = '#c9b98f';
    g.fillRect(0, 0, 128, 128);
    g.fillStyle = '#b8a87d';
    g.fillRect(0, 0, 64, 64);
    g.fillRect(64, 64, 64, 64);
    var floorTex = new THREE.CanvasTexture(c);
    floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping;
    floorTex.repeat.set(8, 8);

    var floor = new THREE.Mesh(
      new THREE.PlaneGeometry(16, 16),
      new THREE.MeshLambertMaterial({ map: floorTex })
    );
    floor.rotation.x = -Math.PI / 2;
    scene.add(floor);

    var ceiling = new THREE.Mesh(new THREE.PlaneGeometry(16, 16), mat(0xf2f2ee));
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.y = 4;
    scene.add(ceiling);

    // Murs
    var mur = 0xdfe9d9;
    box(16, 4, 0.2, mur, 0, 2, -8, scene);   // nord (porte)
    box(16, 4, 0.2, mur, 0, 2, 8, scene);    // sud
    box(0.2, 4, 16, mur, -8, 2, 0, scene);   // ouest
    box(0.2, 4, 16, mur, 8, 2, 0, scene);    // est

    // Plinthes vertes
    box(16, 0.3, 0.25, 0x58b368, 0, 0.15, -7.9, scene);
    box(16, 0.3, 0.25, 0x58b368, 0, 0.15, 7.9, scene);
    box(0.25, 0.3, 16, 0x58b368, -7.9, 0.15, 0, scene);
    box(0.25, 0.3, 16, 0x58b368, 7.9, 0.15, 0, scene);

    // Affiches
    addPoster(['Le développement durable', 'répond aux besoins d\'aujourd\'hui', 'sans empêcher les générations', 'futures de répondre aux leurs'],
      -4.6, 2.2, -7.85, 0, '#1d3b2f', '#f6f3e8');
    addPoster(['17 objectifs de', 'développement durable', 'adoptés par l\'ONU en 2015', 'à atteindre d\'ici 2030'],
      4.6, 2.2, -7.85, 0, '#2a5642', '#f2c230');
    addPoster(['Les 3 R', 'Réduire', 'Réutiliser', 'Recycler'],
      -3, 2.2, 7.85, Math.PI, '#f2c230', '#1d3b2f');
    addPoster(['Penser global,', 'agir local'],
      3, 2.2, 7.85, Math.PI, '#5dade2', '#0f1f18');
    addPoster(['Chaque geste compte'],
      -7.85, 2.2, 0, Math.PI / 2, '#58b368', '#0f1f18');
    addPoster(['Ensemble pour la planète'],
      7.85, 2.2, 0, -Math.PI / 2, '#2a5642', '#f6f3e8');

    // Bureaux (décor + collisions)
    var bureaux = [[-1.8, -0.5], [1.8, -0.5], [-1.8, 2.8], [1.8, 2.8]];
    bureaux.forEach(function (p) {
      var g2 = new THREE.Group();
      box(1.4, 0.06, 0.7, 0xc8a165, 0, 0.75, 0, g2);
      box(0.06, 0.75, 0.06, 0x555555, -0.65, 0.375, -0.3, g2);
      box(0.06, 0.75, 0.06, 0x555555, 0.65, 0.375, -0.3, g2);
      box(0.06, 0.75, 0.06, 0x555555, -0.65, 0.375, 0.3, g2);
      box(0.06, 0.75, 0.06, 0x555555, 0.65, 0.375, 0.3, g2);
      box(0.35, 0.05, 0.25, 0x2980b9, -0.3, 0.81, 0, g2); // un livre
      g2.position.set(p[0], 0, p[1]);
      scene.add(g2);
      colliders.push({ x: p[0], z: p[1], r: 0.95 });
    });
  }

  /* =====================================================
     6. LES STATIONS
     ===================================================== */
  function buildDechets(g) {
    var couleurs = [0xf1c40f, 0x27ae60, 0x7f8c8d];
    for (var i = 0; i < 3; i++) {
      var x = -0.9 + i * 0.9;
      cyl(0.36, 0.3, 0.9, couleurs[i], x, 0.45, 0, g);
      cyl(0.39, 0.39, 0.08, 0x333333, x, 0.94, 0, g);
    }
    box(0.4, 0.05, 0.4, 0xffffff, -0.9, 1.0, 0, g);
  }

  function buildEau(g) {
    box(1.6, 0.9, 0.8, 0xdde6ea, 0, 0.45, 0, g);
    box(1.2, 0.05, 0.5, 0x3498db, 0, 0.92, 0, g);
    cyl(0.05, 0.05, 0.5, 0xb0b7bb, 0, 1.15, -0.25, g);
    var bec = cyl(0.05, 0.05, 0.35, 0xb0b7bb, 0, 1.38, -0.1, g);
    bec.rotation.x = Math.PI / 2;
    ball(0.06, 0x5dade2, 0, 1.15, 0.05, g);
  }

  function buildEnergie(g) {
    box(0.9, 0.1, 0.9, 0x555555, 0, 0.05, 0, g);
    cyl(0.07, 0.07, 1.6, 0x888888, 0, 0.85, 0, g);
    var panneau = box(1.9, 0.08, 1.1, 0x1f3a93, 0, 1.8, 0, g);
    panneau.rotation.x = -0.6;
    var cadre = box(2.0, 0.05, 1.2, 0xcccccc, 0, 1.77, 0, g);
    cadre.rotation.x = -0.6;
    ball(0.25, 0xffd633, 1.3, 3.0, -0.3, g);
  }

  function buildBiodiv(g) {
    box(1.4, 0.4, 1.4, 0x6d4c41, 0, 0.2, 0, g);
    box(1.3, 0.05, 1.3, 0x3e2723, 0, 0.42, 0, g);
    cyl(0.12, 0.16, 1.6, 0x795548, 0, 1.2, 0, g);
    ball(0.7, 0x2ecc71, 0, 2.3, 0, g);
    ball(0.5, 0x27ae60, -0.45, 2.0, 0.2, g);
    ball(0.5, 0x27ae60, 0.45, 2.0, -0.2, g);
    ball(0.09, 0xe84393, -0.5, 0.5, 0.4, g);
    ball(0.09, 0xf1c40f, 0.5, 0.5, 0.45, g);
    ball(0.09, 0xe84393, 0.2, 0.5, -0.5, g);
    ball(0.1, 0xf1c40f, 0.85, 1.7, 0.6, g);  // l'abeille
  }

  function buildStations() {
    var builders = [buildDechets, buildEau, buildEnergie, buildBiodiv];
    STATIONS.forEach(function (st, i) {
      var g = new THREE.Group();
      builders[i](g);
      makeLabel((i + 1) + ' - ' + st.nom, g, 0, i === 3 ? 3.4 : 2.7, 0);
      g.position.set(st.position[0], 0, st.position[1]);
      scene.add(g);
      colliders.push({ x: st.position[0], z: st.position[1], r: i === 0 ? 1.5 : 1.2 });

      var light = new THREE.PointLight(st.couleur, 0.7, 7);
      light.position.set(st.position[0], 3, st.position[1] + 0.5);
      scene.add(light);

      g.traverse(function (m) {
        if (m.isMesh) {
          m.userData.station = i;
          interactives.push(m);
        }
      });
    });
  }

  /* =====================================================
     7. LA PORTE ET LE DIGICODE
     ===================================================== */
  function buildDoor() {
    var g = new THREE.Group();
    g.position.set(0, 0, -7.8);

    box(2.6, 0.2, 0.3, 0x5d3a1a, 0, 3.1, 0, g);
    box(0.2, 3.1, 0.3, 0x5d3a1a, -1.2, 1.55, 0, g);
    box(0.2, 3.1, 0.3, 0x5d3a1a, 1.2, 1.55, 0, g);

    doorSlab = box(2.2, 3.0, 0.15, 0x8b5a2b, 0, 1.5, 0.05, g);
    ball(0.08, 0xf2c230, 0.85, 1.4, 0.18, g);  // poignée

    var pad = box(0.5, 0.8, 0.12, 0x2c3e50, 1.8, 1.4, 0.1, g);
    var voyant = ball(0.07, 0xe0584a, 1.8, 1.65, 0.2, g);
    voyant.userData.voyant = true;
    for (var r = 0; r < 3; r++) {
      for (var c = 0; c < 2; c++) {
        box(0.1, 0.1, 0.03, 0xbdc3c7, 1.65 + c * 0.3, 1.45 - r * 0.2, 0.18, g);
      }
    }

    makeLabel('SORTIE', g, 0, 3.6, 0.2);

    g.traverse(function (m) {
      if (m.isMesh) {
        m.userData.door = true;
        interactives.push(m);
      }
    });
    scene.add(g);
    door = g;
    padMesh = pad;
    voyantMesh = voyant;
  }
  var door, padMesh, voyantMesh;

  function renderKeypad() {
    var body = $('keypadBody');
    body.innerHTML = '';
    el('h2', '', 'Digicode de la porte', body);
    el('p', '', 'Tape les 4 chiffres trouvés, dans l\'ordre des panneaux 1 à 4.', body);
    var aff = el('div', '', '', body);
    aff.id = 'affichage';
    aff.setAttribute('aria-live', 'polite');
    majAffichage();

    var pave = el('div', '', '', body);
    pave.id = 'pave';
    [1, 2, 3, 4, 5, 6, 7, 8, 9].forEach(function (n) { addKey(pave, String(n)); });
    addKey(pave, 'C');
    addKey(pave, '0');
    addKey(pave, 'OK');

    var actions = el('div', 'actions', '', body);
    actions.style.justifyContent = 'center';
    var fermer = el('button', 'btn secondaire', 'Fermer', actions);
    fermer.type = 'button';
    fermer.addEventListener('click', closeModals);
  }

  function addKey(parent, label) {
    var b = el('button', 'touche', label, parent);
    b.type = 'button';
    b.addEventListener('click', function () { pressKey(label); });
  }

  function majAffichage() {
    var aff = $('affichage');
    if (!aff) return;
    var s = keypadInput;
    while (s.length < 4) s += '_';
    aff.textContent = s;
    aff.className = '';
  }

  function pressKey(label) {
    if (state !== 'modal') return;
    if (label === 'C') {
      keypadInput = '';
    } else if (label === 'OK') {
      validerCode();
      return;
    } else if (keypadInput.length < 4) {
      keypadInput += label;
    }
    majAffichage();
  }

  function validerCode() {
    var attendu = CODE.join('');
    if (keypadInput === attendu) {
      closeModals();
      voyantMesh.material.color.set(0x58b368);
      doorOpening = true;
      showToast('Clic ! La porte s\'ouvre...', 2500);
      setTimeout(function () { endGame(true); }, 2200);
    } else {
      var aff = $('affichage');
      aff.className = 'erreur';
      var manque = solved.filter(function (s) { return !s; }).length;
      showToast(manque > 0
        ? 'Code incorrect. Il te manque encore ' + manque + ' chiffre(s) : résous les défis.'
        : 'Code incorrect. Vérifie l\'ordre des panneaux 1 à 4.', 3500);
      keypadInput = '';
      setTimeout(majAffichage, 450);
    }
  }

  /* =====================================================
     8. FENÊTRES (QUIZ)
     ===================================================== */
  function el(tag, cls, text, parent) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text) e.textContent = text;
    if (parent) parent.appendChild(e);
    return e;
  }

  function openModal(id) {
    state = 'modal';
    keys = {};
    if (document.pointerLockElement) document.exitPointerLock();
    $(id).classList.remove('hidden');
    $('prompt').classList.add('hidden');
    majLockNote();
  }

  function closeModals() {
    $('quizModal').classList.add('hidden');
    $('keypadModal').classList.add('hidden');
    if (state === 'modal') state = 'play';
    majLockNote();
  }

  function openStation(i) {
    openModal('quizModal');
    if (solved[i]) {
      var body = $('quizBody');
      body.innerHTML = '';
      el('h2', '', STATIONS[i].titre, body);
      el('p', '', 'Défi déjà réussi ! Le chiffre du panneau ' + (i + 1) + ' est :', body);
      el('div', 'chiffre-gagne', String(CODE[i]), body);
      var a = el('div', 'actions', '', body);
      var f = el('button', 'btn', 'Fermer', a);
      f.type = 'button';
      f.addEventListener('click', closeModals);
      f.focus();
      return;
    }
    renderQuestion(i, 0);
  }

  function renderQuestion(i, qi) {
    var st = STATIONS[i];
    var q = st.questions[qi];
    var body = $('quizBody');
    body.innerHTML = '';
    el('h2', '', st.titre, body);
    if (qi === 0) el('p', '', st.intro, body);
    el('div', 'progression', 'Question ' + (qi + 1) + ' sur ' + st.questions.length, body);
    el('div', 'question', q.q, body);

    var liste = el('div', 'options', '', body);
    var retour = el('div', 'retour', 'Choisis une réponse.', body);
    retour.setAttribute('aria-live', 'polite');
    var actions = el('div', 'actions', '', body);

    q.options.forEach(function (texte, idx) {
      var b = el('button', 'option', texte, liste);
      b.type = 'button';
      b.addEventListener('click', function () {
        if (idx === q.reponse) {
          b.classList.add('bonne');
          Array.prototype.forEach.call(liste.children, function (c) { c.disabled = true; });
          retour.className = 'retour vrai';
          retour.textContent = 'Bravo ! ' + q.explication;
          var dernier = qi === st.questions.length - 1;
          var suite = el('button', 'btn', dernier ? 'Récupérer le chiffre' : 'Question suivante', actions);
          suite.type = 'button';
          suite.addEventListener('click', function () {
            if (dernier) {
              validerStation(i);
            } else {
              renderQuestion(i, qi + 1);
            }
          });
          suite.focus();
        } else {
          b.classList.add('mauvaise');
          b.disabled = true;
          retour.className = 'retour faux';
          retour.textContent = 'Pas tout à fait. Relis la question et essaie une autre réponse.';
        }
      });
    });
  }

  function validerStation(i) {
    solved[i] = true;
    var slot = $('slots').children[i];
    slot.textContent = String(CODE[i]);
    slot.classList.add('ok');

    var body = $('quizBody');
    body.innerHTML = '';
    el('h2', '', 'Défi réussi !', body);
    el('p', '', 'Tu gagnes le chiffre du panneau ' + (i + 1) + ' :', body);
    el('div', 'chiffre-gagne', String(CODE[i]), body);
    var reste = solved.filter(function (s) { return !s; }).length;
    el('p', '', reste > 0
      ? 'Il reste ' + reste + ' défi(s). Cherche les autres panneaux dans la salle.'
      : 'Tu as les 4 chiffres ! Va vite à la porte pour taper le code.', body);
    var a = el('div', 'actions', '', body);
    var f = el('button', 'btn', 'Continuer', a);
    f.type = 'button';
    f.addEventListener('click', closeModals);
    f.focus();
  }

  /* =====================================================
     9. HUD, MESSAGES, INDICES
     ===================================================== */
  function showToast(text, ms) {
    var t = $('toast');
    t.textContent = text;
    t.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.add('hidden'); }, ms || 3000);
  }

  function majLockNote() {
    var locked = document.pointerLockElement === renderer.domElement;
    $('lockNote').classList.toggle('hidden', !(state === 'play' && !locked));
  }

  function demanderIndice() {
    if (state !== 'play' && state !== 'modal') return;
    endTime -= HINT_PENALTY * 1000;
    var prochain = -1;
    for (var i = 0; i < solved.length; i++) {
      if (!solved[i]) { prochain = i; break; }
    }
    if (prochain === -1) {
      showToast('Indice : tape les chiffres à la porte, dans l\'ordre des panneaux 1 à 4. (-30 s)', 5000);
    } else {
      showToast('Indice : va examiner ' + STATIONS[prochain].ou + '. (-30 s)', 5000);
    }
  }

  function formatTemps(s) {
    var m = Math.floor(s / 60);
    var r = s % 60;
    return (m < 10 ? '0' : '') + m + ':' + (r < 10 ? '0' : '') + r;
  }

  function majTimer() {
    if (state !== 'play' && state !== 'modal') return;
    var restant = Math.max(0, Math.ceil((endTime - Date.now()) / 1000));
    var t = $('timer');
    t.textContent = formatTemps(restant);
    t.classList.toggle('alerte', restant <= 60);
    if (restant <= 0) endGame(false);
  }

  /* =====================================================
     10. FIN DE PARTIE
     ===================================================== */
  function endGame(win) {
    if (state === 'end') return;
    var restant = Math.max(0, Math.ceil((endTime - Date.now()) / 1000));
    state = 'end';
    if (document.pointerLockElement) document.exitPointerLock();
    $('quizModal').classList.add('hidden');
    $('keypadModal').classList.add('hidden');
    $('hud').classList.add('hidden');

    var body = $('endBody');
    body.innerHTML = '';
    if (win) {
      el('h1', '', 'Bravo, vous êtes sortis !', body);
      el('p', '', 'Tu as réussi avec ' + formatTemps(restant) + ' de marge. Voici ce que tu as appris :', body);
    } else {
      el('h1', '', 'Temps écoulé !', body);
      el('p', '', 'La porte reste fermée... mais tu peux réessayer. Voici les gestes à retenir :', body);
    }
    var ul = el('ul', 'bilan', '', body);
    BILAN.forEach(function (b) { el('li', '', b, ul); });
    var rejouer = el('button', 'btn', 'Rejouer', body);
    rejouer.type = 'button';
    rejouer.addEventListener('click', function () { window.location.reload(); });
    $('endScreen').classList.remove('hidden');
  }

  /* =====================================================
     11. DÉPLACEMENTS ET INTERACTION
     ===================================================== */
  var raycaster = new THREE.Raycaster();
  raycaster.far = 4;
  var centre = new THREE.Vector2(0, 0);

  function majCamera() {
    camera.rotation.y = yaw;
    camera.rotation.x = pitch;
  }

  function deplacer(dt) {
    var vitesse = 3.2 * dt;
    var avant = 0;
    var cote = 0;
    if (keys.KeyW || keys.KeyZ || keys.ArrowUp) avant += 1;
    if (keys.KeyS || keys.ArrowDown) avant -= 1;
    if (keys.KeyD) cote += 1;
    if (keys.KeyA || keys.KeyQ) cote -= 1;
    if (keys.ArrowLeft) yaw += 1.8 * dt;
    if (keys.ArrowRight) yaw -= 1.8 * dt;

    if (avant !== 0 || cote !== 0) {
      var len = Math.sqrt(avant * avant + cote * cote);
      avant /= len;
      cote /= len;
      var fx = -Math.sin(yaw);
      var fz = -Math.cos(yaw);
      var rx = Math.cos(yaw);
      var rz = -Math.sin(yaw);
      camera.position.x += (fx * avant + rx * cote) * vitesse;
      camera.position.z += (fz * avant + rz * cote) * vitesse;
    }

    // Murs
    camera.position.x = Math.max(-LIMITE, Math.min(LIMITE, camera.position.x));
    camera.position.z = Math.max(-LIMITE, Math.min(LIMITE, camera.position.z));

    // Meubles et stations
    for (var i = 0; i < colliders.length; i++) {
      var c = colliders[i];
      var dx = camera.position.x - c.x;
      var dz = camera.position.z - c.z;
      var d = Math.sqrt(dx * dx + dz * dz);
      var mini = c.r + 0.3;
      if (d < mini && d > 0.0001) {
        camera.position.x = c.x + (dx / d) * mini;
        camera.position.z = c.z + (dz / d) * mini;
      }
    }
    majCamera();
  }

  function chercherCible() {
    raycaster.setFromCamera(centre, camera);
    var hits = raycaster.intersectObjects(interactives, false);
    currentTarget = null;
    var p = $('prompt');
    if (hits.length) {
      var u = hits[0].object.userData;
      if (u.station !== undefined) {
        currentTarget = { type: 'station', index: u.station };
        p.textContent = 'E ou clic : ' + (solved[u.station] ? 'revoir ' : 'examiner ') + STATIONS[u.station].titre.toLowerCase();
      } else if (u.door) {
        currentTarget = { type: 'door' };
        p.textContent = 'E ou clic : utiliser le digicode';
      }
    }
    p.classList.toggle('hidden', !currentTarget);
  }

  function interagir() {
    if (state !== 'play' || !currentTarget || doorOpening) return;
    if (currentTarget.type === 'station') {
      openStation(currentTarget.index);
    } else {
      keypadInput = '';
      renderKeypad();
      openModal('keypadModal');
    }
  }

  /* =====================================================
     12. ÉVÉNEMENTS
     ===================================================== */
  document.addEventListener('keydown', function (e) {
    if (state === 'play') {
      keys[e.code] = true;
      if (e.code === 'KeyE') interagir();
      if (e.code === 'KeyH') demanderIndice();
      if (e.code.indexOf('Arrow') === 0) e.preventDefault();
    } else if (state === 'modal') {
      if (e.code === 'Escape') closeModals();
      if (e.code === 'KeyH') demanderIndice();
      if (!$('keypadModal').classList.contains('hidden')) {
        if (/^(Digit|Numpad)[0-9]$/.test(e.code)) pressKey(e.code.slice(-1));
        if (e.code === 'Backspace') pressKey('C');
        if (e.code === 'Enter' || e.code === 'NumpadEnter') pressKey('OK');
      }
    }
  });

  document.addEventListener('keyup', function (e) { keys[e.code] = false; });

  document.addEventListener('mousemove', function (e) {
    if (state !== 'play' || document.pointerLockElement !== renderer.domElement) return;
    yaw -= e.movementX * 0.0022;
    pitch -= e.movementY * 0.0022;
    pitch = Math.max(-1.2, Math.min(1.2, pitch));
    majCamera();
  });

  document.addEventListener('pointerlockchange', majLockNote);

  renderer.domElement.addEventListener('click', function () {
    if (state !== 'play') return;
    if (document.pointerLockElement !== renderer.domElement) {
      try { renderer.domElement.requestPointerLock(); } catch (err) { /* ignoré */ }
    } else {
      interagir();
    }
  });

  $('hintBtn').addEventListener('click', demanderIndice);

  $('startBtn').addEventListener('click', function () {
    $('startScreen').classList.add('hidden');
    $('hud').classList.remove('hidden');
    state = 'play';
    endTime = Date.now() + TOTAL_TIME * 1000;
    majLockNote();
    try { renderer.domElement.requestPointerLock(); } catch (err) { /* ignoré */ }
  });

  window.addEventListener('resize', function () {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  /* =====================================================
     13. DÉMARRAGE
     ===================================================== */
  function initSlots() {
    var slots = $('slots');
    for (var i = 0; i < 4; i++) {
      var s = el('div', 'slot', '?', slots);
      s.title = 'Chiffre du panneau ' + (i + 1);
    }
  }

  buildRoom();
  buildStations();
  buildDoor();
  initSlots();

  var dernier = performance.now();
  function boucle(now) {
    requestAnimationFrame(boucle);
    var dt = Math.min((now - dernier) / 1000, 0.05);
    dernier = now;

    if (state === 'play') {
      deplacer(dt);
      chercherCible();
    }
    if (doorOpening && doorSlab.position.y < 4.6) {
      doorSlab.position.y += dt * 1.4;
    }
    majTimer();
    renderer.render(scene, camera);
  }
  requestAnimationFrame(boucle);
})();
