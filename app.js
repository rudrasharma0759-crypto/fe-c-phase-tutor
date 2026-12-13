// --- 1. INTERACTIVE 3D & 2D-VIEW THREE.JS ENGINE ---
const container = document.getElementById('canvas-panel');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0f172a);

let is2DMode = false;
const camera = new THREE.PerspectiveCamera(45, container.clientWidth / container.clientHeight, 0.1, 1000);
camera.position.set(0, 2, 16);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(container.clientWidth, container.clientHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
container.appendChild(renderer.domElement);

const controls = new THREE.OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;

// Lighting
scene.add(new THREE.AmbientLight(0xffffff, 0.75));
const dirLight = new THREE.DirectionalLight(0xffffff, 0.9);
dirLight.position.set(8, 14, 12);
scene.add(dirLight);

const FLOOR_Y = -4.5;
const grid = new THREE.GridHelper(18, 18, 0x334155, 0x1e293b);
grid.position.y = FLOOR_Y;
scene.add(grid);

let activeMeshes = [];   // Clickable 3D phase/bar meshes
let sceneDecor = [];     // Non-clickable labels, wireframes, axes

function clearSceneObjects() {
  activeMeshes.forEach(mesh => {
    scene.remove(mesh);
    if (mesh.geometry) mesh.geometry.dispose();
    if (mesh.material) mesh.material.dispose();
  });
  activeMeshes = [];

  sceneDecor.forEach(obj => {
    scene.remove(obj);
    if (obj.geometry) obj.geometry.dispose();
    if (obj.material) {
      if (obj.material.map) obj.material.map.dispose();
      obj.material.dispose();
    }
  });
  sceneDecor = [];
}

function createTextSprite(titleText, subText = '', accentColor = '#38bdf8') {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 140;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 4;
  ctx.beginPath();
  if (ctx.roundRect) {
    ctx.roundRect(8, 8, 496, 124, 18);
  } else {
    ctx.rect(8, 8, 496, 124);
  }
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 28px Segoe UI, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(String(titleText).slice(0, 32), 256, subText ? 58 : 78);

  if (subText) {
    ctx.fillStyle = accentColor;
    ctx.font = '600 23px Segoe UI, sans-serif';
    ctx.fillText(String(subText).slice(0, 36), 256, 102);
  }

  const texture = new THREE.CanvasTexture(canvas);
  const spriteMat = new THREE.SpriteMaterial({ map: texture, transparent: true });
  const sprite = new THREE.Sprite(spriteMat);
  sprite.scale.set(3.6, 0.98, 1);
  return sprite;
}

function addCrispEdges(mesh) {
  const edges = new THREE.EdgesGeometry(mesh.geometry);
  const line = new THREE.LineSegments(
    edges,
    new THREE.LineBasicMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.45 })
  );
  line.position.copy(mesh.position);
  line.rotation.copy(mesh.rotation);
  scene.add(line);
  sceneDecor.push(line);
}

function addGraphAxes(xAxisLabel, yAxisLabel) {
  const axisMat = new THREE.LineBasicMaterial({ color: 0x64748b });
  const points = [
    new THREE.Vector3(-6.2, FLOOR_Y + 7.2, 0),
    new THREE.Vector3(-6.2, FLOOR_Y, 0),
    new THREE.Vector3(6.2, FLOOR_Y, 0)
  ];
  const axisGeo = new THREE.BufferGeometry().setFromPoints(points);
  const axisLine = new THREE.Line(axisGeo, axisMat);
  scene.add(axisLine);
  sceneDecor.push(axisLine);

  const yLabel = createTextSprite(yAxisLabel || 'Temperature / %', '', '#94a3b8');
  yLabel.position.set(-6.2, FLOOR_Y + 7.9, 0);
  yLabel.scale.set(3.2, 0.85, 1);
  scene.add(yLabel);
  sceneDecor.push(yLabel);

  const xLabel = createTextSprite(xAxisLabel || 'Composition / Stage', '', '#94a3b8');
  xLabel.position.set(0, FLOOR_Y - 0.85, 1.4);
  xLabel.scale.set(3.6, 0.9, 1);
  scene.add(xLabel);
  sceneDecor.push(xLabel);
}

