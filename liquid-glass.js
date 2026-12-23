// Liquid glass: bends the page behind an element near its edges, like a thick glass lens.
// An SVG displacement filter is used as the element's backdrop-filter, through the CSS variable
// --glass-refraction (see .liquid-glass in site-header.css).
// Only Chromium can run SVG filters on a backdrop. Other browsers never get the variable and
// keep the frosted glass from the stylesheet.
const canRefractBackdrop = Boolean(
  typeof navigator !== "undefined" &&
  navigator.userAgentData?.brands?.some(({ brand }) => brand === "Chromium")
);

// Draws the lens as a displacement map: red is the horizontal shift, green the vertical, 128 none.
// Returns three slices (top cap, one middle row, bottom cap) so the glass can change height
// without redrawing.
function drawLensSlices(width, radius, bezel) {
  const density = 2; // map pixels per CSS pixel, for smooth curves
  const cap = Math.ceil(radius);
  const height = cap * 2 + 1;
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(width * density);
  canvas.height = height * density;
  const context = canvas.getContext("2d");
  const map = context.createImageData(canvas.width, canvas.height);
  for (let row = 0; row < canvas.height; row++) {
    for (let column = 0; column < canvas.width; column++) {
      const x = (column + 0.5) / density - width / 2;
      const y = (row + 0.5) / density - height / 2;
      // Distance in from the rounded edge, and the direction pointing out through it.
      const cornerX = Math.abs(x) - (width / 2 - radius);
      const cornerY = Math.abs(y) - (height / 2 - radius);
      const outX = Math.max(cornerX, 0);
      const outY = Math.max(cornerY, 0);
      const reach = Math.hypot(outX, outY);
      const depth = radius - reach - Math.min(Math.max(cornerX, cornerY), 0);
      let shiftX = 0;
      let shiftY = 0;
      if (reach > 0 && depth < bezel) {
        // A rounded bevel: steep at the rim, flat where the bezel ends.
        const rim = 1 - Math.max(depth, 0) / bezel;
        const bend = 1 - Math.sqrt(1 - rim * rim);
        shiftX = -Math.sign(x) * (outX / reach) * bend;
        shiftY = -Math.sign(y) * (outY / reach) * bend;
      }
      const index = (row * canvas.width + column) * 4;
      map.data[index] = Math.round(128 + shiftX * 127);
      map.data[index + 1] = Math.round(128 + shiftY * 127);
      map.data[index + 2] = 128;
      map.data[index + 3] = 255;
    }
  }
  context.putImageData(map, 0, 0);
  const slice = (top, rows) => {
    const part = document.createElement("canvas");
    part.width = canvas.width;
    part.height = rows * density;
    part.getContext("2d").drawImage(canvas, 0, -top * density);
    return part.toDataURL();
  };
  return { cap, top: slice(0, cap), middle: slice(cap, 1), bottom: slice(cap + 1, cap) };
}

let glassCount = 0;
let glassDefinitions = null;

// bezel: how far in from the edge the glass bends (px). shift: how far it bends at the rim (px).
function applyLiquidGlass(element, { bezel, shift }) {
  if (!element || !canRefractBackdrop) return;
  const SVG = "http://www.w3.org/2000/svg";
  const create = (parent, name, attributes = {}) => {
    const node = document.createElementNS(SVG, name);
    Object.entries(attributes).forEach(([key, value]) => node.setAttribute(key, value));
    return parent.appendChild(node);
  };
  if (!glassDefinitions) {
    glassDefinitions = create(document.body, "svg", { width: 0, height: 0, "aria-hidden": "true", focusable: "false" });
    glassDefinitions.style.cssText = "position:absolute;width:0;height:0;overflow:hidden;pointer-events:none";
  }
  const id = `liquid-glass-${++glassCount}`;
  const filter = create(glassDefinitions, "filter", {
    id, x: 0, y: 0, filterUnits: "userSpaceOnUse", primitiveUnits: "userSpaceOnUse", "color-interpolation-filters": "sRGB"
  });
  // Neutral gray underneath: anywhere the lens is not drawn stays unbent.
  create(filter, "feFlood", { "flood-color": "rgb(128,128,128)", result: "flat" });
  const slices = ["middle", "top", "bottom"].map(name =>
    create(filter, "feImage", { x: 0, preserveAspectRatio: "none", result: name }));
  const [middle, top, bottom] = slices;
  const merge = create(filter, "feMerge", { result: "lens" });
  ["flat", "middle", "top", "bottom"].forEach(name => create(merge, "feMergeNode", { in: name }));
  create(filter, "feDisplacementMap", {
    in: "SourceGraphic", in2: "lens", scale: shift * 2, xChannelSelector: "R", yChannelSelector: "G"
  });

  let drawnWidth = 0;
  let cap = 0;
  function fit() {
    const width = element.offsetWidth;
    const height = element.offsetHeight;
    if (!width || !height) return; // hidden, such as the language button on phones
    if (width !== drawnWidth) {
      const radius = Math.min(parseFloat(getComputedStyle(element).borderTopLeftRadius) || 0, width / 2, height / 2);
      const lens = drawLensSlices(width, radius, Math.min(bezel, radius));
      cap = lens.cap;
      top.setAttribute("href", lens.top);
      middle.setAttribute("href", lens.middle);
      bottom.setAttribute("href", lens.bottom);
      [filter, ...slices].forEach(node => node.setAttribute("width", width));
      [top, bottom].forEach(node => node.setAttribute("height", cap));
      top.setAttribute("y", 0);
      drawnWidth = width;
    }
    filter.setAttribute("height", height);
    middle.setAttribute("y", Math.min(cap, height - 1));
    middle.setAttribute("height", Math.max(height - cap * 2, 1));
    bottom.setAttribute("y", height - cap);
    element.style.setProperty("--glass-refraction", `url(#${id})`);
  }
  new ResizeObserver(fit).observe(element, { box: "border-box" });
  fit();
}
