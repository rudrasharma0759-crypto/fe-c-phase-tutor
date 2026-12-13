// --- 1. DYNAMIC 3D THREE.JS SCENE ---
const container = document.getElementById('canvas-panel');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0f172a);

const camera = new THREE.PerspectiveCamera(45, container.clientWidth / container.clientHeight, 0.1, 1000);
camera.position.set(0, 2, 16);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(container.clientWidth, container.clientHeight);
container.appendChild(renderer.domElement);

const controls = new THREE.OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;

// Lighting
scene.add(new THREE.AmbientLight(0xffffff, 0.7));
const dirLight = new THREE.DirectionalLight(0xffffff, 0.9);
dirLight.position.set(8, 12, 10);
scene.add(dirLight);

const grid = new THREE.GridHelper(18, 18, 0x334155, 0x1e293b);
grid.position.y = -4.5;
scene.add(grid);

let activeMeshes = [];

function clearActiveMeshes() {
  activeMeshes.forEach(mesh => {
    scene.remove(mesh);
    if (mesh.geometry) mesh.geometry.dispose();
    if (mesh.material) mesh.material.dispose();
  });
  activeMeshes = [];
}

function updateLegend(items) {
  const legendEl = document.getElementById('legend');
  if (!legendEl || !items) return;
  legendEl.innerHTML = items.map(item =>
    `<div class="legend-item"><span class="dot" style="background:${item.color};"></span>${item.label}</div>`
  ).join('');
}

function addPhaseRegion(points, depth, colorHex, name, desc) {
  const shape = new THREE.Shape();
  shape.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) shape.lineTo(points[i][0], points[i][1]);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05 });
  geo.center();
  const mat = new THREE.MeshPhongMaterial({ color: colorHex, transparent: true, opacity: 0.88, shininess: 60 });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.userData = { name, desc, baseColor: new THREE.Color(colorHex) };
  scene.add(mesh);
  activeMeshes.push(mesh);
  return mesh;
}

function buildDefaultDiagram() {
  clearActiveMeshes();

  const liquid = addPhaseRegion(
    [[-6, 4.5], [6, 4.5], [6, 2.5], [1.2, 1.2], [-4.8, 3.8]], 2.2, 0xef4444,
    "Liquid (L) Phase Region",
    "Fully molten Fe-C alloy above the Liquidus line (up to 1538°C for pure Fe; eutectic minimum at 1147°C, 4.30 wt% C)."
  );
  liquid.position.set(0, 3.0, 0);

  const austenite = addPhaseRegion(
    [[-6, 3.8], [-4.8, 3.8], [-2.2, 1.2], [-4.8, -1.5], [-6, -0.5]], 2.2, 0xf97316,
    "Austenite (γ) — FCC Solid Solution",
    "Stable 727°C–1493°C. Max C solubility: 2.14 wt% at 1147°C (or 2.1 wt% at 1146°C). Non-magnetic, ductile FCC lattice."
  );
  austenite.position.set(-4.3, 1.1, 0);

  const ferrite = addPhaseRegion(
    [[-6, -0.5], [-5.5, -1.5], [-5.5, -4.2], [-6, -4.2]], 2.2, 0x3b82f6,
    "α-Ferrite — BCC Solid Solution",
    "Stable below 912°C. Max C solubility is 0.022 wt% (or 0.025 wt%) at 727°C. Soft, ductile, magnetic below Curie temp (768°C)."
  );
  ferrite.position.set(-5.7, -2.2, 0);

  const pearlite = addPhaseRegion(
    [[-5.5, -1.5], [6, -1.5], [6, -4.2], [-5.5, -4.2]], 2.2, 0x22c55e,
    "α-Ferrite + Cementite (Fe₃C) / Pearlite",
    "Below A1 (727°C). Eutectoid steel (0.76–0.80 wt% C) forms 100% lamellar Pearlite."
  );
  pearlite.position.set(0.2, -2.8, 0);

  const gammaFe3C = addPhaseRegion(
    [[-4.8, -1.5], [-2.2, 1.2], [6, 1.2], [6, -1.5]], 2.2, 0xa855f7,
    "Austenite (γ) + Cementite (Fe₃C) & Ledeburite",
    "727°C to 1147°C between 0.76% and 6.67% C. Eutectic point at 4.30% C, 1147°C forms Ledeburite."
  );
  gammaFe3C.position.set(0.6, -0.1, 0);

  document.getElementById('region-title').textContent = '3D Fe–Fe₃C Phase Diagram';
  document.getElementById('region-desc').textContent = 'Drag to rotate • Scroll to zoom • Click any colored 3D phase region to inspect its composition & ask the AI tutor.';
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
  clearActiveMeshes();

  sceneData.items.forEach((item, idx) => {
    const w = Math.max(0.5, Math.min(8, Number(item.w) || 1.8));
    const h = Math.max(0.5, Math.min(7, Number(item.h) || 2.5));
    const d = Math.max(0.5, Math.min(5, Number(item.d) || 1.8));
    const x = Number(item.x) ?? (idx - (sceneData.items.length - 1) / 2) * 2.6;
    const y = Number(item.y) ?? (-4.5 + h / 2);
    const z = Number(item.z) ?? 0;
    const colorStr = item.color || '#38bdf8';

    const geo = new THREE.BoxGeometry(w, h, d);
    const mat = new THREE.MeshPhongMaterial({
      color: colorStr,
      transparent: true,
      opacity: 0.9,
      shininess: 70
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y, z);
    mesh.userData = {
      name: item.label || `Region ${idx + 1}`,
      desc: item.detail || sceneData.subtitle || 'Generated 3D phase/quantitative model.',
      baseColor: new THREE.Color(colorStr)
    };
    scene.add(mesh);
    activeMeshes.push(mesh);
  });

  document.getElementById('region-title').textContent = sceneData.title || '3D Concept Visualization';
  document.getElementById('region-desc').textContent = sceneData.subtitle || 'Click any 3D block to inspect details.';
  const resetBtn = document.getElementById('reset-3d-btn');
  if (resetBtn) resetBtn.style.display = 'inline-block';

  updateLegend(sceneData.items.map(it => ({
    color: it.color || '#38bdf8',
    label: it.label || 'Component'
  })));

  camera.position.set(0, 2.5, 14);
  controls.target.set(0, 0, 0);
}

window.resetDefaultDiagram = function() {
  buildDefaultDiagram();
  camera.position.set(0, 2, 16);
  controls.target.set(0, 0, 0);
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

  // Extract <scene3d>...</scene3d> JSON and rebuild the left 3D model
  const sceneMatch = rawText.match(/<scene3d>([\s\S]*?)<\/scene3d>/i);
  if (sceneMatch) {
    cleanText = rawText.replace(sceneMatch[0], '').trim();
    try {
      const parsedScene = JSON.parse(sceneMatch[1].trim());
      buildDynamic3DScene(parsedScene);
    } catch (err) {
      console.warn('Could not parse 3D scene JSON:', err);
    }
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
  const loadingBubble = appendMessage('Checking verified notes & building 3D model...', false);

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
