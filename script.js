// Warm the browser cache with Works card images once Home is idle.
window.addEventListener('load', () => {
  const idle = window.requestIdleCallback || (callback => setTimeout(callback, 1500));
  idle(async () => {
    try {
      const registry = await loadProjectRegistry();
      const projects = await Promise.all(registry.map(loadProjectContent));
      projects.forEach(project => {
        if (project.thumbnail) new Image().src = project.thumbnail;
      });
    } catch (error) {
      // Prefetch is optional; Works loads everything itself.
    }
  });
});

// Home credential tabs: arrow keys wrap; Home and End jump to the edges.
const credentialTabs = [...document.querySelectorAll('.credential-tab')];

const credentialTabList = document.querySelector('.credential-tabs');
const credentialIndicator = document.createElement('span');
credentialIndicator.className = 'credential-tabs-indicator';
credentialIndicator.setAttribute('aria-hidden', 'true');
credentialTabList?.prepend(credentialIndicator);

// Slide the glass pill under the selected tab (and keep that tab in view if the track scrolls).
function moveCredentialIndicator() {
  const selected = credentialTabs.find(tab => tab.getAttribute('aria-selected') === 'true');
  if (!selected) return;
  credentialIndicator.style.width = `${selected.offsetWidth}px`;
  credentialIndicator.style.transform = `translateX(${selected.offsetLeft}px)`;
}

function selectCredentialTab(selectedTab) {
  credentialTabs.forEach(tab => {
    const selected = tab === selectedTab;
    tab.setAttribute('aria-selected', String(selected));
    tab.tabIndex = selected ? 0 : -1;
    document.getElementById(tab.getAttribute('aria-controls')).hidden = !selected;
  });
  moveCredentialIndicator();
  selectedTab.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
}

if (credentialTabList) {
  moveCredentialIndicator();
  // Re-measure when fonts or the viewport change the tab widths; animate only after the first placement.
  new ResizeObserver(moveCredentialIndicator).observe(credentialTabList);
  document.fonts?.ready.then(moveCredentialIndicator);
  requestAnimationFrame(() => requestAnimationFrame(() => credentialTabList.classList.add('is-animated')));
}

credentialTabs.forEach((tab, index) => {
  tab.addEventListener('click', () => selectCredentialTab(tab));
  tab.addEventListener('keydown', event => {
    let next;
    if (event.key === 'ArrowRight') next = (index + 1) % credentialTabs.length;
    if (event.key === 'ArrowLeft') next = (index - 1 + credentialTabs.length) % credentialTabs.length;
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = credentialTabs.length - 1;
    if (next === undefined) return;
    event.preventDefault();
    selectCredentialTab(credentialTabs[next]);
    credentialTabs[next].focus();
  });
});

// Home profile photo → AR easter egg (phones and tablets only; nothing on the photo hints at it).
// Tapping the photo opens the vending
// machine + snowy mountain scene in the phone's AR viewer: Scene Viewer (Android), AR Quick
// Look (iPhone/iPad, from the .usdz), or WebXR. Desktop never loads any of this.
// The 3D files are made by tools/make-ar-scene.py.
const AR_VIEWER_SCRIPT = 'https://cdn.jsdelivr.net/npm/@google/model-viewer@4.4.0/dist/model-viewer.min.js';

function initProfileAR() {
  const photo = document.querySelector('.homepage .profile-photo');
  if (!photo || !window.matchMedia('(pointer: coarse)').matches) return;

  const script = document.createElement('script');
  script.type = 'module';
  script.src = AR_VIEWER_SCRIPT;
  script.crossOrigin = 'anonymous';
  document.head.appendChild(script);

  // Kept invisible until an AR session actually starts (WebXR draws inside this element).
  const viewer = document.createElement('model-viewer');
  viewer.className = 'profile-ar-viewer';
  viewer.setAttribute('src', 'assets/models/vending-snow.glb');
  viewer.setAttribute('ios-src', 'assets/models/vending-snow.usdz');
  viewer.setAttribute('ar', '');
  viewer.setAttribute('ar-modes', 'scene-viewer quick-look webxr');
  viewer.setAttribute('ar-placement', 'floor');
  viewer.setAttribute('ar-scale', 'auto');
  viewer.setAttribute('loading', 'eager');
  viewer.setAttribute('alt', siteText('눈 덮인 산 앞의 자판기 3D 모델', 'A vending machine in front of snowy mountains'));
  viewer.setAttribute('aria-hidden', 'true');
  viewer.addEventListener('ar-status', event => {
    viewer.classList.toggle('is-presenting', event.detail.status === 'session-started');
  });
  document.body.appendChild(viewer);

  // Wrap the photo in a button only once the device can really open AR. No visible badge:
  // it looks the same as before, and only screen readers announce it as a button.
  function enableTrigger() {
    if (!viewer.canActivateAR || photo.closest('.profile-ar-trigger')) return;
    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'profile-ar-trigger';
    trigger.setAttribute('aria-label', siteText('AR로 자판기와 설산 보기', 'View the vending machine and snowy mountains in AR'));
    photo.replaceWith(trigger);
    trigger.append(photo);
    trigger.addEventListener('click', () => viewer.activateAR());
  }
  customElements.whenDefined('model-viewer').then(() => {
    enableTrigger();
    viewer.addEventListener('load', enableTrigger);
  });
}

if (document.readyState === 'complete') initProfileAR();
else window.addEventListener('load', initProfileAR, { once: true });

// Home buttons sink while pressed. A quick tap still shows the whole press, which :active would cut short.
function initPressEffect(button) {
  const minimum = 130; // ms
  let pressedAt = 0;
  let timer;
  const release = () => {
    clearTimeout(timer);
    timer = setTimeout(() => button.classList.remove('is-pressed'), Math.max(minimum - (performance.now() - pressedAt), 0));
  };
  button.addEventListener('pointerdown', event => {
    if (event.button !== 0) return;
    clearTimeout(timer);
    pressedAt = performance.now();
    button.classList.add('is-pressed');
  });
  ['pointerup', 'pointercancel', 'pointerleave', 'dragend'].forEach(type => button.addEventListener(type, release));
  // Coming back with the browser's back button must not show a button still pressed.
  window.addEventListener('pageshow', () => button.classList.remove('is-pressed'));
}
document.querySelectorAll('.home-action').forEach(button => {
  applyLiquidGlass(button, { bezel: 20, shift: 24 });
  initPressEffect(button);
});
