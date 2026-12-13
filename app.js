// --- 1. THREE.JS 3D IRON-CARBON DIAGRAM ---
const container = document.getElementById('canvas-panel');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0f172a);

const camera = new THREE.PerspectiveCamera(45, container.clientWidth / container.clientHeight, 0.1, 1000);
camera.position.set(4.5, 4.2, 8.5);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(container.clientWidth, container.clientHeight);
container.appendChild(renderer.domElement);

const controls = new THREE.OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.target.set(3.3, 2.5, 0);

// Lights
scene.add(new THREE.AmbientLight(0xffffff, 0.65));
const dirLight = new THREE.DirectionalLight(0xffffff, 0.8);
dirLight.position.set(6, 10, 8);
scene.add(dirLight);

// Axes Helper Grid (X = Carbon % scaled 0..6.67, Y = Temp scaled 0..5 -> 0..1600°C)
const grid = new THREE.GridHelper(10, 10, 0x334155, 0x1e293b);
grid.position.set(3.3, 0, 0);
scene.add(grid);

// Scale helpers: C% (0 to 6.67) -> X (0 to 6.67), Temp (400°C to 1600°C) -> Y (0 to 5)
const yScale = (temp) => ((temp - 400) / 1200) * 5;

const phaseRegions = [
  {
    name: "Liquid Phase (L)",
    info: "Above Liquidus (1147°C to 1538°C). Complete liquid solution of carbon in molten iron.",
    color: 0xef4444,
    depth: 1.0,
    points: [[0, yScale(1538)], [4.3, yScale(1147)], [6.67, yScale(1300)], [6.67, yScale(1600)], [0, yScale(1600)]]
  },
  {
    name: "Austenite (γ) — FCC Solid Solution",
    info: "Stable 727°C–1493°C. Max C solubility: 2.14 wt% at 1147°C. Non-magnetic, ductile FCC lattice.",
    color: 0xf97316,
    depth: 1.4,
    points: [[0, yScale(912)], [0.76, yScale(727)], [2.14, yScale(1147)], [0.17, yScale(1493)], [0, yScale(1394)]]
  },
  {
    name: "Alpha-Ferrite (α) — BCC Solid Solution",
    info: "Stable below 912°C. Max C solubility: 0.022 wt% at 727°C. Soft, ductile, magnetic below 768°C.",
    color: 0x3b82f6,
    depth: 1.6,
    points: [[0, yScale(400)], [0.008, yScale(400)], [0.022, yScale(727)], [0, yScale(912)]]
  },
  {
    name: "α-Ferrite + Cementite (Pearlite Region)",
    info: "Below 727°C (A1 line) from 0.022% to 6.67% C. Contains proeutectoid α/Fe3C + lamellar Pearlite.",
    color: 0x10b981,
    depth: 1.2,
    points: [[0.008, yScale(400)], [6.67, yScale(400)], [6.67, yScale(727)], [0.022, yScale(727)]]
  },
  {
    name: "Austenite (γ) + Cementite (Fe3C) & Ledeburite",
    info: "727°C to 1147°C between 0.76% and 6.67% C. Eutectic point at 4.30% C, 1147°C forms Ledeburite.",
    color: 0xa855f7,
    depth: 1.1,
    points: [[0.76, yScale(727)], [6.67, yScale(727)], [6.67, yScale(1147)], [2.14, yScale(1147)]]
  }
];

const meshes = [];
phaseRegions.forEach((reg) => {
  const shape = new THREE.Shape();
  reg.points.forEach(([x, y], idx) => (idx === 0 ? shape.moveTo(x, y) : shape.lineTo(x, y)));
  shape.closePath();

  const geometry = new THREE.ExtrudeGeometry(shape, { depth: reg.depth, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.03 });
  const material = new THREE.MeshStandardMaterial({ color: reg.color, roughness: 0.35, metalness: 0.1, transparent: true, opacity: 0.88 });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.z = -reg.depth / 2;
  mesh.userData = reg;
  scene.add(mesh);
  meshes.push(mesh);
});

// Click Interaction on 3D Regions
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();
let selectedMesh = null;

renderer.domElement.addEventListener('click', (event) => {
  const rect = renderer.domElement.getBoundingClientRect();
  mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

  raycaster.setFromCamera(mouse, camera);
  const hits = raycaster.intersectObjects(meshes);
  if (hits.length > 0) {
    if (selectedMesh) selectedMesh.material.emissive.setHex(0x000000);
    selectedMesh = hits[0].object;
    selectedMesh.material.emissive.setHex(0x333333);

    const data = selectedMesh.userData;
    document.getElementById('region-title').textContent = data.name;
    document.getElementById('region-desc').textContent = data.info;
    askPreset(`Explain the ${data.name} region on the Iron-Carbon diagram.`);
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
  // Separate any <svg>...</svg> block so neither KaTeX nor Markdown alters its attributes
  const svgMatch = rawText.match(/<svg[\s\S]*?<\/svg>/i);
  const svgBlock = svgMatch ? svgMatch[0] : '';
  const textOnly = svgMatch ? rawText.replace(svgBlock, '').trim() : rawText;

  element.textContent = textOnly;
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
    const diagramWrap = document.createElement('div');
    diagramWrap.style.marginTop = '10px';
    diagramWrap.innerHTML = svgBlock;
    element.appendChild(diagramWrap);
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
  const loadingBubble = appendMessage('Checking verified notes...', false);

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
