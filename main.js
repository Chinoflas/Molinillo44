/**
 * Molinillo v4 — Jardín Vivo
 * main4.js — Interactividad completa
 */

/* ═══════════════════════════════════════
   1. CURSOR FLOR + TRAIL EN CANVAS
═══════════════════════════════════════ */
const flowerCursor = document.getElementById('flower-cursor');
const canvas       = document.getElementById('trail-canvas');
const ctx          = canvas.getContext('2d');

let mx = 0, my = 0;
const petals = []; // rastro de pétalos

function resizeCanvas() {
  canvas.width  = window.innerWidth;
  canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

document.addEventListener('mousemove', (e) => {
  mx = e.clientX;
  my = e.clientY;

  flowerCursor.style.left = `${mx}px`;
  flowerCursor.style.top  = `${my}px`;

  // Rotar la flor con el movimiento
  const dx = e.movementX;
  const dy = e.movementY;
  const angle = Math.atan2(dy, dx) * (180 / Math.PI);
  flowerCursor.style.transform = `translate(-50%,-50%) rotate(${angle}deg)`;

  // Añadir pétalo al trail
  if (Math.random() > 0.4) {
    petals.push({
      x: mx, y: my,
      size: 4 + Math.random() * 6,
      alpha: 0.7,
      color: `hsl(${120 + Math.random() * 60}, 70%, ${50 + Math.random() * 20}%)`,
      vx: (Math.random() - 0.5) * 2,
      vy: -Math.random() * 2 - 0.5,
      rot: Math.random() * 360,
      rotSpeed: (Math.random() - 0.5) * 8,
    });
  }
});

// Hover - cursor más grande sobre elementos interactivos
document.querySelectorAll('a, button, .nserv, .gal-card, .chihuahua-wrap').forEach((el) => {
  el.addEventListener('mouseenter', () => flowerCursor.classList.add('big'));
  el.addEventListener('mouseleave', () => flowerCursor.classList.remove('big'));
});

// Click - flor explota
document.addEventListener('mousedown', () => {
  flowerCursor.classList.add('click');
  spawnBurst(mx, my);
  setTimeout(() => flowerCursor.classList.remove('click'), 300);
});

// Burst de pétalos al hacer clic
function spawnBurst(x, y) {
  for (let i = 0; i < 12; i++) {
    const angle = (i / 12) * Math.PI * 2;
    petals.push({
      x, y,
      size: 5 + Math.random() * 8,
      alpha: 0.9,
      color: `hsl(${100 + Math.random() * 80}, 75%, ${45 + Math.random() * 25}%)`,
      vx: Math.cos(angle) * (2 + Math.random() * 4),
      vy: Math.sin(angle) * (2 + Math.random() * 4) - 2,
      rot: Math.random() * 360,
      rotSpeed: (Math.random() - 0.5) * 10,
    });
  }
}

// Loop de animación del canvas
function animateTrail() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  for (let i = petals.length - 1; i >= 0; i--) {
    const p = petals[i];
    p.x   += p.vx;
    p.y   += p.vy;
    p.vy  += 0.06; // gravedad
    p.alpha -= 0.018;
    p.rot += p.rotSpeed;

    if (p.alpha <= 0) { petals.splice(i, 1); continue; }

    ctx.save();
    ctx.globalAlpha = p.alpha;
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot * Math.PI / 180);

    // Dibuja un pequeño pétalo oval
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.ellipse(0, 0, p.size * 0.5, p.size, 0, 0, Math.PI * 2);
    ctx.fill();

    // Pequeño punto amarillo central
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.arc(0, 0, p.size * 0.25, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  requestAnimationFrame(animateTrail);
}
animateTrail();

/* ═══════════════════════════════════════
   2. NAVBAR
═══════════════════════════════════════ */
const navbar    = document.getElementById('navbar');
const hamburger = document.getElementById('hamburger');
const navMenu   = document.getElementById('navMenu');

window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 60);
});

hamburger.addEventListener('click', () => {
  const open = hamburger.classList.toggle('open');
  navMenu.classList.toggle('open', open);
  hamburger.setAttribute('aria-expanded', open);
});

navMenu.querySelectorAll('a').forEach((a) => {
  a.addEventListener('click', () => {
    hamburger.classList.remove('open');
    navMenu.classList.remove('open');
  });
});

/* ═══════════════════════════════════════
   3. SCROLL REVEAL
═══════════════════════════════════════ */
const ro = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      const delay = parseFloat(entry.target.style.getPropertyValue('--delay') || 0) * 1000;
      setTimeout(() => entry.target.classList.add('visible'), delay);
      ro.unobserve(entry.target);
    }
  });
}, { threshold: 0.1, rootMargin: '0px 0px -30px 0px' });

