// Forma — интерфейс Image-to-3D.
// Для реальной генерации подключите серверный endpoint своего AI-провайдера.
// Не храните секретный API-ключ в этом файле: GitHub Pages публикует исходный код.

import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
import { OrbitControls } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/controls/OrbitControls.js';

const $ = (id) => document.getElementById(id);
const input = $('fileInput'), drop = $('dropzone'), preview = $('imagePreview');
let selectedFile = null, objectUrl = null, renderer, scene, camera, controls, demoObject;

function showFile(file) {
  if (!file || !file.type.startsWith('image/')) {
    $('notice').textContent = 'Выбери изображение в формате JPG, PNG или WEBP.';
    return;
  }
  selectedFile = file;
  if (objectUrl) URL.revokeObjectURL(objectUrl);
  objectUrl = URL.createObjectURL(file);
  preview.src = objectUrl; preview.hidden = false;
  $('uploadContent').hidden = true; $('removeImage').hidden = false;
  $('modelName').textContent = file.name;
  $('modelMeta').textContent = `${(file.size / 1024 / 1024).toFixed(2)} MB · изображение загружено`;
  $('notice').textContent = 'Фото готово. Нажми «Создать 3D-модель». Для настоящей генерации подключи API по инструкции README.';
}
input.addEventListener('change', e => showFile(e.target.files[0]));
['dragenter','dragover'].forEach(name => drop.addEventListener(name, e => {e.preventDefault();drop.classList.add('drag')}));
['dragleave','drop'].forEach(name => drop.addEventListener(name, e => {e.preventDefault();drop.classList.remove('drag')}));
drop.addEventListener('drop', e => showFile(e.dataTransfer.files[0]));
$('removeImage').addEventListener('click', e => {
  e.preventDefault(); e.stopPropagation(); selectedFile = null;
  if(objectUrl) URL.revokeObjectURL(objectUrl);
  preview.hidden = true; $('uploadContent').hidden = false; $('removeImage').hidden = true;
  input.value = ''; $('modelName').textContent = 'Нет модели'; $('modelMeta').textContent = 'Ожидание изображения';
});

function initViewer() {
  const canvas = $('modelCanvas'), host = $('viewport');
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(42, host.clientWidth / host.clientHeight, .1, 100);
  camera.position.set(3,2.3,4);
  renderer = new THREE.WebGLRenderer({canvas, alpha:true, antialias:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));
  renderer.setSize(host.clientWidth,host.clientHeight,false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  controls = new OrbitControls(camera,canvas); controls.enableDamping = true;
  scene.add(new THREE.HemisphereLight(0xded7ff,0x25223b,2));
  const light = new THREE.DirectionalLight(0xffffff,2.5); light.position.set(3,5,4); scene.add(light);
  const geometry = new THREE.IcosahedronGeometry(1.1,2);
  const material = new THREE.MeshStandardMaterial({color:0x9b83e9,metalness:.25,roughness:.38,flatShading:true});
  demoObject = new THREE.Mesh(geometry,material); scene.add(demoObject);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.55,.012,8,100),new THREE.MeshBasicMaterial({color:0x78ddce,transparent:true,opacity:.55}));
  ring.rotation.x = Math.PI/2.7; scene.add(ring);
  function animate(){requestAnimationFrame(animate);controls.update();renderer.render(scene,camera)}
  animate();
  new ResizeObserver(()=>{camera.aspect=host.clientWidth/host.clientHeight;camera.updateProjectionMatrix();renderer.setSize(host.clientWidth,host.clientHeight,false)}).observe(host);
}
initViewer();
$('resetView').addEventListener('click',()=>{camera.position.set(3,2.3,4);controls.target.set(0,0,0);controls.update()});

$('generateBtn').addEventListener('click', async () => {
  if (!selectedFile) {
    $('notice').textContent = 'Сначала загрузи фотографию.';
    return;
  }
  // DEMO: здесь намеренно не имитируется настоящая AI-генерация.
  // Подключи свой backend endpoint и замени этот блок на запрос к нему.
  $('notice').textContent = 'Предпросмотр 3D-сцены включён. Это демонстрационный объект, а не модель, созданная из фото. Для генерации подключи API через собственный backend.';
  $('placeholder').hidden = true;
  $('modelCanvas').style.display = 'block';
  $('modelName').textContent = 'Демонстрационная 3D-сцена';
  $('modelMeta').textContent = 'Не создана из загруженного фото';
  $('downloadBtn').disabled = true;
});

$('downloadBtn').addEventListener('click',()=>{});
