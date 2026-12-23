const interest = document.getElementById('interesse');
const whatsapp = document.getElementById('whatsapp');

const goal = document.getElementById('objetivo');
const messages = {
  turmas: 'Gostaria de saber sobre as turmas, horários e valores.',
  treinos: 'Quero conhecer a equipe de treinos. Como faço para participar de uma aula?',
  competicao: 'Tenho interesse na equipe de competição. Quais são os requisitos e como posso conversar com o treinador?',
  professores: 'Quais professores dão as aulas e quais são os horários das turmas?'
};

function updateContactLink() {
  const topic = interest.value ? 'A modalidade que me interessa é ' + interest.value + '. ' : '';
  const message = 'Olá, Sparta! ' + topic + messages[goal.value];
  whatsapp.href = 'https://wa.me/5543996104868?text=' + encodeURIComponent(message);
}

for (const choice of [interest, goal]) choice.addEventListener('change', updateContactLink);
updateContactLink();
window.addEventListener('pageshow', updateContactLink);
document.querySelectorAll('[data-modalidade], [data-goal]').forEach((link) => {
  link.addEventListener('click', () => {
    if (link.dataset.modalidade) interest.value = link.dataset.modalidade;
    if (link.dataset.goal) goal.value = link.dataset.goal;
    updateContactLink();
    const focus = link.dataset.goal ? interest : goal;
    focus.focus({ preventScroll: true });
  });
});

const menuButton = document.querySelector('.menu-toggle');
const navigation = document.getElementById('site-nav');
const header = document.querySelector('.header');
const smallScreen = matchMedia('(max-width: 720px)');
const collapsedMenu = matchMedia('(max-width: 959px)');
const slowScreen = matchMedia('(prefers-reduced-motion: reduce)');

function setMenu(open) {
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
}

menuButton.addEventListener('click', () => setMenu(menuButton.getAttribute('aria-expanded') !== 'true'));
navigation.addEventListener('click', (event) => {
  if (event.target.closest('a') && collapsedMenu.matches) {
    setMenu(false);
    const destination = document.querySelector(event.target.closest('a').hash);
    if (destination) {
      destination.setAttribute('tabindex', '-1');
      destination.focus({ preventScroll: true });
    }
  }
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menuButton.focus();
  }
});
document.addEventListener('click', (event) => {
  if (!header.contains(event.target)) setMenu(false);
});
collapsedMenu.addEventListener('change', () => setMenu(false));

const entry = document.querySelector('.entry');
let entryDuration = 0;
try {
  if (!slowScreen.matches && !sessionStorage.getItem('sparta-entry-seen')) {
    sessionStorage.setItem('sparta-entry-seen', 'true');
    entryDuration = 1360;
    entry.hidden = false;
  }
} catch {
  // A blocked storage provider leaves the main content available immediately.
}

const hero = document.querySelector('.hero');
const video = hero.querySelector('video');
let heroIsVisible = true;
let effectsReady = false;
let hasPlayed = false;

function updateEffects() {
  if (slowScreen.matches) {
    video.pause();
    hero.classList.remove('motion-on');
    video.classList.remove('is-playing');
    return;
  }
  if (!effectsReady || !heroIsVisible || hasPlayed) return;
  hasPlayed = true;

  hero.classList.add('motion-on');
  setTimeout(() => hero.classList.remove('motion-on'), 4750);
  if (navigator.connection?.saveData) return;

  video.muted = true;
  video.src = smallScreen.matches ? video.dataset.mobileSrc : video.dataset.src;
  video.play().catch(() => {});
}

video.addEventListener('playing', () => {
  if (!slowScreen.matches) video.classList.add('is-playing');
});
video.addEventListener('error', () => video.classList.remove('is-playing'));
video.addEventListener('ended', () => video.classList.remove('is-playing'));
slowScreen.addEventListener('change', updateEffects);
function revealHero() {
  entry.hidden = true;
  if (!slowScreen.matches) hero.classList.add('hero-enter');
  setTimeout(() => {
    effectsReady = true;
    updateEffects();
  }, slowScreen.matches ? 0 : 2800);
}
setTimeout(revealHero, entryDuration);

if ('IntersectionObserver' in window) {
  const titleObserver = new IntersectionObserver((entries, observer) => {
    for (const item of entries) {
      if (item.isIntersecting) {
        if (!slowScreen.matches) item.target.classList.add('reveal-title');
        observer.unobserve(item.target);
      }
    }
  }, { threshold: .45 });
  document.querySelectorAll('.discipline-list h3').forEach((title) => titleObserver.observe(title));
  const heroObserver = new IntersectionObserver(([item]) => {
    heroIsVisible = item.isIntersecting;
    updateEffects();
  }, { threshold: .12 });
  heroObserver.observe(hero);
}

const disciplines = [...document.querySelectorAll('.discipline-list details')];
const disciplinePhoto = document.querySelector('.discipline-photo');
let lastPhotoRequest = 0;

