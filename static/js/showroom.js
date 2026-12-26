const section = document.querySelector('#sequences');
const pairs = JSON.parse(section.querySelector('#grasp-pairs').textContent);
const shuffle = section.querySelector('.shuffle');
const hint = section.querySelector('.drag-hint');
const base = new URL('../grasps/', import.meta.url);

function setupPreview(card) {
  const embodiment = card.dataset.hand;
  const orbit = card.querySelector('.orbit');
  const caption = card.querySelector('.open-sequence');
  const hand = caption.querySelector('strong').textContent;
  const poster = orbit.querySelector('img');
  const canvas = orbit.querySelector('canvas');
  const timeline = card.querySelector('.timeline');
  let id, view, clock, player, request, visible = false;

  async function load() {
    if (!visible || request) return;
    const current = request = new AbortController();
    try {
      const { createPlayer } = await import('./grasp-viewer.js');
      if (current.signal.aborted) return;
      player ??= createPlayer(card);
      await player.load(new URL(id + '.glb', base), view, current.signal, clock);
      if (current.signal.aborted) return;
      canvas.hidden = timeline.hidden = hint.hidden = false;
      poster.hidden = true;
      orbit.title = 'Drag to rotate · Click to open the full sequence';
      player.setVisible(visible);
    } catch (error) {
      // Keep the poster and gallery links usable without WebGL or Three.js.
      if (!current.signal.aborted) console.warn('3D preview unavailable', error);
    }
  }

  function select(pair, playbackClock) {
    request?.abort();
    request = null;
    player?.clear();
    const { object, name, clips } = pair;
    const clip = clips[embodiment];
    const episode = clip.episode;
    id = [embodiment, object, episode].join('-');
    view = clip.view;
    clock = playbackClock;
    const url = new URL('../../gallery.html', import.meta.url);
    url.hash = new URLSearchParams({ object, embodiment, episode });
    caption.href = orbit.href = url;
    caption.querySelector('small').textContent = name;
    orbit.title = 'Open the full sequence';
    orbit.setAttribute('aria-label', hand + ' grasping ' + name + '. Open the full sequence.');
    canvas.hidden = timeline.hidden = true;
    poster.hidden = false;
    poster.src = new URL(id + '.webp', base);
    load();
  }

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    player?.setVisible(visible);
    if (visible) load();
  }).observe(orbit);
  return select;
}

// Select the whole paired trial once, including cards still below the fold.
const previews = Array.from(section.querySelectorAll('.stage'), setupPreview);
const remaining = new Set();
let current;
function shufflePairs() {
  // Show every object once per round without repeating at the round boundary.
  if (!remaining.size) pairs.forEach(pair => remaining.add(pair));
  const choices = [...remaining].filter(pair => pair !== current);
  current = choices[Math.floor(Math.random() * choices.length)];
  remaining.delete(current);
  const clock = {};
  for (const select of previews) select(current, clock);
}

shufflePairs();
shuffle.hidden = pairs.length < 2;
shuffle.addEventListener('click', shufflePairs);

// The nine linked posters remain usable without WebGL or autoplay.
const grid = document.querySelector('.grasp-grid');
const playback = grid.querySelector('.playback');
const names = Object.fromEntries([...section.querySelectorAll('.stage')].map(card =>
  [card.dataset.hand, card.querySelector('strong').textContent]));
let highlights, starting = false, onScreen = false;
async function startHighlights() {
  if (starting) return;
  starting = true;
  playback.hidden = true;
  try {
    const {createGrid} = await import('./grasp-grid.js');
    highlights = createGrid(grid, pairs, names);
    highlights.setVisible(onScreen);
    await highlights.start();
  } catch (error) {
    console.warn('Grasp animation unavailable', error);
  }
}
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (reducedMotion) {
  playback.hidden = false;
  playback.textContent = '▶';
  playback.setAttribute('aria-label', 'Play grasp animation');
  playback.addEventListener('click', startHighlights, {once: true});
}
new IntersectionObserver(([entry]) => {
  onScreen = entry.isIntersecting;
  highlights?.setVisible(onScreen);
  if (onScreen && !reducedMotion) startHighlights();
}).observe(grid);
