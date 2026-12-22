const menu = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#navigation');
function toggleMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  navigation.classList.toggle('open', open);
}
menu.addEventListener('click', () => toggleMenu(!navigation.classList.contains('open')));
navigation.addEventListener('click', () => toggleMenu(false));
document.addEventListener('click', event => {
  if (navigation.classList.contains('open') && !menu.contains(event.target)) toggleMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && navigation.classList.contains('open')) {
    toggleMenu(false);
    menu.focus();
  }
});

if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
  document.querySelectorAll('video[autoplay]').forEach(video => {
    video.autoplay = false;
    video.pause();
  });
}

const playback = document.querySelector('.playback');
if (playback) {
  const video = playback.previousElementSibling;
  function updateButton() {
    playback.setAttribute('aria-label', video.paused ? 'Play grasp animation' : 'Pause grasp animation');
    playback.textContent = video.paused ? '▶' : 'Ⅱ';
  }
  playback.addEventListener('click', () => video.paused ? video.play() : video.pause());
  video.addEventListener('play', updateButton);
  video.addEventListener('pause', updateButton);
  updateButton();
  playback.hidden = false;
}

const copy = document.querySelector('.citation button');
if (copy && navigator.clipboard) {
  copy.hidden = false;
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(document.querySelector('.citation code').textContent);
      copy.textContent = 'Copied';
    } catch {
      copy.textContent = 'Select the citation to copy it manually';
    }
    setTimeout(() => { copy.textContent = 'Copy'; }, 2500);
  });
}

const viewer = document.querySelector('dialog');
if (viewer?.showModal) {
  const image = viewer.querySelector('img');
  const zoom = viewer.querySelector('.zoom');
  const panel = viewer.querySelector('.figure-scroll');
  function setZoom(expanded) {
    panel.classList.toggle('expanded', expanded);
    zoom.textContent = expanded ? 'Fit image' : 'Zoom in';
    panel.scrollTo(0, 0);
  }
  function toggleZoom() {
    setZoom(!panel.classList.contains('expanded'));
  }
  zoom.addEventListener('click', toggleZoom);
  image.addEventListener('click', toggleZoom);
  document.querySelectorAll('.enlarge').forEach(link => {
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      image.src = link.href;
      image.alt = link.querySelector('img').alt;
      viewer.querySelector('a').href = link.href;
      setZoom(false);
      viewer.showModal();
    });
  });
  viewer.addEventListener('click', event => {
    if (event.target === viewer) viewer.close();
  });
}

const filters = document.querySelector('.study-filters');
if (filters) {
  const cards = document.querySelectorAll('.study-card');
  const buttons = filters.querySelectorAll('button');
  filters.hidden = false;
  buttons.forEach(button => {
    button.addEventListener('click', () => {
      buttons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
      const type = button.dataset.filter;
      cards.forEach(card => {
        card.hidden = type !== 'All' && card.dataset.type !== type;
      });
    });
  });
}