async function showDisciplinePhoto(discipline) {
  const previous = disciplinePhoto.lastElementChild;
  const filename = discipline.dataset.photo;
  const request = ++lastPhotoRequest;
  if (previous.getAttribute('src') === filename) return;
  const next = new Image();
  next.alt = discipline.dataset.alt;
  next.src = filename;

  try {
    await next.decode();
  } catch {
    return;
  }
  if (request !== lastPhotoRequest || !discipline.open) return;
  for (const image of disciplinePhoto.querySelectorAll('img')) {
    if (image !== previous) image.remove();
  }
  if (slowScreen.matches) {
    previous.replaceWith(next);
    return;
  }
  previous.setAttribute('aria-hidden', 'true');
  next.classList.add('photo-in');
  disciplinePhoto.append(next);
  setTimeout(() => {
    if (next.isConnected) previous.remove();
  }, 350);
}

for (const discipline of disciplines) {
  discipline.addEventListener('toggle', () => {
    if (!discipline.open) return;
    for (const other of disciplines) {
      if (other !== discipline) other.open = false;
    }
    showDisciplinePhoto(discipline);
  });
}

const mapContainer = document.getElementById('sparta-map');

function loadLocationMap() {
  if (!window.L) return;
  const point = [-23.2935432, -51.1714183];
  const bounds = L.latLngBounds([-23.306, -51.189], [-23.281, -51.154]);
  const map = L.map(mapContainer, {
    scrollWheelZoom: false,
    minZoom: 15,
    maxZoom: 18,
    maxBounds: bounds,
    maxBoundsViscosity: 1,
  }).setView(point, 16);
  const fallback = mapContainer.querySelector('.map-fallback');
  const neighborhood = L.imageOverlay('mapa-londrina.svg', bounds, {
    alt: 'Mapa de ruas no entorno da Sparta Fight Club',
    attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> · <a href="https://openfreemap.org/">OpenFreeMap</a> · <a href="https://openmaptiles.org/">OpenMapTiles</a>',
  });
  map.attributionControl.setPrefix(false);
  neighborhood.once('load', () => { fallback.hidden = true; });
  neighborhood.addTo(map);
  const marker = L.marker(point, {
    title: 'Sparta Fight Club',
    icon: L.divIcon({ className: 'sparta-pin-anchor', html: '<span class="sparta-pin" aria-hidden="true"></span>', iconSize: [24, 24] }),
  });
  marker.addTo(map).bindPopup('<strong>Sparta Fight Club</strong><br>Rua Padre Antônio Vieira, 79');
}

if ('IntersectionObserver' in window) {
  const mapObserver = new IntersectionObserver((items) => {
    if (items.some((item) => item.isIntersecting)) {
      loadLocationMap();
      mapObserver.disconnect();
    }
  }, { rootMargin: '200px' });
  mapObserver.observe(mapContainer);
} else {
  loadLocationMap();
}

const album = document.getElementById('album');
const pictureButtons = [...document.querySelectorAll('[data-picture]')];
const albumPhoto = album.querySelector('img');
const originalPosts = {
  academia: 'DgnFxUCER3U',
  mestre: 'Defsxq6gVuT',
  ensino: 'Decpm25Arlv',
  treino: 'Defsxq6gVuT',
  equipe: 'DgnFxUCER3U',
  atleta: 'DhRLSFOjFM0',
  vitoria: 'DhRLSFOjFM0'
};
let pictureIndex = 0;
function displayPicture(index) {
  pictureIndex = (index + pictureButtons.length) % pictureButtons.length;
  const trigger = pictureButtons[pictureIndex];
  const picture = trigger.querySelector('img');
  albumPhoto.alt = picture.alt;
  albumPhoto.src = picture.src;
  album.querySelector('figcaption').textContent = picture.alt;
  album.querySelector('output').textContent = (pictureIndex + 1) + ' / ' + pictureButtons.length;
  album.querySelector('.instagram-link').href =
    'https://www.instagram.com/p/' + originalPosts[trigger.dataset.picture] + '/';
}
pictureButtons.forEach((button, index) => {
  button.addEventListener('click', () => {
    displayPicture(index);
    album.showModal();
  });
});
album.querySelector('.close-album').addEventListener('click', () => album.close());
album.querySelectorAll('[data-step]').forEach((button) => {
  button.addEventListener('click', () => displayPicture(pictureIndex + Number(button.dataset.step)));
});
album.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowLeft') displayPicture(pictureIndex - 1);
  if (event.key === 'ArrowRight') displayPicture(pictureIndex + 1);
});
album.addEventListener('click', (event) => {
  if (event.target !== album) return;
  const box = album.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right ||
      event.clientY < box.top || event.clientY > box.bottom) album.close();
});
let touchOrigin;
albumPhoto.addEventListener('touchstart', (event) => {
  touchOrigin = event.touches.length === 1 ? event.touches[0] : null;
}, { passive: true });
albumPhoto.addEventListener('touchend', (event) => {
  if (!touchOrigin || !event.changedTouches.length) return;
  const x = touchOrigin.clientX - event.changedTouches[0].clientX;
  const y = touchOrigin.clientY - event.changedTouches[0].clientY;
  if (Math.abs(x) > 50 && Math.abs(x) > 1.5 * Math.abs(y)) displayPicture(pictureIndex + Math.sign(x));
  touchOrigin = null;
}, { passive: true });
