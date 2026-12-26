import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
export async function loadGrasp(url, view, signal) {
  const response = await fetch(url, {signal});
  if (!response.ok) throw new Error('Clip failed to load (' + response.status + ')');
  const {scene, animations} = await loader.parseAsync(await response.arrayBuffer(), '');
  if (signal?.aborted) {
    dispose(scene);
    return;
  }
  view = view.map(Number);
  if (!view.every(Number.isFinite) || view.length !== 8 || view[3] <= 0) {
    dispose(scene);
    throw new Error('Invalid grasp view');
  }
  // One fixed rotation per clip aligns the initial object pose. Apply it to
  // the entire capture so the hand, object and their motion stay together.
  const alignment = new T.Quaternion().fromArray(view, 4).normalize();
  for (const node of scene.children) node.applyQuaternion(alignment);
  const mixer = new T.AnimationMixer(scene);
  for (const clip of animations) mixer.clipAction(clip).play();
  const duration = Math.max(...animations.map(clip => clip.duration));
  const hand = scene.getObjectByName('human_hand');
  const object = scene.getObjectByName('object');
  scene.traverse(mesh => {
    if (!mesh.isMesh) return;
    mesh.frustumCulled = false;
    mesh.geometry.computeVertexNormals();
    mesh.material.flatShading = false;
    mesh.material.side = T.DoubleSide;
  });
  // MANO vertices change on every frame. Blend the two active poses on the CPU
  // to avoid allocating a large morph texture and keep the surface normals current.
  const base = hand?.geometry.attributes.position;
  const poses = hand?.geometry.morphAttributes.position;
  if (hand) {
    const g = new T.BufferGeometry();
    g.setIndex(hand.geometry.index);
    g.setAttribute('position',new T.BufferAttribute(new Float32Array(base.count * 3),3));
    hand.geometry = g;
  }
  function pose(time) {
    mixer.setTime(time);
    if (hand) {
      const p = hand.geometry.attributes.position;
      for (let i=0; i<p.count; i++) p.setXYZ(i,base.getX(i),base.getY(i),base.getZ(i));
      hand.morphTargetInfluences.forEach((weight,k) => {
        if (!weight) return;
        const delta = poses[k];
        for (let i=0; i<p.count; i++) p.setXYZ(i, p.getX(i)+weight*delta.getX(i), p.getY(i)+weight*delta.getY(i), p.getZ(i)+weight*delta.getZ(i));
      });
      p.needsUpdate = true;
      hand.geometry.computeVertexNormals();
    }
    scene.updateMatrixWorld(true);
  }
  scene.add(new T.HemisphereLight(0xfffaf6,0xe3e9f7,1.55));
  for (const [x,y,z,power] of [[-2,4,-3,2.35],[2,1,-1,.9],[1,2,2,1.65]]) {
    const light = new T.DirectionalLight(0xffffff,power);
    light.position.set(x,y,z);
    scene.add(light);
  }
  const offset = new T.Vector3().fromArray(view);
  const bounds = new T.Box3();
  const center = new T.Vector3();
  function draw(renderer, camera, direction, time) {
    pose(time);
    // Follow part of the object's travel to keep both the approach and lift in view.
    bounds.setFromObject(object).getCenter(center).multiplyScalar(.65).add(offset);
    camera.position.copy(center).addScaledVector(direction, 2);
    camera.lookAt(center);
    renderer.render(scene, camera);
  }
  return {draw, duration, height: view[3], dispose: () => dispose(scene)};
}

function dispose(scene) {
  scene.traverse(mesh => {
    if (!mesh.isMesh) return;
    mesh.geometry.dispose();
    mesh.material.dispose();
  });
}

