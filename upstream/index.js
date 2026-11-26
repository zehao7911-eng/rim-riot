import * as THREE from "three"
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'

// Глобальные переменные
let score = 0;
let lastScoreTime = 0;
const scoreDiv = document.getElementById('score');
const powerBar = document.getElementById('power-bar');
const instructions = document.getElementById('instructions');

// Эффекты замедления и зума
let slowMotionFactor = 1.0;
let isSlowMotion = false;
let originalFov = 60;
let targetFov = 40;
let zoomDuration = 800;
let zoomStartTime = 0;

// Сцена и камера
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87CEEB);

const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 100);
camera.position.set(0, 6, 18);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enablePan = false;
controls.maxPolarAngle = Math.PI / 2 - 0.1;
controls.target.set(0, 3.5, 0);

// Освещение
const warmColor = '#fff9d8'; // мягкий тёплый свет
const ambient = new THREE.AmbientLight(warmColor, 1.2);
scene.add(ambient);

const dirLight = new THREE.DirectionalLight(warmColor, 1.2);
dirLight.position.set(8, 8, 10);
dirLight.castShadow = true;
dirLight.shadow.mapSize.width = 1024;
dirLight.shadow.mapSize.height = 1024;
scene.add(dirLight);

// Создаем текстуры
function createTextures() {
    const floorTexture = new THREE.TextureLoader().load('img/flor.jpg');
    floorTexture.wrapS = floorTexture.wrapT = THREE.RepeatWrapping;
    floorTexture.repeat.set(8, 4);

    const wallTexture = new THREE.TextureLoader().load('img/wall.png');
    wallTexture.wrapS = wallTexture.wrapT = THREE.RepeatWrapping;
    wallTexture.repeat.set(4, 2);

    return { floorTexture, wallTexture };
}

const textures = createTextures();

