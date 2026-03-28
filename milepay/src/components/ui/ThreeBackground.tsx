'use client';

import { useEffect, useRef } from 'react';

declare global {
    interface Window { THREE: any; }
}

const NODE_COUNT   = 85;
const CONNECT_DIST = 28;
const MAX_LINES    = 450;
const SPEED        = 0.030;
const ROT_Y        = 0.00062;
const ROT_X        = 0.00016;
const CDN          = 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.min.js';

export default function ThreeBackground() {
    const canvasRef  = useRef<HTMLCanvasElement>(null);
    const cleanupRef = useRef<(() => void) | null>(null);

    useEffect(() => {
        if (window.innerWidth < 768) return;

        const initScene = () => {
            if (!canvasRef.current || !window.THREE) return;
            const THREE = window.THREE;
            const canvas = canvasRef.current;

            let W = window.innerWidth;
            let H = window.innerHeight;
            const CD2 = CONNECT_DIST * CONNECT_DIST;

            /* ── Renderer ── */
            const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true });
            renderer.setSize(W, H);
            renderer.setPixelRatio(1);
            renderer.setClearColor(0x000000, 0);

            /* ── Scene / Camera ── */
            const scene  = new THREE.Scene();
            const camera = new THREE.PerspectiveCamera(55, W / H, 0.1, 500);
            camera.position.z = 115;

            /* ── Node data ── */
            const BX = 78, BY = 56, BZ = 36;
            const nodes = Array.from({ length: NODE_COUNT }, () => ({
                x:  (Math.random() - 0.5) * BX * 2,
                y:  (Math.random() - 0.5) * BY * 2,
                z:  (Math.random() - 0.5) * BZ * 2,
                vx: (Math.random() - 0.5) * SPEED,
                vy: (Math.random() - 0.5) * SPEED,
                vz: (Math.random() - 0.5) * SPEED * 0.5,
            }));

            /* ── Points ── */
            const ptPos = new Float32Array(NODE_COUNT * 3);
            const ptGeo = new THREE.BufferGeometry();
            ptGeo.setAttribute('position', new THREE.BufferAttribute(ptPos, 3));
            const ptMat = new THREE.PointsMaterial({
                color: 0x6366f1, size: 1.6,
                transparent: true, opacity: 0.55, sizeAttenuation: true,
            });
            const ptMesh = new THREE.Points(ptGeo, ptMat);

            /* ── Lines ── */
            const lnPos = new Float32Array(MAX_LINES * 6);
            const lnGeo = new THREE.BufferGeometry();
            lnGeo.setAttribute('position', new THREE.BufferAttribute(lnPos, 3));
            lnGeo.setDrawRange(0, 0);
            const lnMat = new THREE.LineBasicMaterial({
                color: 0x6366f1, transparent: true, opacity: 0.13,
            });
            const lnMesh = new THREE.LineSegments(lnGeo, lnMat);

            /* ── Group ── */
            const group = new THREE.Group();
            group.add(ptMesh);
            group.add(lnMesh);
            scene.add(group);

            /* ── Animation loop ── */
            let rafId: number;

            const tick = () => {
                rafId = requestAnimationFrame(tick);

                for (let i = 0; i < NODE_COUNT; i++) {
                    const n = nodes[i];
                    n.x += n.vx; n.y += n.vy; n.z += n.vz;
                    if (n.x >  BX || n.x < -BX) n.vx *= -1;
                    if (n.y >  BY || n.y < -BY) n.vy *= -1;
                    if (n.z >  BZ || n.z < -BZ) n.vz *= -1;
                    ptPos[i * 3]     = n.x;
                    ptPos[i * 3 + 1] = n.y;
                    ptPos[i * 3 + 2] = n.z;
                }
                ptGeo.attributes.position.needsUpdate = true;

                let li = 0;
                outer:
                for (let i = 0; i < NODE_COUNT; i++) {
                    for (let j = i + 1; j < NODE_COUNT; j++) {
                        if (li >= MAX_LINES) break outer;
                        const dx = nodes[i].x - nodes[j].x;
                        const dy = nodes[i].y - nodes[j].y;
                        const dz = nodes[i].z - nodes[j].z;
                        if (dx * dx + dy * dy + dz * dz < CD2) {
                            lnPos[li * 6]     = nodes[i].x;
                            lnPos[li * 6 + 1] = nodes[i].y;
                            lnPos[li * 6 + 2] = nodes[i].z;
                            lnPos[li * 6 + 3] = nodes[j].x;
                            lnPos[li * 6 + 4] = nodes[j].y;
                            lnPos[li * 6 + 5] = nodes[j].z;
                            li++;
                        }
                    }
                }
                lnGeo.attributes.position.needsUpdate = true;
                lnGeo.setDrawRange(0, li * 2);

                group.rotation.y += ROT_Y;
                group.rotation.x += ROT_X;

                renderer.render(scene, camera);
            };

            tick();

            /* ── Resize ── */
            const onResize = () => {
                if (window.innerWidth < 768) { cancelAnimationFrame(rafId); return; }
                W = window.innerWidth; H = window.innerHeight;
                camera.aspect = W / H;
                camera.updateProjectionMatrix();
                renderer.setSize(W, H);
            };
            window.addEventListener('resize', onResize);

            /* ── Store cleanup ── */
            cleanupRef.current = () => {
                cancelAnimationFrame(rafId);
                window.removeEventListener('resize', onResize);
                renderer.dispose();
                ptGeo.dispose(); ptMat.dispose();
                lnGeo.dispose(); lnMat.dispose();
            };
        };

        /* ── Load Three.js if not already present ── */
        if (window.THREE) {
            initScene();
        } else {
            const existing = document.querySelector<HTMLScriptElement>(`script[src="${CDN}"]`);
            if (existing) {
                // Script tag already in DOM but not finished loading
                existing.addEventListener('load', initScene);
            } else {
                const script = document.createElement('script');
                script.src   = CDN;
                script.async = true;
                script.addEventListener('load', initScene);
                document.head.appendChild(script);
            }
        }

        return () => {
            cleanupRef.current?.();
            cleanupRef.current = null;
        };
    }, []);

    return (
        <canvas
            ref={canvasRef}
            className="three-bg-canvas"
            aria-hidden="true"
            style={{
                position: 'fixed',
                inset: 0,
                width:  '100vw',
                height: '100vh',
                zIndex: -1,
                pointerEvents: 'none',
                display: 'block',
            }}
        />
    );
}