document.querySelectorAll('.reveal').forEach((el) => ro.observe(el));

/* ═══════════════════════════════════════
   4. GRID DE HOJAS INTERACTIVAS (HERO)
═══════════════════════════════════════ */
(function buildLeafGrid() {
  const grid = document.getElementById('leafGrid');
  if (!grid) return;
  const leafEmojis = ['🌿','🍃','🌱','☘️','🌾','🍀'];
  const cols = Math.ceil(window.innerWidth / 80) + 1;
  const rows = Math.ceil(window.innerHeight / 80) + 1;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const span = document.createElement('span');
      span.textContent = leafEmojis[Math.floor(Math.random() * leafEmojis.length)];
      span.style.left = `${c * 80 + Math.random() * 30}px`;
      span.style.top  = `${r * 80 + Math.random() * 30}px`;
      span.style.transform = `rotate(${Math.random() * 40 - 20}deg)`;
      grid.appendChild(span);
    }
  }

  // Iluminar hojas cercanas al cursor
  document.addEventListener('mousemove', (e) => {
    const leaves = grid.querySelectorAll('span');
    leaves.forEach((leaf) => {
      const rect = leaf.getBoundingClientRect();
      const dist = Math.hypot(e.clientX - rect.left - 10, e.clientY - rect.top - 10);
      leaf.classList.toggle('lit', dist < 90);
    });
  });
})();

/* ═══════════════════════════════════════
   5. PARALLAX ORBS EN HERO
═══════════════════════════════════════ */
const orbs = document.querySelectorAll('.orb');
document.addEventListener('mousemove', (e) => {
  const rx = (e.clientX / window.innerWidth  - 0.5) * 2;
  const ry = (e.clientY / window.innerHeight - 0.5) * 2;
  orbs.forEach((orb, i) => {
    const f = (i + 1) * 18;
    orb.style.transform = `translate(${rx * f}px, ${ry * f}px)`;
  });
});

/* ═══════════════════════════════════════
   6. TILT 3D EN TARJETA NOSOTROS
═══════════════════════════════════════ */
const tiltCard = document.getElementById('tiltCard');
if (tiltCard) {
  tiltCard.addEventListener('mousemove', (e) => {
    const rect  = tiltCard.getBoundingClientRect();
    const cx    = rect.left + rect.width  / 2;
    const cy    = rect.top  + rect.height / 2;
    const rx    = -(e.clientY - cy) / 18;
    const ry    =  (e.clientX - cx) / 18;
    const mx    = ((e.clientX - rect.left) / rect.width  * 100).toFixed(1);
    const my    = ((e.clientY - rect.top)  / rect.height * 100).toFixed(1);

    tiltCard.style.transform = `perspective(700px) rotateX(${rx}deg) rotateY(${ry}deg)`;
    tiltCard.style.setProperty('--mx', `${mx}%`);
    tiltCard.style.setProperty('--my', `${my}%`);
  });
  tiltCard.addEventListener('mouseleave', () => {
    tiltCard.style.transform = '';
  });
}

/* ═══════════════════════════════════════
   7. SERVICIOS — REVEAL TEXT ON HOVER
═══════════════════════════════════════ */
document.querySelectorAll('.nserv').forEach((el) => {
  const hint  = el.dataset.hover || '';
  const revEl = el.querySelector('.ns-reveal-text');
  if (revEl) revEl.textContent = hint;
});

/* ═══════════════════════════════════════
   8. CONTADORES HERO
═══════════════════════════════════════ */
function animateCounter(el, target, suffix, duration = 1200) {
  let start = null;
  function step(ts) {
    if (!start) start = ts;
    const pct = Math.min((ts - start) / duration, 1);
    const ease = 1 - Math.pow(1 - pct, 3); // ease-out cubic
    el.textContent = Math.round(ease * target) + suffix;
    if (pct < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

const counterObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.querySelectorAll('.hcount').forEach((c) => {
        animateCounter(
          c.querySelector('.hc-n'),
          parseInt(c.dataset.target),
          c.dataset.suffix || '',
        );
      });
      counterObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.5 });

const countersEl = document.querySelector('.hero-counters');
if (countersEl) counterObserver.observe(countersEl);

/* ═══════════════════════════════════════
   9. TABS DEL MENÚ
═══════════════════════════════════════ */
document.querySelectorAll('.mtab').forEach((btn) => {
  btn.addEventListener('click', () => {
    const target = btn.dataset.tab;
    document.querySelectorAll('.mtab').forEach((b) => b.classList.toggle('active', b === btn));
    document.querySelectorAll('.mpanel').forEach((p) => {
      p.classList.toggle('active', p.id === `tab-${target}`);
    });
    // Re-revelar cards
    const panel = document.getElementById(`tab-${target}`);
    if (panel) {
      panel.querySelectorAll('.reveal').forEach((el, i) => {
        el.classList.remove('visible');
        setTimeout(() => el.classList.add('visible'), i * 70);
      });
    }
  });
});

/* ═══════════════════════════════════════
   10. BARRAS HORARIOS — ANIMACIÓN
═══════════════════════════════════════ */
const hoursObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.querySelectorAll('.hour-row').forEach((row, i) => {
        const pct  = row.dataset.pct || '0';
        const fill = row.querySelector('.hr-fill');
        setTimeout(() => {
          fill.style.width = `${pct}%`;
        }, i * 120);
      });
      hoursObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.3 });

