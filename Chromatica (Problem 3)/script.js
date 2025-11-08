/*  CSC108 - ABCF1
    Problem #3 - Project Title: Chromatica
    Members:
            Judith Isaga
            Bonifacio Allego
            Mark Jun Salva
*/

let canvas, scene, camera, renderer;
let nodes = [], nodeMeshes = [], edges = [];
let colors = ['#e74c3c', '#2ecc71', '#3498db'];
let selectedColor = colors[0];
let clearMode = false;

function init() {
  canvas = document.getElementById('graphCanvas');
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(75, canvas.clientWidth / canvas.clientHeight, 0.1, 1000);
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setSize(canvas.clientWidth, canvas.clientHeight);
  renderer.setClearColor(0x111111);

  const light = new THREE.AmbientLight(0xffffff, 1);
  scene.add(light);
  camera.position.z = 6;

  // reset data arrays
  nodes = [];
  nodeMeshes = [];
  edges = [];

  // pentagon and star coordinates
  const outerRadius = 2.5;
  const innerRadius = 1.0;

  // pentagon (outer 5 nodes)
  for (let i = 0; i < 5; i++) {
    const angle = (Math.PI / 2) + (i * 2 * Math.PI / 5);
    nodes.push({ x: outerRadius * Math.cos(angle), y: outerRadius * Math.sin(angle) });
  }

  // inner star points (inner 5 nodes)
  for (let i = 0; i < 5; i++) {
    const angle = (Math.PI / 2) + ((i + 0.5) * 2 * Math.PI / 5);
    nodes.push({ x: innerRadius * Math.cos(angle), y: innerRadius * Math.sin(angle) });
  }

  // draw nodes
  const nodeGeometry = new THREE.SphereGeometry(0.15, 32, 32);
  nodes.forEach((pos, i) => {
    const material = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const sphere = new THREE.Mesh(nodeGeometry, material);
    sphere.position.set(pos.x, pos.y, 0);
    sphere.userData = { id: i, color: null };
    nodeMeshes.push(sphere);
    scene.add(sphere);
  });

  // draw edges
  const lineMaterial = new THREE.LineBasicMaterial({ color: 0xffffff });
  function addEdge(a, b) {
    const geometry = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(nodes[a].x, nodes[a].y, 0),
      new THREE.Vector3(nodes[b].x, nodes[b].y, 0),
    ]);
    const line = new THREE.Line(geometry, lineMaterial.clone());
    line.userData = { a, b };
    scene.add(line);
    edges.push(line);
  }

  // outer pentagon edges
  for (let i = 0; i < 5; i++) addEdge(i, (i + 1) % 5);

  // inner star edges
  for (let i = 5; i < 10; i++) addEdge(i, 5 + ((i - 5 + 2) % 5));

  // connect outer and inner nodes for star points
  for (let i = 0; i < 5; i++) addEdge(i, 5 + i);

  // color selection buttons
  document.querySelectorAll('.color-btn').forEach((btn) => {
    btn.onclick = () => {
      selectedColor = btn.dataset.color;
      clearMode = false;
      document.getElementById('clearBtn').style.background = '#2980b9';
    };
  });

  // click interaction
  const raycaster = new THREE.Raycaster();
  const mouse = new THREE.Vector2();

  canvas.onclick = (event) => {
    const rect = canvas.getBoundingClientRect();
    mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(mouse, camera);
    const hit = raycaster.intersectObjects(nodeMeshes);

    if (hit.length > 0) {
      const node = hit[0].object;
      if (clearMode) {
        node.material.color.set(0xffffff);
        node.userData.color = null;
      } else {
        node.material.color.set(selectedColor);
        node.userData.color = selectedColor;
      }
      checkConflicts();
      checkWin();
    }
  };

  animate();
}

// conflict check
function checkConflicts() {
  edges.forEach((edge) => {
    const A = nodeMeshes[edge.userData.a];
    const B = nodeMeshes[edge.userData.b];
    const colorA = A.userData.color;
    const colorB = B.userData.color;

    if (colorA && colorB && colorA === colorB) {
      edge.material.color.set(0xff0000);
    } else {
      edge.material.color.set(0xffffff);
    }
  });
}

// win check 
function checkWin() {
  const allColored = nodeMeshes.every((n) => n.userData.color !== null);
  const allValid = edges.every((edge) => {
    const A = nodeMeshes[edge.userData.a];
    const B = nodeMeshes[edge.userData.b];
    return !(A.userData.color && B.userData.color && A.userData.color === B.userData.color);
  });

  const message = document.getElementById('message');
  if (allColored && allValid) {
    message.textContent = '🎉 Puzzle Solved! Perfect coloring!';
    message.style.color = '#2ecc71';
  } else {
    message.textContent = '';
  }
}

// clear node toggle 
document.getElementById('clearBtn').addEventListener('click', () => {
  clearMode = !clearMode;
  const btn = document.getElementById('clearBtn');
  btn.style.background = clearMode ? '#e67e22' : '#2980b9';
});

// restart game
document.getElementById('restartBtn').addEventListener('click', () => {
  const message = document.getElementById('message');
  message.textContent = '';
  init();
});

// animation loop 
function animate() {
  requestAnimationFrame(animate);
  renderer.render(scene, camera);
}

// initialize 
init();
