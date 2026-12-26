import * as T from 'three';
import { loadGrasp } from './grasp-viewer.js';

const pick = items => items[Math.floor(Math.random() * items.length)];
const period = 8; // Four seconds forward, then back to the starting pose.
const interval = period / 3;

export function createGrid(grid, pairs, hands) {
  const canvas = grid.querySelector('canvas');
  const button = grid.querySelector('.playback');
  const renderer = new T.WebGLRenderer({canvas, antialias: true});
  const camera = new T.OrthographicCamera(-4/7, 4/7, 4/7, -4/7, .01, 10);
  const direction = new T.Vector3(0, .32, -1).normalize();
  const side = Math.min(360, Math.ceil(grid.clientWidth * Math.max(1.5, devicePixelRatio) / 3));
  renderer.setSize(side * 3, side * 3, false);
  renderer.setClearColor(0xffffff);
  renderer.setScissorTest(true);

  const tiles = [...grid.querySelectorAll('a')].map((link, i) => {
    const row = Math.floor(i / 3);
    const tile = {link, row, col: i % 3, changed: 0, delay: 0, hover: false, pressed: false};
    link.addEventListener('pointerenter', e => { tile.hover = e.pointerType === 'mouse'; });
    link.addEventListener('pointerdown', () => { tile.pressed = true; });
    link.addEventListener('pointerup', () => { tile.pressed = false; });
    link.addEventListener('pointercancel', () => { tile.pressed = false; });
    link.addEventListener('pointerleave', () => { tile.hover = tile.pressed = false; });
    return tile;
  });

  async function prepare(pair, hand) {
    const {episode, view} = pair.clips[hand];
    const id = [hand, pair.object, episode].join('-');
    const url = new URL('../grasps/' + id + '.glb', import.meta.url);
    const model = await loadGrasp(url, view);
    return {pair, hand, episode, model};
  }

  function show(tile, clip) {
    const {link} = tile;
    const {hand, pair, episode} = clip;
    tile.clip = clip;
    tile.changed = elapsed;
    link.hash = new URLSearchParams({object: pair.object, embodiment: hand, episode});
    link.dataset.hand = hand;
    link.dataset.object = pair.object;
    link.setAttribute('aria-label', hands[hand] + ' · ' + pair.name + ' — Open sequence');
    link.querySelector('span').textContent = hands[hand] + ' ↗';
  }

  // A row reaches its starting pose every eight seconds. Stagger the rows
  // and prepare each change one beat ahead.
  let elapsed = 0, beat = 1, upcoming, comparison;
  const recent = [];
  function unlocked(tile) {
    return !tile.hover && !tile.pressed && tile.link !== document.activeElement;
  }

  function nextHand(tile, group) {
    const hand = tile.clip.hand;
    // Keep the last example of each hand when changing individual tiles.
    if (!tiles.some(t => t !== tile && t.clip.hand === hand)) return hand;
    return pick(Object.keys(hands).filter(h => !group.some(t => t.clip.hand === h)));
  }

  function plan() {
    const row = (beat - 1) % 3;
    const group = tiles.filter(tile => tile.row === row);
    const finish = comparison?.row === row;
    const compare = beat % 7 === 4 && !comparison && group.every(unlocked);
    // Break age ties diagonally. A skipped tile stays first in line after hover.
    const order = tile => (tile.col - row + 3) % 3;
    const oldest = group.filter(unlocked).sort((a, b) =>
      a.changed - b.changed || order(a) - order(b))[0];
    if (!oldest || (finish && !group.every(unlocked))) { upcoming = {}; return; }
    const targets = compare || finish ? group : [oldest];
    const lineup = finish ? comparison.hands : compare
      ? ['human', pick(['allegro_v5', 'inspire_f1']), pick(['inspire_dftp', 'robotiq_2f85'])]
      : [nextHand(oldest, group)];
    // After a comparison keep the original hand lineup but pick fresh objects.
    const used = new Set(tiles.map(tile => tile.clip.pair));
    const pool = pairs.filter(pair => !used.has(pair) && !recent.includes(pair));
    const shared = compare && pick(pool);
    const change = upcoming = {group: targets, compare, finish};
    const requests = lineup.map(hand => {
      const pair = shared || pool.splice(Math.floor(Math.random() * pool.length), 1)[0];
      return prepare(pair, hand);
    });
    Promise.allSettled(requests).then(results => {
      if (change !== upcoming || results.some(result => result.status === 'rejected')) {
        for (const result of results) result.value?.model.dispose();
        return;
      }
      change.clips = results.map(result => result.value);
    });
  }

  function advance() {
    const {group, clips, compare, finish} = upcoming;
    // Never change the link under a pointer or keyboard focus.
    if (clips && group.every(t => unlocked(t) && !t.delay)) {
      if (compare) comparison = {row: group[0].row, hands: group.map(t => t.clip.hand)};
      if (finish) comparison = null;
      recent.push(...new Set(group.map(t => t.clip.pair)));
      if (recent.length > 6) recent.splice(0, recent.length - 6);
      group.forEach(t => t.clip.model.dispose());
      group.forEach((tile, i) => show(tile, clips[i]));
    } else {
      clips?.forEach(clip => clip.model.dispose());
    }
    beat++;
    plan();
  }

  function draw(dt) {
    elapsed += dt;
    if (elapsed >= beat * interval) advance();
    for (const tile of tiles) {
      const {row, col, clip} = tile;
      // Ease back into the shared clock after a slow-motion hover.
      tile.delay = tile.hover ? (tile.delay + dt * .68) % period : Math.max(0, tile.delay - dt * .6);
      const phase = (elapsed - (row + 1) * interval - tile.delay + 2 * period) % period;
      const progress = 1 - Math.abs(phase / (period / 2) - 1);
      renderer.setViewport(col * side, (2 - row) * side, side, side);
      renderer.setScissor(col * side, (2 - row) * side, side, side);
      camera.zoom = 1 / clip.model.height;
      camera.updateProjectionMatrix();
      clip.model.draw(renderer, camera, direction, progress * (clip.model.duration - .001));
    }
  }

  let frame, last, ready = false, visible = false, playing = true;
  function tick(now) {
    if (now - last >= 1000 / 30 - 1) {
      draw(Math.min((now - last) / 1000, .15));
      last = now;
    }
    frame = requestAnimationFrame(tick);
  }
  function update() {
    cancelAnimationFrame(frame);
    if (ready && visible && playing && !document.hidden) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }
  function toggle() {
    playing = !playing;
    button.setAttribute('aria-label', playing ? 'Pause grasp animation' : 'Play grasp animation');
    button.textContent = playing ? 'Ⅱ' : '▶';
    update();
  }

  async function start() {
    const clips = await Promise.all(tiles.map(({link}) =>
      prepare(pairs.find(p => p.object === link.dataset.object), link.dataset.hand)));
    tiles.forEach((tile, i) => show(tile, clips[i]));
    plan();
    draw(0);
    ready = true;
    canvas.hidden = false;
    grid.classList.add('animated');
    button.hidden = false;
    button.textContent = 'Ⅱ';
    button.setAttribute('aria-label', 'Pause grasp animation');
    button.addEventListener('click', toggle);
    document.addEventListener('visibilitychange', update);
    update();
  }
  return {start, setVisible(value) { visible = value; update(); }};
}