const hoursEl = document.querySelector('.ct-hours');
if (hoursEl) hoursObserver.observe(hoursEl);

/* ═══════════════════════════════════════
   11. FORMULARIO
═══════════════════════════════════════ */
const form = document.getElementById('contactForm');
if (form) {
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const nombre  = form.nombre?.value.trim();
    const mensaje = form.msg?.value.trim();
    if (!nombre || !mensaje) {
      form.animate([
        { transform:'translateX(0)' },
        { transform:'translateX(-8px)' },
        { transform:'translateX(8px)' },
        { transform:'translateX(-4px)' },
        { transform:'translateX(0)' },
      ], { duration:350, easing:'ease-in-out' });
      return;
    }
    const btn = form.querySelector('button[type="submit"]');
    btn.textContent = '✓ ¡Enviado! 🌿';
    btn.style.background = 'linear-gradient(135deg, #15803d, #22c55e)';
    btn.disabled = true;

    // Chihuahua celebra
    setChiMsg('¡Mensaje enviado! 🎉 ¡Guau!');
    setTimeout(() => { form.reset(); btn.textContent='✿ Enviar mensaje'; btn.style.background=''; btn.disabled=false; }, 3500);
  });
}

/* ═══════════════════════════════════════
   12. PASTO GENERADO
═══════════════════════════════════════ */
(function buildGrass() {
  const container = document.getElementById('grassBlade');
  if (!container) return;
  for (let i = 0; i < 120; i++) {
    const blade = document.createElement('div');
    const h     = 12 + Math.random() * 14;
    const delay = Math.random() * 2;
    Object.assign(blade.style, {
      display:       'inline-block',
      width:         '5px',
      height:        `${h}px`,
      background:    `hsl(${120 + Math.random()*30}, 60%, ${30 + Math.random()*20}%)`,
      borderRadius:  '3px 3px 0 0',
      margin:        '0 2px',
      verticalAlign: 'bottom',
      transformOrigin: 'bottom center',
      animation:     `grassSway ${1.5 + Math.random()}s ${delay}s ease-in-out infinite`,
    });
    container.appendChild(blade);
  }
})();

/* ═══════════════════════════════════════
   13. CHIHUAHUA INTERACTIVO 🐕
═══════════════════════════════════════ */
const chihuahua = document.getElementById('chihuahua');
const chiBubble  = document.getElementById('chiBubble');
const chiMsg     = document.getElementById('chiMsg');
const chiSvg     = document.getElementById('chiSvg');
const chiTail    = document.getElementById('chiTail');
const chiTongue  = document.getElementById('chiTongue');
const chiMouth   = document.getElementById('chiMouth');

const messages = [
  '¡Hola! 👋 Soy Frijol',
  '¡Ven a visitarnos! 🌿',
  '¡El café está listo! ☕',
  '¿Me das una galletita? 🍪',
  '¡Guau guau! 🐾',
  '¡Me encantan las plantas! 🌺',
  '¡Soy el perro más feliz! 💚',
  '¿Ya viste el menú? 🥞',
  '¡Las flores huelen rico! 🌸',
  '¡Mueve el cursor aquí! ✿',
];
let msgIndex = 0;
let bubbleTimeout;
let walkTimeout;
let currentX = 50; // posición % en la pantalla
let isWalking = false;

function setChiMsg(text) {
  chiMsg.textContent = text;
  chiBubble.classList.add('visible');
  clearTimeout(bubbleTimeout);
  bubbleTimeout = setTimeout(() => chiBubble.classList.remove('visible'), 3200);
}