// Создаем пол и стены
function createCourt() {
    const floor = new THREE.Mesh(
        new THREE.PlaneGeometry(20, 22),
        new THREE.MeshLambertMaterial({
            map: textures.floorTexture,
            color: 0xD2B48C
        })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = 0;
    floor.receiveShadow = true;
    scene.add(floor);

    const backWall = new THREE.Mesh(
        new THREE.PlaneGeometry(20, 26),
        new THREE.MeshLambertMaterial({
            map: textures.wallTexture,
            color: 0xffffff
        })
    );
    backWall.position.set(0, 4, -10);
    backWall.receiveShadow = true;
    scene.add(backWall);

    const leftWall = new THREE.Mesh(
        new THREE.PlaneGeometry(20, 26),
        new THREE.MeshLambertMaterial({
            map: textures.wallTexture,
            color: 0xffffff
        })
    );
    leftWall.rotation.y = Math.PI / 2;
    leftWall.position.set(-10, 4, 0);
    leftWall.receiveShadow = true;
    scene.add(leftWall);

    const rightWall = new THREE.Mesh(
        new THREE.PlaneGeometry(20, 26),
        new THREE.MeshLambertMaterial({
            map: textures.wallTexture,
            color: 0xffffff
        })
    );
    rightWall.rotation.y = -Math.PI / 2;
    rightWall.position.set(10, 4, 0);
    rightWall.receiveShadow = true;
    scene.add(rightWall);

    createCourtLines();
}

function createCourtLines() {
    const lineMaterial = new THREE.LineBasicMaterial({ color: 0xffffff });

    const centerLinePoints = [];
    centerLinePoints.push(new THREE.Vector3(0, 0.01, 6));
    centerLinePoints.push(new THREE.Vector3(0, 0.01, -6));
    const centerLineGeometry = new THREE.BufferGeometry().setFromPoints(centerLinePoints);
    const centerLine = new THREE.Line(centerLineGeometry, lineMaterial);
    scene.add(centerLine);

    const threePointLine = new THREE.Mesh(
        new THREE.RingGeometry(8, 8.2, 32, 1, Math.PI * 0.4, Math.PI * 0.6),
        new THREE.MeshBasicMaterial({
            color: 0xffffff,
            side: THREE.DoubleSide
        })
    );
    threePointLine.rotation.x = Math.PI / 2;
    threePointLine.position.set(0, 0.02, -6);
    scene.add(threePointLine);

    createBasketballHoop();
}

const ringRadius = 0.5;
const backboardH = 2, backboardW = 2.2;
const backboardDepth = 0.1;
let backboardMesh;
let rimMesh;

function createBasketballHoop() {
    const backboardTexture = new THREE.TextureLoader().load('img/shit.png');

    backboardMesh = new THREE.Mesh(
        new THREE.BoxGeometry(backboardW, backboardH, backboardDepth),
        new THREE.MeshLambertMaterial({
            map: backboardTexture,
            transparent: true,
            opacity: 0.98
        })
    );

    backboardMesh.position.set(0, 4.2, -6.7);
    backboardMesh.castShadow = true;
    scene.add(backboardMesh);

    const backboardFrame = new THREE.Mesh(
        new THREE.BoxGeometry(backboardW + 0.1, backboardH + 0.1, backboardDepth + 0.02),
        new THREE.MeshLambertMaterial({ map: backboardTexture })
    );
    backboardFrame.position.set(0, 4.2, -6.7);
    scene.add(backboardFrame);

    rimMesh = new THREE.Mesh(
        new THREE.TorusGeometry(ringRadius, 0.06, 16, 100),
        new THREE.MeshLambertMaterial({ color: 0xFF8C00 })
    );
    rimMesh.position.set(0, 3.7, -6.0);
    rimMesh.rotation.x = Math.PI / 2;
    rimMesh.castShadow = true;
    scene.add(rimMesh);

    const netGeometry = new THREE.ConeGeometry(ringRadius, 0.8, 16);
    const netMaterial = new THREE.MeshLambertMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.8,
        wireframe: true
    });
    const net = new THREE.Mesh(netGeometry, netMaterial);
    net.position.set(0, 3.2, -6.0);
    net.rotation.x = Math.PI;
    scene.add(net);

    const support = new THREE.Mesh(
        new THREE.CylinderGeometry(0.08, 0.08, 3.6, 12),
        new THREE.MeshPhongMaterial({
            color: 0xC0C0C0,
            shininess: 100
        })
    );
    support.position.set(0, 2, -6.5);
    support.castShadow = true;
    scene.add(support);

    const base = new THREE.Mesh(
        new THREE.BoxGeometry(1, 0.2, 1),
        new THREE.MeshPhongMaterial({ color: '#f1f1f1f1' })
    );
    base.position.set(0, 0.1, -6.5);
    scene.add(base);
}

createCourt();

let ball, ballVelocity = new THREE.Vector3(), inMotion = false;
let isHoldingBall = false;
let throwAngle = 0.5;
let throwDistance = 0.5;
const g = -9.8; // Более реалистичная гравитация
const floorY = 0.32;
let bounces = 0;
let hasHitBackboard = false;
let hasScored = false;

let arrowUpPressed = false;
let arrowDownPressed = false;
let arrowLeftPressed = false;
let arrowRightPressed = false;
const ANGLE_CHANGE_SPEED = 0.015;
const DISTANCE_CHANGE_SPEED = 0.015;

let trajectoryLine;
const trajectoryPoints = [];

const holdPosition = new THREE.Vector3(0, 3, 8);

let cameraMode = 'orbit';
const originalCameraPosition = new THREE.Vector3().copy(camera.position);
const originalControlsTarget = new THREE.Vector3().copy(controls.target);

let isTouchPressed = false;
let touchStartTime = 0;
let touchStartX = 0;
let touchStartY = 0;

// Переменные для управления временем
let clock = new THREE.Clock();
let previousTime = 0;

function createTrajectoryLine() {
    const trajectoryGeometry = new THREE.BufferGeometry();
    const trajectoryMaterial = new THREE.LineDashedMaterial({
        color: 0xffff00,
        dashSize: 0.2,
        gapSize: 0.1
    });

    trajectoryLine = new THREE.Line(trajectoryGeometry, trajectoryMaterial);
    trajectoryLine.visible = false;
    scene.add(trajectoryLine);
}

createTrajectoryLine();