function updateLegend(items) {
  const legendEl = document.getElementById('legend');
  if (!legendEl || !items) return;
  legendEl.innerHTML = items.map(item =>
    `<span><i class="dot" style="background:${item.color};"></i>${item.label}</span>`
  ).join('');
}

function addPhaseRegion(points, depth, colorHex, name, desc, pos, labelPos, subVal) {
  const shape = new THREE.Shape();
  shape.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) shape.lineTo(points[i][0], points[i][1]);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04 });
  geo.center();
  const mat = new THREE.MeshPhongMaterial({ color: colorHex, transparent: true, opacity: 0.88, shininess: 65 });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(pos[0], pos[1], pos[2]);
  mesh.userData = { name, desc, baseColor: new THREE.Color(colorHex) };
  scene.add(mesh);
  activeMeshes.push(mesh);
  addCrispEdges(mesh);

  if (labelPos) {
    const hexStr = '#' + new THREE.Color(colorHex).getHexString();
    const sprite = createTextSprite(name.split('—')[0].trim(), subVal, hexStr);
    sprite.position.set(labelPos[0], labelPos[1], labelPos[2]);
    sprite.scale.set(2.9, 0.8, 1);
    scene.add(sprite);
    sceneDecor.push(sprite);
  }
  return mesh;
}

function buildDefaultDiagram() {
  clearSceneObjects();
  addGraphAxes('Carbon Content (0 to 6.67 wt% C)', 'Temperature (°C)');

  addPhaseRegion(
    [[-6, 4.5], [6, 4.5], [6, 2.5], [1.2, 1.2], [-4.8, 3.8]], 2.2, 0xef4444,
    "Liquid (L)",
    "Fully molten Fe-C alloy above the Liquidus line (1538°C pure Fe; eutectic minimum 1147°C at 4.30 wt% C).",
    [0, 3.0, 0], [0.5, 3.4, 1.4], "> 1147°C – 1538°C"
  );

  addPhaseRegion(
    [[-6, 3.8], [-4.8, 3.8], [-2.2, 1.2], [-4.8, -1.5], [-6, -0.5]], 2.2, 0xf97316,
    "Austenite (γ)",
    "FCC solid solution. Stable 727°C–1493°C. Max C solubility: 2.14 wt% at 1147°C (or 2.1 wt% at 1146°C).",
    [-4.3, 1.1, 0], [-4.3, 1.2, 1.5], "Max 2.14 wt% C (FCC)"
  );

  addPhaseRegion(
    [[-6, -0.5], [-5.5, -1.5], [-5.5, -4.2], [-6, -4.2]], 2.2, 0x3b82f6,
    "α-Ferrite",
    "BCC solid solution below 912°C. Max C solubility 0.022 wt% (or 0.025 wt%) at 727°C.",
    [-5.7, -2.2, 0], [-5.2, -1.5, 1.6], "Max 0.022 wt% C"
  );

  addPhaseRegion(
    [[-5.5, -1.5], [6, -1.5], [6, -4.2], [-5.5, -4.2]], 2.2, 0x22c55e,
    "α + Fe₃C (Pearlite)",
    "Below A1 (727°C). Eutectoid steel (0.76–0.80 wt% C) transforms to 100% lamellar Pearlite.",
    [0.2, -2.8, 0], [0.5, -2.8, 1.4], "< 727°C (A1 Line)"
  );

  addPhaseRegion(
    [[-4.8, -1.5], [-2.2, 1.2], [6, 1.2], [6, -1.5]], 2.2, 0xa855f7,
    "γ + Fe₃C / Ledeburite",
    "727°C to 1147°C between 0.76% and 6.67% C. Eutectic point at 4.30% C, 1147°C forms Ledeburite.",
    [0.6, -0.1, 0], [1.4, 0.0, 1.4], "727°C – 1147°C"
  );

  document.getElementById('region-title').textContent = '3D Fe–Fe₃C Phase Diagram';
  document.getElementById('region-desc').textContent = 'Drag to rotate • Scroll to zoom • Click any labeled region or switch between 2D & 3D views.';
  const resetBtn = document.getElementById('reset-3d-btn');
  if (resetBtn) resetBtn.style.display = 'none';

  updateLegend([
    { color: '#ef4444', label: 'Liquid (L)' },
    { color: '#f97316', label: 'Austenite (γ)' },
    { color: '#3b82f6', label: 'Ferrite (α)' },
    { color: '#22c55e', label: 'α + Fe₃C (Pearlite)' },
    { color: '#a855f7', label: 'γ + Fe₃C / Ledeburite' }
  ]);
}

