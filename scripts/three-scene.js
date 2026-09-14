import * as THREE from "../assets/vendor/three/three.module.min.js";

/* Uma unica cena: planos conectados representam interface, logica e dados.
   Nenhum modelo, textura externa, shadow map ou pos-processamento. */
export function createThreeScene({ host, canvas, context, onLost }) {
    const resources = new Set();
    const track = resource => { resources.add(resource); return resource; };
    const renderer = new THREE.WebGLRenderer({ canvas, context, alpha: true, antialias: false });
    // Uma inicializacao interrompida tambem precisa liberar recursos ja criados.
    try {
        renderer.setClearColor(0x050816, 0);
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        const scene = new THREE.Scene();
        scene.fog = new THREE.Fog(0x050816, 9, 19);
        const camera = new THREE.PerspectiveCamera(40, 1, .1, 30);
        camera.position.set(0, 0, 11);
        scene.add(new THREE.HemisphereLight(0xcbddeb, 0x0b1325, 2.2));
        const key = new THREE.DirectionalLight(0xa0d9f1, 3);
        key.position.set(4, 5, 6); scene.add(key);
        const rim = new THREE.PointLight(0x9b8ab8, 10, 16);
        rim.position.set(-4, -1, 4); scene.add(rim);
        const system = new THREE.Group();
        scene.add(system);

        // Tres molduras em profundidades diferentes, enquadrando a fotografia.
        const frameShape = track(new THREE.BoxGeometry(4.25, 5.2, .1));
        const frameGeometry = track(new THREE.EdgesGeometry(frameShape));
        const frames = [];
        for (let i = 0; i < 3; i++) {
            const material = track(new THREE.LineBasicMaterial({ color: i === 1 ? 0x829bc2 : 0x7daec5, transparent: true, opacity: .24 - i * .04 }));
            const frame = new THREE.LineSegments(frameGeometry, material);
            frame.position.set((i - 1) * .15, 0, -1.4 + i * .65);
            frame.rotation.set(.1 + i * .035, -.12, -.12 + i * .12);
            system.add(frame); frames.push(frame);
        }

        // Nos e conexoes compartilham geometrias. Movimento independente, arestas acompanham os nos.
        const nodeGeometry = track(new THREE.OctahedronGeometry(.085, 0));
        const nodeMaterial = track(new THREE.MeshStandardMaterial({ color: 0x81b8ce, metalness: .35, roughness: .38 }));
        const nodes = [], nodePositions = [];
        for (let i = 0; i < 24; i++) {
            const angle = i / 24 * Math.PI * 2;
            const base = new THREE.Vector3(Math.cos(angle) * (2.9 + .15 * Math.sin(i * 3)), Math.sin(angle) * 3.15, Math.sin(i * 2.4) * .65);
            const node = new THREE.Mesh(nodeGeometry, nodeMaterial);
            node.position.copy(base); system.add(node); nodes.push(node); nodePositions.push(base);
        }
        const connections = [];
        for (let i = 0; i < 24; i++) {
            connections.push([i, (i + 1) % 24]);
            if (i % 3 === 0) connections.push([i, (i + 3) % 24]);
        }
        const lineData = new Float32Array(connections.length * 6);
        const linesGeometry = track(new THREE.BufferGeometry());
        linesGeometry.setAttribute("position", new THREE.BufferAttribute(lineData, 3).setUsage(THREE.DynamicDrawUsage));
        const linesMaterial = track(new THREE.LineBasicMaterial({ color: 0x7fa3b9, transparent: true, opacity: .2 }));
        const lines = new THREE.LineSegments(linesGeometry, linesMaterial);
        lines.frustumCulled = false; system.add(lines);

        // Pequenos modulos solidos trazem iluminacao e volume real aos planos laterais.
        const boxGeometry = track(new THREE.BoxGeometry(.45, .45, .45));
        const boxMaterial = track(new THREE.MeshStandardMaterial({ color: 0x466680, metalness: .4, roughness: .3 }));
        const edgeGeometry = track(new THREE.EdgesGeometry(boxGeometry));
        const edgeMaterial = track(new THREE.LineBasicMaterial({ color: 0x9fc6d8, transparent: true, opacity: .5 }));
        const modules = [];
        for (const [x, y, z] of [[-2.55, 1.1, 1.2], [2.45, -1.6, .8]]) {
            const module = new THREE.Mesh(boxGeometry, boxMaterial);
            module.add(new THREE.LineSegments(edgeGeometry, edgeMaterial));
            module.position.set(x, y, z); module.rotation.set(.4, .5, .15);
            system.add(module); modules.push(module);
        }
        const orbit = new THREE.Mesh(
            track(new THREE.TorusGeometry(.26, .014, 6, 40)),
            track(new THREE.MeshStandardMaterial({ color: 0x8db1bd, roughness: .4, metalness: .45 }))
        );
        orbit.position.set(-2.1, -2.35, .9); orbit.rotation.x = .5; system.add(orbit);
        const particlesGeometry = track(new THREE.BufferGeometry());
        const particlesData = new Float32Array(48 * 3);
        let seed = 42;
        const random = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
        for (let i = 0; i < particlesData.length; i += 3) {
            particlesData[i] = (random() - .5) * 9;
            particlesData[i + 1] = (random() - .5) * 8;
            particlesData[i + 2] = -1 - random() * 4;
        }
        particlesGeometry.setAttribute("position", new THREE.BufferAttribute(particlesData, 3));
        const particles = new THREE.Points(particlesGeometry, track(new THREE.PointsMaterial({ color: 0xb0c6d2, size: .022, transparent: true, opacity: .38, depthWrite: false })));
        scene.add(particles);
        canvas.setAttribute("aria-hidden", "true");
        host.append(canvas);
        let width = 1, height = 1, hostTop = 0, lastRender = -1, elapsed = 0;
        let quality = "", pixelRatio = 1, slowFrames = 0, samples = 0, degraded = false, disposed = false;
        let appliedWidth = 0, appliedHeight = 0;
        const handleLost = event => { event.preventDefault(); if (!disposed) onLost(); };
        canvas.addEventListener("webglcontextlost", handleLost);
        const api = {
            active: true,
            measure(state) {
                if (state.layoutDirty) {
                    const rect = host.getBoundingClientRect();
                    width = Math.max(1, rect.width); height = Math.max(1, rect.height);
                    hostTop = rect.top + state.y;
                }
            },
            update(state) {
                if (disposed || !api.active || !state.motion || !state.visible) return false;
                elapsed += state.dt;
                const low = state.width <= 1024 || !state.fine || degraded;
                const nextQuality = low ? "economy" : "full";
                const nextDpr = Math.min(devicePixelRatio || 1, low ? 1 : 1.5);
                if (quality !== nextQuality || pixelRatio !== nextDpr || width !== appliedWidth || height !== appliedHeight) {
                    quality = nextQuality; pixelRatio = nextDpr;
                    renderer.setPixelRatio(pixelRatio); renderer.setSize(width, height, false);
                    camera.aspect = width / height;
                    camera.position.z = camera.aspect < .9 ? 12.5 : 11;
                    camera.updateProjectionMatrix();
                    appliedWidth = width; appliedHeight = height;
                    particlesGeometry.setDrawRange(0, low ? 16 : 48);
                    nodes.forEach((node, i) => { node.visible = !low || i % 2 === 0; });
                    modules[1].visible = !low; orbit.visible = !low;
                    host.dataset.quality = quality;
                }
                // Mesmo loop da interface; desenho limitado a 30/60 fps.
                if (elapsed - lastRender < (low ? 1 / 30 : 1 / 60) - .002) return true;
                lastRender = elapsed;
                const scroll = Math.max(-1, Math.min(1, (state.y - hostTop) / height));
                const px = state.fine && state.pointerActive ? (state.x / state.width - .5) * 2 : 0;
                const py = state.fine && state.pointerActive ? (state.pointerY / state.height - .5) * 2 : 0;
                const ease = 1 - Math.exp(-3 * state.dt);
                system.rotation.y += (px * .12 + Math.sin(elapsed * .14) * .025 - system.rotation.y) * ease;
                system.rotation.x += (py * .07 + scroll * .1 - system.rotation.x) * ease;
                system.position.y = scroll * .3;
                key.position.x = 4 + px;
                frames.forEach((frame, i) => { frame.rotation.z = -.12 + i * .12 + Math.sin(elapsed * .12 + i) * .02; });
                nodes.forEach((node, i) => {
                    node.position.y = nodePositions[i].y + Math.sin(elapsed * .35 + i) * .045;
                    node.rotation.y = elapsed * .1 + i;
                });
                connections.forEach(([a, b], i) => {
                    nodes[a].position.toArray(lineData, i * 6); nodes[b].position.toArray(lineData, i * 6 + 3);
                });
                linesGeometry.attributes.position.needsUpdate = true;
                modules.forEach((module, i) => { module.rotation.y = .5 + Math.sin(elapsed * .16 + i) * .22; module.rotation.z = .15 + Math.sin(elapsed * .2) * .1; });
                orbit.rotation.y = elapsed * .07;
                const start = performance.now();
                renderer.render(scene, camera);
                // Reducao conservadora se o custo de submissao persistir alto; nao e uma medicao da GPU.
                if (!degraded && !low) {
                    samples++;
                    if (performance.now() - start > 12) slowFrames++;
                    if (samples >= 120) { degraded = slowFrames > 24; samples = 0; slowFrames = 0; }
                }
                return true;
            },
            dispose() {
                if (disposed) return;
                disposed = true; canvas.removeEventListener("webglcontextlost", handleLost);
                resources.forEach(resource => resource.dispose()); resources.clear();
                scene.clear(); renderer.dispose(); renderer.forceContextLoss(); canvas.remove();
            }
        };
        return api;
    } catch (error) {
        resources.forEach(resource => resource.dispose()); resources.clear();
        renderer.dispose(); renderer.forceContextLoss(); canvas.remove();
        throw error;
    }
}