export function createPlayer(card) {
  const canvas = card.querySelector('canvas');
  const link = card.querySelector('.orbit');
  const button = card.querySelector('.timeline button');
  const scrub = card.querySelector('input');
  const renderer = new T.WebGLRenderer({canvas, antialias: true, alpha: true});
  const camera = new T.OrthographicCamera(-4/7, 4/7, .5, -.5, .01, 10);
  const direction = new T.Vector3();
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let model, time, playing, visible, frame, lastTime, origin;
  let azimuth, elevation;
  function draw() {
    if (!model) return;
    direction.set(Math.sin(azimuth), Math.tan(elevation), -Math.cos(azimuth)).normalize();
    model.draw(renderer, camera, direction, time);
    scrub.value = time;
    scrub.style.setProperty('--progress', (time / model.duration * 100) + '%');
  }
  function tick(now) {
    if (now - lastTime >= 1000 / 30 - 1) {
      time = ((now - origin) / 1000) % model.duration;
      lastTime = now;
      draw();
    }
    frame = requestAnimationFrame(tick);
  }
  function updatePlayback() {
    cancelAnimationFrame(frame);
    if (!model) return;
    button.dataset.playing = playing;
    button.setAttribute('aria-label', playing ? 'Pause sequence' : 'Play sequence');
    if (playing && visible && !document.hidden) {
      lastTime = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }
  function resetView() {
    azimuth = 0;
    elevation = Math.atan(.32);
    draw();
  }
  function rotate(dx, dy) {
    azimuth += dx;
    elevation = T.MathUtils.clamp(elevation + dy, -1.4, 1.4);
    draw();
  }
  // Native link dragging cancels pointer capture partway through an orbit.
  link.addEventListener('dragstart', event => event.preventDefault());
  let drag, moved;
  canvas.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    if (event.pointerType === 'mouse') event.preventDefault();
    moved = false;
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY };
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove', event => {
    if (drag?.id !== event.pointerId) return;
    const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
    if (!moved && Math.hypot(dx, dy) < 5) return;
    moved = true;
    drag.x = event.clientX;
    drag.y = event.clientY;
    rotate(dx * .012, dy * .012);
  });
  function endDrag(event) {
    if (drag?.id === event.pointerId) drag = null;
  }
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);
  canvas.addEventListener('lostpointercapture', endDrag);
  link.addEventListener('click', event => {
    if (moved && event.detail) event.preventDefault();
  });
  link.addEventListener('keydown', event => {
    const step = {ArrowLeft: [-.2,0], ArrowRight: [.2,0], ArrowUp: [0,.2], ArrowDown: [0,-.2]}[event.key];
    if (!step || !model) return;
    event.preventDefault();
    rotate(...step);
  });
  card.querySelector('.reset-view').addEventListener('click', resetView);
  button.addEventListener('click', () => {
    playing = !playing;
    if (playing) origin = performance.now() - time * 1000;
    updatePlayback();
  });
  scrub.addEventListener('input', () => {
    playing = false;
    time = Number(scrub.value);
    updatePlayback();
    draw();
  });
  document.addEventListener('visibilitychange', updatePlayback);
  const resize = new ResizeObserver(() => {
    if (!link.clientWidth) return;
    const width = Math.min(900, link.clientWidth * Math.min(2, devicePixelRatio));
    const aspect = link.clientWidth / link.clientHeight;
    renderer.setSize(width, width / aspect, false);
    camera.right = Math.max(4/7, aspect/2);
    camera.left = -camera.right;
    camera.top = camera.right / aspect;
    camera.bottom = -camera.top;
    camera.updateProjectionMatrix();
    draw();
  });
  resize.observe(link);

  return {
    setVisible(value) { visible = value; updatePlayback(); },
    clear() {
      cancelAnimationFrame(frame);
      model?.dispose();
      model = null;
      drag = null;
      moved = false;
    },
    async load(url, view, signal, clock) {
      const loaded = await loadGrasp(url, view, signal);
      if (signal.aborted) { loaded?.dispose(); return; }
      model = loaded;
      camera.zoom = 1/model.height;
      camera.updateProjectionMatrix();
      // Start the paired trial when its first visible clip is ready.
      clock.start ??= performance.now();
      origin = clock.start;
      time = 0;
      scrub.max = model.duration - .01;
      playing = !reduced.matches;
      resetView();
    }
  };
}