// Clic en el chihuahua
chihuahua.addEventListener('click', (e) => {
  e.stopPropagation();

  // Lengua afuera
  chiTongue.style.opacity = '1';
  chiMouth.setAttribute('d', 'M 63 71 Q 70 74 77 71');
  setTimeout(() => {
    chiTongue.style.opacity = '0';
    chiMouth.setAttribute('d', 'M 63 71 Q 70 77 77 71');
  }, 1400);

  // Menear cola más rápido
  chiTail.style.animation = 'tailWag .25s ease-in-out infinite';
  setTimeout(() => { chiTail.style.animation = ''; }, 1400);

  // Burst de pétalos en su posición
  const rect = chihuahua.getBoundingClientRect();
  spawnBurst(rect.left + rect.width / 2, rect.top + 30);

  // Mensaje
  setChiMsg(messages[msgIndex % messages.length]);
  msgIndex++;
});

// Hacer caminar al chihuahua
function walkChihuahua() {
  if (isWalking) return;
  isWalking = true;

  const zone = document.getElementById('chihuahuaZone');
  if (!zone) { isWalking = false; return; }

  const direction = Math.random() > 0.5 ? 1 : -1;
  const distance  = 10 + Math.random() * 20; // %
  const newX      = Math.max(10, Math.min(85, currentX + direction * distance));

  // Voltear al chihuahua según dirección
  chiSvg.style.transform = direction < 0 ? 'scaleX(-1)' : '';

  chihuahua.classList.add('walking');
  chihuahua.style.left = `${newX}%`;
  currentX = newX;

  setTimeout(() => {
    chihuahua.classList.remove('walking');
    chiSvg.style.transform = '';
    isWalking = false;

    // Mensaje ocasional al caminar
    if (Math.random() > 0.5) {
      const walkMsgs = ['¡Explorando! 🐾','¡Snif snif! 🌿','¡Qué lindo jardín! 🌺'];
      setChiMsg(walkMsgs[Math.floor(Math.random() * walkMsgs.length)]);
    }
  }, 800);
}

// Caminar cada cierto tiempo
function scheduleWalk() {
  const delay = 3000 + Math.random() * 5000;
  walkTimeout = setTimeout(() => {
    walkChihuahua();
    scheduleWalk();
  }, delay);
}

// Parpadeo ojos (simulado con JS)
function blinkEyes() {
  const eyeL = chiSvg?.querySelectorAll('circle');
  // Simplemente hacemos que la chihuahua "guiñe" cambiando opacity
  const blinkStyle = document.createElement('style');
  blinkStyle.id = 'blink-style';
  document.head.appendChild(blinkStyle);

  setInterval(() => {
    if (Math.random() > 0.7) {
      chiSvg.style.filter = 'drop-shadow(0 8px 16px rgba(0,0,0,.4))';
      // simular blink con animate
      chiSvg.animate([
        { transform:'scaleY(1)' },
        { transform:'scaleY(0.92)' },
        { transform:'scaleY(1)' },
      ], { duration:180, easing:'ease-in-out' });
    }
  }, 3000 + Math.random() * 2000);
}

// Auto-mover cola
function autoWagTail() {
  if (!chiTail) return;
  chiTail.style.animation = 'tailWag .6s ease-in-out infinite';
}

// Reaccionar al cursor cuando está cerca
let chiFooterObserved = false;
const footerObserver = new IntersectionObserver((entries) => {
  if (entries[0].isIntersecting && !chiFooterObserved) {
    chiFooterObserved = true;
    autoWagTail();
    blinkEyes();
    scheduleWalk();
    // Saludo inicial
    setTimeout(() => setChiMsg('¡Hola! 👋 Soy Frijol'), 500);
  }
}, { threshold: 0.3 });

const footerEl = document.getElementById('footer');
if (footerEl) footerObserver.observe(footerEl);

// Reaccionar al cursor cerca del chihuahua
document.addEventListener('mousemove', (e) => {
  if (!chihuahua) return;
  const rect = chihuahua.getBoundingClientRect();
  const dist = Math.hypot(e.clientX - (rect.left + rect.width/2), e.clientY - (rect.top + rect.height/2));

  if (dist < 120) {
    chiTail.style.animation = 'tailWag .3s ease-in-out infinite';
    if (!chiBubble.classList.contains('visible') && Math.random() > 0.97) {
      setChiMsg(messages[Math.floor(Math.random() * messages.length)]);
    }
  } else {
    chiTail.style.animation = 'tailWag .7s ease-in-out infinite';
  }
});

// Doble clic = ¡ladrido!
chihuahua.addEventListener('dblclick', () => {
  setChiMsg('¡GUAU GUAU GUAU! 🐶');
  for (let i = 0; i < 3; i++) {
    setTimeout(() => {
      const rect = chihuahua.getBoundingClientRect();
      spawnBurst(rect.left + rect.width/2, rect.top + 20);
    }, i * 150);
  }
});