function createBall() {
    const ballTexture = new THREE.TextureLoader().load('img/bool.jpeg');
    ballTexture.wrapS = ballTexture.wrapT = THREE.RepeatWrapping;
    ballTexture.repeat.set(2, 1);

    ball = new THREE.Mesh(
        new THREE.SphereGeometry(0.32, 32, 32),
        new THREE.MeshPhongMaterial({
            map: ballTexture,
            shininess: 30,
        })
    );
    ball.castShadow = true;
    resetBall();
    scene.add(ball);
}
createBall();

function resetBall() {
    ball.position.copy(holdPosition);
    ballVelocity.set(0, 0, 0);
    inMotion = false;
    isHoldingBall = true;
    ball.rotation.set(0, 0, 0);
    hasHitBackboard = false;
    hasScored = false;
    throwAngle = 0.5;
    throwDistance = 0.5;
    delete ball.userData.rotationSpeed;
    hideTrajectory();

    if (isSlowMotion) {
        endSlowMotionEffects();
    }
    camera.fov = originalFov;
    camera.updateProjectionMatrix();

    cameraMode = 'orbit';
    camera.position.copy(originalCameraPosition);
    controls.target.copy(originalControlsTarget);
    controls.update();

    updatePowerBar();
}

function updatePowerBar() {
    const anglePercent = Math.round(throwAngle * 100);
    const distancePercent = Math.round(throwDistance * 100);
    powerBar.style.width = (throwAngle * 100) + '%';
    powerBar.title = `Угол: ${anglePercent}% (↑↓) | Дистанция: ${distancePercent}% (←→)`;
    powerBar.style.background = `linear-gradient(to right,
        #44ff44 0%, #44ff44 ${throwDistance * 50}%, #44ff44 ${throwDistance * 50}%, #44ff44 100%)`;
}

function updateThrowParameters() {
    if (arrowUpPressed) throwAngle = Math.min(1, throwAngle + ANGLE_CHANGE_SPEED);
    if (arrowDownPressed) throwAngle = Math.max(0, throwAngle - ANGLE_CHANGE_SPEED);
    if (arrowLeftPressed) throwDistance = Math.max(0, throwDistance - DISTANCE_CHANGE_SPEED);
    if (arrowRightPressed) throwDistance = Math.min(1, throwDistance + DISTANCE_CHANGE_SPEED);

    updatePowerBar();
    if (isHoldingBall) updateTrajectory();
}

function updateTrajectory() {
    if (!trajectoryLine) return;

    trajectoryPoints.length = 0;
    const startPos = ball.position.clone();
    const velocity = calculateInitialVelocity();

    let pos = startPos.clone();
    let vel = velocity.clone();

    for (let i = 0; i < 80; i++) {
        trajectoryPoints.push(pos.clone());
        vel.y += g * 0.016; // Используем фиксированный шаг времени для предсказания
        pos.x += vel.x * 0.016;
        pos.y += vel.y * 0.016;
        pos.z += vel.z * 0.016;
        if (pos.y <= floorY) break;
    }

    const positions = new Float32Array(trajectoryPoints.length * 3);
    for (let i = 0; i < trajectoryPoints.length; i++) {
        positions[i * 3] = trajectoryPoints[i].x;
        positions[i * 3 + 1] = trajectoryPoints[i].y;
        positions[i * 3 + 2] = trajectoryPoints[i].z;
    }

    trajectoryLine.geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    trajectoryLine.geometry.computeBoundingSphere();
    trajectoryLine.geometry.computeVertexNormals();
    trajectoryLine.computeLineDistances();
    trajectoryLine.visible = true;
}

function hideTrajectory() {
    if (trajectoryLine) trajectoryLine.visible = false;
}

