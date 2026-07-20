const photoFiles = Array.from({ length: 33 }, (_, index) => `${String(index + 1).padStart(2, '0')}.jpg`);

function createHeart() {
  const field = document.querySelector('#heartField');
  for (let index = 0; index < 320; index += 1) {
    const angle = Math.random() * Math.PI * 2;
    const distance = Math.sqrt(Math.random()) * 1.02;
    const x = 16 * Math.sin(angle) ** 3;
    const y = -(13 * Math.cos(angle) - 5 * Math.cos(2 * angle) - 2 * Math.cos(3 * angle) - Math.cos(4 * angle));
    const dot = document.createElement('i');
    dot.className = 'dot';
    dot.style.left = `${50 + x * distance * 2.8}%`;
    dot.style.top = `${47 + y * distance * 2.65}%`;
    dot.style.opacity = `${0.32 + Math.random() * 0.68}`;
    dot.dataset.scatterX = `${(Math.random() - .5) * 190}`;
    dot.dataset.scatterY = `${(Math.random() - .5) * 190}`;
    field.append(dot);
  }
}

function createPhotos() {
  const cloud = document.querySelector('#photoCloud');
  photoFiles.slice(0, 4).forEach((file, index) => {
    const frame = document.createElement('button');
    frame.type = 'button';
    frame.className = 'photo';
    if (index === 1 || index === 2) frame.classList.add('photo--heart');
    frame.setAttribute('aria-label', `Открыть воспоминание ${index + 1}`);
    frame.innerHTML = `<img loading="lazy" src="assets/photos/${file}" alt="Наш момент ${index + 1}">`;
    frame.addEventListener('click', () => openMemoryViewer(index));
    cloud.append(frame);
  });
}

let activeMemory = 0;
let touchStartX = 0;

function showMemory(index) {
  activeMemory = (index + photoFiles.length) % photoFiles.length;
  const image = document.querySelector('#memoryPhoto img');
  const frame = document.querySelector('#memoryPhoto');
  frame.classList.add('is-switching');
  setTimeout(() => {
    image.src = `assets/photos/${photoFiles[activeMemory]}`;
    image.alt = `Наше воспоминание ${activeMemory + 1}`;
    document.querySelector('#memoryCurrent').textContent = String(activeMemory + 1).padStart(2, '0');
    document.querySelector('#memoryProgress').style.width = `${((activeMemory + 1) / photoFiles.length) * 100}%`;
    frame.classList.remove('is-switching');
  }, 170);
}

function openMemoryViewer(index = 0) {
  const viewer = document.querySelector('#memoryViewer');
  viewer.classList.add('is-visible');
  viewer.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
  showMemory(index);
}

function setupMemoryViewer() {
  const viewer = document.querySelector('#memoryViewer');
  const close = () => { viewer.classList.remove('is-visible'); viewer.setAttribute('aria-hidden', 'true'); document.body.style.overflow = ''; };
  document.querySelector('#memoryOpen').addEventListener('click', () => openMemoryViewer());
  document.querySelector('#memoryClose').addEventListener('click', close);
  document.querySelector('#memoryNext').addEventListener('click', () => showMemory(activeMemory + 1));
  document.querySelector('#memoryPrevious').addEventListener('click', () => showMemory(activeMemory - 1));
  document.querySelectorAll('.gallery-photo').forEach((photo, index) => {
    photo.tabIndex = 0;
    photo.setAttribute('role', 'button');
    photo.setAttribute('aria-label', `Открыть воспоминание ${index + 1}`);
    photo.addEventListener('click', () => openMemoryViewer(index));
  });
  viewer.addEventListener('click', (event) => { if (event.target === viewer) close(); });
  viewer.addEventListener('touchstart', (event) => { touchStartX = event.changedTouches[0].screenX; }, { passive: true });
  viewer.addEventListener('touchend', (event) => {
    const distance = event.changedTouches[0].screenX - touchStartX;
    if (Math.abs(distance) > 42) showMemory(activeMemory + (distance < 0 ? 1 : -1));
  }, { passive: true });
}

function createParticles() {
  const holder = document.querySelector('#particles');
  for (let index = 0; index < 52; index += 1) {
    const particle = document.createElement('span');
    particle.style.left = `${Math.random() * 100}%`;
    particle.style.bottom = `${Math.random() * 45}%`;
    particle.style.setProperty('--duration', `${6 + Math.random() * 8}s`);
    particle.style.animationDelay = `${-Math.random() * 11}s`;
    holder.append(particle);
  }
}