function buildDynamic3DScene(sceneData) {
  if (!sceneData || !Array.isArray(sceneData.items) || sceneData.items.length === 0) return;
  clearSceneObjects();
  addGraphAxes(sceneData.xAxis, sceneData.yAxis);

  const count = sceneData.items.length;
  sceneData.items.forEach((item, idx) => {
    const w = Math.max(1.2, Math.min(4.2, Number(item.w) || 2.0));
    const h = Math.max(0.8, Math.min(6.4, Number(item.h) || 2.8));
    const d = Math.max(1.2, Math.min(3.0, Number(item.d) || 2.0));
    const autoX = (idx - (count - 1) / 2) * (10.5 / Math.max(count, 2));
    const x = Number.isFinite(Number(item.x)) ? Number(item.x) : autoX;
    const y = FLOOR_Y + h / 2;
    const z = 0;
    const colorStr = item.color || '#38bdf8';

    const geo = new THREE.BoxGeometry(w, h, d);
    const mat = new THREE.MeshPhongMaterial({
      color: colorStr,
      transparent: true,
      opacity: 0.9,
      shininess: 75
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y, z);
    mesh.userData = {
      name: item.label || `Component ${idx + 1}`,
      desc: item.detail || sceneData.subtitle || 'Generated phase/quantitative model.',
      baseColor: new THREE.Color(colorStr)
    };
    scene.add(mesh);
    activeMeshes.push(mesh);
    addCrispEdges(mesh);

    const labelSprite = createTextSprite(
      item.label || `Item ${idx + 1}`,
      item.value || '',
      colorStr
    );
    labelSprite.position.set(x, FLOOR_Y + h + 0.85, 0.3);
    scene.add(labelSprite);
    sceneDecor.push(labelSprite);
  });

  document.getElementById('region-title').textContent = sceneData.title || '3D Concept Graph';
  document.getElementById('region-desc').textContent = sceneData.subtitle || 'Click any labeled bar to inspect or toggle 2D flat view.';
  const resetBtn = document.getElementById('reset-3d-btn');
  if (resetBtn) resetBtn.style.display = 'inline-block';

  updateLegend(sceneData.items.map(it => ({
    color: it.color || '#38bdf8',
    label: it.value ? `${it.label} (${it.value})` : it.label
  })));

  applyCameraMode();
}

function applyCameraMode() {
  const btn = document.getElementById('toggle-view-btn');
  if (is2DMode) {
    camera.fov = 22;
    camera.position.set(0, -0.5, 34);
    controls.target.set(0, -0.5, 0);
    controls.enableRotate = false;
    if (btn) btn.textContent = '🧊 Switch to 3D Orbit View';
  } else {
    camera.fov = 45;
    camera.position.set(0, 2.2, 16.5);
    controls.target.set(0, -0.5, 0);
    controls.enableRotate = true;
    if (btn) btn.textContent = '📐 Switch to 2D Flat View';
  }
  camera.updateProjectionMatrix();
}

window.toggle2D3DView = function() {
  is2DMode = !is2DMode;
  applyCameraMode();
};

window.resetDefaultDiagram = function() {
  buildDefaultDiagram();
  applyCameraMode();
};

// Initialize default full diagram
buildDefaultDiagram();

// Interactive Raycasting (Click 3D Region)
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();

renderer.domElement.addEventListener('click', (e) => {
  const rect = renderer.domElement.getBoundingClientRect();
  mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
  mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

  raycaster.setFromCamera(mouse, camera);
  const hits = raycaster.intersectObjects(activeMeshes);

  activeMeshes.forEach(m => m.material.color.copy(m.userData.baseColor));

  if (hits.length > 0) {
    const selected = hits[0].object;
    selected.material.color.setHex(0xfacc15);
    document.getElementById('region-title').textContent = selected.userData.name;
    document.getElementById('region-desc').textContent = selected.userData.desc;
    askPreset(`Explain ${selected.userData.name} in the Iron-Carbon system.`);
  }
});

window.addEventListener('resize', () => {
  camera.aspect = container.clientWidth / container.clientHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(container.clientWidth, container.clientHeight);
});

function animate() {
  requestAnimationFrame(animate);
  controls.update();
  renderer.render(scene, camera);
}
animate();

// --- 2. STRICT TEXTBOOK-ONLY AI CHAT ---
const messagesDiv = document.getElementById('messages');
const inputEl = document.getElementById('user-input');
const sendBtn = document.getElementById('send-btn');

function renderFormattedText(element, rawText) {
  let cleanText = rawText;

  // 1. Extract <scene3d>...</scene3d> JSON and rebuild the left 3D/2D model
  const sceneMatch = cleanText.match(/<scene3d>([\s\S]*?)<\/scene3d>/i);
  if (sceneMatch) {
    cleanText = cleanText.replace(sceneMatch[0], '').trim();
    try {
      const parsedScene = JSON.parse(sceneMatch[1].trim());
      buildDynamic3DScene(parsedScene);
    } catch (err) {
      console.warn('Could not parse 3D scene JSON:', err);
    }
  }

  // 2. Extract <svg>...</svg> 2D schematic so Markdown/KaTeX does not touch it
  const svgMatch = cleanText.match(/<svg[\s\S]*?<\/svg>/i);
  const svgBlock = svgMatch ? svgMatch[0] : '';
  if (svgBlock) {
    cleanText = cleanText.replace(svgBlock, '').trim();
  }

  element.textContent = cleanText;
  if (window.renderMathInElement) {
    renderMathInElement(element, {
      delimiters: [
        { left: "$$", right: "$$", display: true },
        { left: "$", right: "$", display: false },
        { left: "\\(", right: "\\)", display: false },
        { left: "\\[", right: "\\]", display: true }
      ],
      throwOnError: false
    });
  }
  if (window.marked) {
    element.innerHTML = marked.parse(element.innerHTML);
  }
  if (svgBlock) {
    const svgWrap = document.createElement('div');
    svgWrap.style.marginTop = '12px';
    svgWrap.innerHTML = svgBlock;
    element.appendChild(svgWrap);
  }
}

function appendMessage(text, isUser) {
  const div = document.createElement('div');
  div.className = `msg ${isUser ? 'user-msg' : 'ai-msg'}`;
  if (isUser) {
    div.textContent = text;
  } else {
    renderFormattedText(div, text);
  }
  messagesDiv.appendChild(div);
  messagesDiv.scrollTop = messagesDiv.scrollHeight;
  return div;
}

function askPreset(question) {
  inputEl.value = question;
  handleSend(new Event('submit'));
}

async function handleSend(e) {
  e.preventDefault();
  const question = inputEl.value.trim();
  if (!question) return;

  appendMessage(question, true);
  inputEl.value = '';
  sendBtn.disabled = true;
  const loadingBubble = appendMessage('Building 2D schematic & 3D graph from verified notes...', false);

  try {
    const res = await fetch('/.netlify/functions/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question, knowledgeBase: KNOWLEDGE_BASE })
    });
    const data = await res.json();
    const replyText = data.answer || data.error || 'No response received.';
    renderFormattedText(loadingBubble, replyText);
    messagesDiv.scrollTop = messagesDiv.scrollHeight;
  } catch (err) {
    loadingBubble.textContent = 'Connection error. Ensure Netlify Functions and GEMINI_API_KEY are configured.';
  } finally {
    sendBtn.disabled = false;
  }
}