function calculateInitialVelocity() {
    const baseTarget = new THREE.Vector3(0, 3.8, -6.0);
    const distanceModifier = 2.0 * (throwDistance - 0.5);
    const adjustedTarget = new THREE.Vector3(
        baseTarget.x,
        baseTarget.y,
        baseTarget.z + distanceModifier * 3.0
    );

    const startPos = ball.position.clone();
    const direction = new THREE.Vector3().subVectors(adjustedTarget, startPos);

    const baseSpeed = 8.0; // Уменьшенная базовая скорость
    const minAngle = 0.3;
    const maxAngle = 1.5;
    const angleFactor = minAngle + throwAngle * (maxAngle - minAngle);

    const horizontalDistance = Math.sqrt(direction.x * direction.x + direction.z * direction.z);
    const horizontalSpeed = horizontalDistance / 1.5;
    const verticalSpeed = angleFactor * horizontalSpeed + direction.y / 1.5;

    const horizontalDirection = new THREE.Vector3(direction.x, 0, direction.z).normalize();

    const velocity = new THREE.Vector3(
        horizontalDirection.x * horizontalSpeed,
        verticalSpeed,
        horizontalDirection.z * horizontalSpeed
    );

    // Ограничение максимальной скорости
    const maxSpeed = 15.0;
    const currentSpeed = velocity.length();
    if (currentSpeed > maxSpeed) {
        velocity.multiplyScalar(maxSpeed / currentSpeed);
    }

    return velocity;
}

function checkBackboardCollision() {
    if (hasHitBackboard) return false;

    const BALL_RADIUS = 0.32;
    const bb = backboardMesh;
    const left   = bb.position.x - backboardW/2 - BALL_RADIUS;
    const right  = bb.position.x + backboardW/2 + BALL_RADIUS;
    const bottom = bb.position.y - backboardH/2 - BALL_RADIUS;
    const top    = bb.position.y + backboardH/2 + BALL_RADIUS;
    const front  = bb.position.z - backboardDepth/2 - BALL_RADIUS * 0.95;
    const back   = bb.position.z + backboardDepth/2 + BALL_RADIUS * 0.3;

    if (
        ball.position.x > left && ball.position.x < right &&
        ball.position.y > bottom && ball.position.y < top &&
        ball.position.z > front && ball.position.z < back
    ) {
        hasHitBackboard = true;
        ball.position.z = front;
        ballVelocity.z *= -0.88;
        ballVelocity.x *= 0.87;
        ballVelocity.y *= 0.91;

        flashBackboard();
        return true;
    }
    return false;
}

let lastBallY = null;

function checkBasketScore() {
    if (hasScored || Date.now() - lastScoreTime < 1000) {
        lastBallY = ball.position.y;
        return false;
    }

    const rimCenter = new THREE.Vector3(0, 3.7, -6.0);
    const RIM_RADIUS_INNER = 0.48;
    const BALL_RADIUS = 0.32;

    const ballPos = ball.position;

    const horizontalDist = Math.hypot(ballPos.x - rimCenter.x, ballPos.z - rimCenter.z);

    let scored = false;
    if (
        horizontalDist < RIM_RADIUS_INNER &&
        (lastBallY === null || lastBallY - rimCenter.y > BALL_RADIUS) &&
        (ballPos.y - rimCenter.y <= BALL_RADIUS) &&
        ballVelocity.y < -0.05
    ) {
        hasScored = true;
        scored = true;
        updateScore(3);

        ballVelocity.y *= -0.2;
        ballVelocity.x *= 0.6;
        ballVelocity.z *= 0.6;
    }
    
    lastBallY = ballPos.y;
    return scored;
}

function flashBackboard() {
    const originalColor = backboardMesh.material.color.clone();
    backboardMesh.material.color.set(0xff8888);
    setTimeout(() => backboardMesh.material.color.copy(originalColor), 150);
}

function updateScore(points) {
    score += points;
    lastScoreTime = Date.now();

    scoreDiv.style.transform = 'scale(1.2)';
    scoreDiv.style.color = points === 3 ? '#4CAF50' : '#FFA000';

    setTimeout(() => {
        scoreDiv.style.transform = 'scale(1)';
        scoreDiv.style.color = 'white';
    }, 300);

    scoreDiv.textContent = "Счёт: " + score + " (" + (points === 3 ? "3 очка!" : "2 очка") + ")";
    setTimeout(() => { if (inMotion) resetBall(); }, 1800);
}

function updateCamera() {
    if (cameraMode === 'follow' && inMotion) {
        const offset = new THREE.Vector3(4, 3, 2);
        const cameraPosition = new THREE.Vector3().copy(ball.position).add(offset);
        camera.position.lerp(cameraPosition, 0.04);
        controls.target.copy(ball.position);
    }
}