function createAmbientParticles() {
  document.querySelectorAll('.intro, .years, .gratitude, .honest, .love-note, .finale').forEach((scene) => {
    for (let index = 0; index < 13; index += 1) {
      const dot = document.createElement('i');
      dot.className = 'ambient-dot';
      dot.style.left = `${Math.random() * 100}%`;
      dot.style.bottom = `${-10 + Math.random() * 45}%`;
      dot.style.setProperty('--size', `${1 + Math.random() * 3}px`);
      dot.style.setProperty('--duration', `${10 + Math.random() * 14}s`);
      dot.style.setProperty('--delay', `${-Math.random() * 16}s`);
      dot.style.setProperty('--drift', `${(Math.random() - .5) * 90}px`);
      scene.append(dot);
    }
  });
}

function setupHeartScroll() {
  const scene = document.querySelector('.heartbeat');
  const heart = document.querySelector('#heartField');
  const dots = [...heart.querySelectorAll('.dot')];
  let frame;
  const update = () => {
    const rect = scene.getBoundingClientRect();
    const progress = Math.max(0, Math.min(1, (window.innerHeight - rect.top) / (window.innerHeight + rect.height)));
    const pulse = Math.sin(progress * Math.PI);
    heart.style.transform = `scale(${.84 + pulse * .24}) rotate(${(progress - .5) * 8}deg)`;
    dots.forEach((dot, index) => {
      const wave = Math.sin(progress * Math.PI * 2 + index * .18) * 5;
      const spread = Math.abs(progress - .5) * .72;
      dot.style.transform = `translate(${Number(dot.dataset.scatterX) * spread}px, ${Number(dot.dataset.scatterY) * spread + wave}px)`;
      dot.style.opacity = `${.36 + pulse * .64}`;
    });
    frame = undefined;
  };
  window.addEventListener('scroll', () => { if (!frame) frame = requestAnimationFrame(update); }, { passive: true });
  update();
}

function setupStoryProgress() {
  const scenes = [...document.querySelectorAll('main > .scene')];
  const steps = [...document.querySelectorAll('.story-progress span')];
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const index = scenes.indexOf(entry.target);
      steps.forEach((step, stepIndex) => step.classList.toggle('is-active', stepIndex <= index));
    });
  }, { threshold: .56 });
  scenes.forEach((scene) => observer.observe(scene));
}

function setupGalleryParallax() {
  const gallery = document.querySelector('.gallery-scene');
  let frame;
  const update = () => {
    const rect = gallery.getBoundingClientRect();
    const offset = Math.max(-1, Math.min(1, (rect.top + rect.height / 2 - window.innerHeight / 2) / window.innerHeight));
    gallery.style.setProperty('--gallery-one-shift', `${offset * 34}px`);
    gallery.style.setProperty('--gallery-two-shift', `${offset * -28}px`);
    frame = undefined;
  };
  window.addEventListener('scroll', () => { if (!frame) frame = requestAnimationFrame(update); }, { passive: true });
  update();
}

function setupReveal() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => { if (entry.isIntersecting) entry.target.classList.add('is-visible'); });
  }, { threshold: .16 });
  document.querySelectorAll('.reveal').forEach((element) => observer.observe(element));
}

function setupSound() {
  const button = document.querySelector('#soundToggle');
  const music = document.querySelector('#music');
  button.addEventListener('click', async () => {
    if (music.paused) { await music.play().catch(() => {}); button.classList.add('is-playing'); button.lastElementChild.innerHTML = 'Музыка играет <b>♥</b>'; }
    else { music.pause(); button.classList.remove('is-playing'); button.lastElementChild.innerHTML = 'Включить музыку <b>♥</b>'; }
  });
}

function setupFinale() {
  const heart = document.querySelector('#finalHeart');
  const lastFrame = document.querySelector('#lastFrame');
  heart.addEventListener('click', () => heart.classList.add('is-burst'));
  document.querySelector('#again').addEventListener('click', () => { lastFrame.classList.add('is-visible'); lastFrame.setAttribute('aria-hidden', 'false'); });
  const returnToStart = () => {
    lastFrame.classList.remove('is-visible');
    lastFrame.setAttribute('aria-hidden', 'true');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  document.querySelector('#returnTop').addEventListener('click', returnToStart);
  document.querySelector('#lastFrameReturn').addEventListener('click', returnToStart);
}

function setupGlow() {
  const glow = document.querySelector('.cursor-glow');
  window.addEventListener('pointermove', (event) => { glow.style.left = `${event.clientX}px`; glow.style.top = `${event.clientY}px`; }, { passive: true });
}

createHeart(); createPhotos(); createParticles(); createAmbientParticles(); setupReveal(); setupSound(); setupFinale(); setupGlow(); setupHeartScroll(); setupMemoryViewer(); setupStoryProgress(); setupGalleryParallax();
window.addEventListener('load', () => setTimeout(() => document.querySelector('#loader').classList.add('is-gone'), 2800));