function shootBall() {
    if (!isHoldingBall || inMotion) return;

    inMotion = true;
    isHoldingBall = false;
    bounces = 0;
    hasHitBackboard = false;
    hasScored = false;

    startSlowMotionEffects();

    cameraMode = 'follow';
    ballVelocity = calculateInitialVelocity();

    ball.userData.rotationSpeed = new THREE.Vector3(
        (Math.random() - 0.5) * 0.02,
        (Math.random() - 0.5) * 0.015,
        (Math.random() - 0.5) * 0.01
    );

    hideTrajectory();
}

function startSlowMotionEffects() {
    isSlowMotion = true;
    slowMotionFactor = 0.3;
    zoomStartTime = Date.now();
    originalFov = camera.fov;
    addVisualEffects();
}

function endSlowMotionEffects() {
    isSlowMotion = false;
    slowMotionFactor = 1.0;
    
    const returnToOriginalFov = () => {
        const progress = Math.min(1, (Date.now() - zoomStartTime - zoomDuration) / 500);
        camera.fov = THREE.MathUtils.lerp(targetFov, originalFov, progress);
        camera.updateProjectionMatrix();
        
        if (progress < 1) {
            requestAnimationFrame(returnToOriginalFov);
        }
    };
    
    returnToOriginalFov();
    removeVisualEffects();
}

function addVisualEffects() {
    const vignette = document.createElement('div');
    vignette.style.position = 'fixed';
    vignette.style.top = '0';
    vignette.style.left = '0';
    vignette.style.width = '100%';
    vignette.style.height = '100%';
    vignette.style.background = 'radial-gradient(circle at center, transparent 40%, rgba(0,0,0,0.3) 100%)';
    vignette.style.pointerEvents = 'none';
    vignette.style.zIndex = '1000';
    vignette.id = 'vignette-effect';
    document.body.appendChild(vignette);
    
    //renderer.domElement.style.filter = 'saturate(1.5) contrast(1.2)';
}

function removeVisualEffects() {
    const vignette = document.getElementById('vignette-effect');
    if (vignette) {
        document.body.removeChild(vignette);
    }
    
    renderer.domElement.style.filter = 'none';
}

function animate() {
    requestAnimationFrame(animate);

    const currentTime = clock.getElapsedTime();
    const deltaTime = Math.min(0.1, currentTime - previousTime);
    previousTime = currentTime;

    if (isHoldingBall) updateThrowParameters();

    if (inMotion) {
        if (isSlowMotion && Date.now() - zoomStartTime < zoomDuration) {
            const progress = Math.min(1, (Date.now() - zoomStartTime) / zoomDuration);
            camera.fov = THREE.MathUtils.lerp(originalFov, targetFov, progress);
            camera.updateProjectionMatrix();
        }
        
        // КОРРЕКТНОЕ ОБНОВЛЕНИЕ ФИЗИКИ С ПРАВИЛЬНЫМ DELTATIME
        const effectiveDelta = isSlowMotion ? deltaTime * slowMotionFactor : deltaTime;
        
        ballVelocity.y += g * effectiveDelta;
        ball.position.x += ballVelocity.x * effectiveDelta;
        ball.position.y += ballVelocity.y * effectiveDelta;
        ball.position.z += ballVelocity.z * effectiveDelta;

        if (ball.userData.rotationSpeed) {
            ball.rotation.x += ball.userData.rotationSpeed.x * effectiveDelta;
            ball.rotation.y += ball.userData.rotationSpeed.y * effectiveDelta;
            ball.rotation.z += ball.userData.rotationSpeed.z * effectiveDelta;
        }

        checkBackboardCollision();
        const scored = checkBasketScore();
        
        if ((scored || ball.position.y < floorY) && isSlowMotion) {
            endSlowMotionEffects();
        }
        
        if (isSlowMotion && Date.now() - zoomStartTime > 3000) {
            endSlowMotionEffects();
        }

        updateCamera();

        const BALL_RADIUS = 0.32;
        const COURT_LEFT = -10 + BALL_RADIUS;
        const COURT_RIGHT = 10 - BALL_RADIUS;
        const COURT_BACK = -10 + BALL_RADIUS;
        const COURT_FRONT = 12 - BALL_RADIUS;

        if (ball.position.y < floorY) {
            if (ballVelocity.y < 0) {
                ball.position.y = floorY;
                ballVelocity.y *= -0.45;
                ballVelocity.x *= 0.77;
                ballVelocity.z *= 0.77;
                bounces++;
                if (bounces >= 2 || ballVelocity.length() < 0.15) setTimeout(() => resetBall(), 900);
            }
        }

        if (ball.position.x < COURT_LEFT) {
            ball.position.x = COURT_LEFT;
            if (ballVelocity.x < 0) ballVelocity.x *= -0.62;
            ballVelocity.y *= 0.88;
            ballVelocity.z *= 0.93;
        }

        if (ball.position.x > COURT_RIGHT) {
            ball.position.x = COURT_RIGHT;
            if (ballVelocity.x > 0) ballVelocity.x *= -0.62;
            ballVelocity.y *= 0.88;
            ballVelocity.z *= 0.93;
        }

        if (ball.position.z < COURT_BACK) {
            ball.position.z = COURT_BACK;
            if (ballVelocity.z < 0) ballVelocity.z *= -0.62;
            ballVelocity.x *= 0.93;
            ballVelocity.y *= 0.88;
        }

        if (ball.position.z > COURT_FRONT) {
            ball.position.z = COURT_FRONT;
            if (ballVelocity.z > 0) ballVelocity.z *= -0.62;
            ballVelocity.x *= 0.93;
            ballVelocity.y *= 0.88;
        }
    }

    controls.update();
    renderer.render(scene, camera);
}

animate();

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

setTimeout(() => {
    instructions.style.opacity = '0.5';
}, 8000);

// Обработчики событий
document.addEventListener('keydown', (e) => {
    switch(e.code) {
        case 'ArrowUp': arrowUpPressed = true; break;
        case 'ArrowDown': arrowDownPressed = true; break;
        case 'ArrowLeft': arrowLeftPressed = true; break;
        case 'ArrowRight': arrowRightPressed = true; break;
        case 'Space':
            if (isHoldingBall) shootBall();
            else if (!inMotion) resetBall();
            break;
    }
    e.preventDefault();
});

document.addEventListener('keyup', (e) => {
    switch(e.code) {
        case 'ArrowUp': arrowUpPressed = false; break;
        case 'ArrowDown': arrowDownPressed = false; break;
        case 'ArrowLeft': arrowLeftPressed = false; break;
        case 'ArrowRight': arrowRightPressed = false; break;
    }
});

document.getElementById("shoot-btn").onclick = shootBall;

renderer.domElement.addEventListener('mousedown', (e) => {
    if (e.button === 0 && !inMotion) {
        isHoldingBall = true;
        resetBall();
    }
});

renderer.domElement.addEventListener('mouseup', (e) => {
    if (e.button === 0 && isHoldingBall) shootBall();
});

renderer.domElement.addEventListener('touchstart', (e) => {
    e.preventDefault();
    if (!inMotion) {
        isTouchPressed = true;
        touchStartTime = Date.now();
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
        isHoldingBall = true;
        resetBall();
    }
});

renderer.domElement.addEventListener('touchmove', (e) => {
    e.preventDefault();
    if (isTouchPressed && isHoldingBall) {
        const touchX = e.touches[0].clientX;
        const touchY = e.touches[0].clientY;

        const deltaX = (touchX - touchStartX) / window.innerWidth;
        const deltaY = (touchStartY - touchY) / window.innerHeight;

        throwDistance = Math.max(0, Math.min(1, 0.5 + deltaX * 2));
        throwAngle = Math.max(0, Math.min(1, 0.5 + deltaY * 2));

        updatePowerBar();
        updateTrajectory();
    }
});

renderer.domElement.addEventListener('touchend', (e) => {
    e.preventDefault();
    if (isTouchPressed && isHoldingBall) {
        shootBall();
    }
    isTouchPressed = false;
});