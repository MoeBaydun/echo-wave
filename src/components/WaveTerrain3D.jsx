import { useEffect, useRef } from 'react';
import * as THREE from 'three';

/**
 * Interactive 3D Wave Terrain Mesh (Three.js)
 * Ripples like sound waves on pointer movement and shifts depth on scroll.
 */
export default function WaveTerrain3D() {
  const mountRef = useRef(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x05040a, 0.055);

    const camera = new THREE.PerspectiveCamera(58, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.set(0, 4.2, 10.5);
    camera.lookAt(0, -0.5, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x05040a, 1);
    container.appendChild(renderer.domElement);

    const planeGeo = new THREE.PlaneGeometry(34, 24, 64, 48);
    planeGeo.rotateX(-Math.PI / 2);

    const planeMat = new THREE.MeshBasicMaterial({
      color: 0x8b5cf6,
      wireframe: true,
      transparent: true,
      opacity: 0.42,
    });
    const terrain = new THREE.Mesh(planeGeo, planeMat);
    terrain.position.y = -1.8;
    scene.add(terrain);

    // Secondary glowing cyan node particles hovering over terrain
    const pGeo = new THREE.BufferGeometry();
    const pCount = 260;
    const pPos = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i++) {
      pPos[i * 3] = (Math.random() - 0.5) * 28;
      pPos[i * 3 + 1] = Math.random() * 6 - 0.6;
      pPos[i * 3 + 2] = (Math.random() - 0.5) * 18;
    }
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    const pMat = new THREE.PointsMaterial({
      size: 0.07,
      color: 0x22d3ee,
      transparent: true,
      opacity: 0.72,
    });
    const stars = new THREE.Points(pGeo, pMat);
    scene.add(stars);

    const basePositions = planeGeo.attributes.position.array.slice();
    const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    let scrollProg = 0;
    let smoothScroll = 0;

    const onMove = (e) => {
      mouse.tx = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.ty = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    const onScroll = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      scrollProg = window.scrollY / max;
    };
    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);

    const colorViolet = new THREE.Color(0x8b5cf6);
    const colorCyan = new THREE.Color(0x22d3ee);
    const clock = new THREE.Clock();
    let rafId;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      mouse.x += (mouse.tx - mouse.x) * 0.06;
      mouse.y += (mouse.ty - mouse.y) * 0.06;
      smoothScroll += (scrollProg - smoothScroll) * 0.05;

      // Deform terrain vertices into organic sound-wave ripples
      const posAttr = planeGeo.attributes.position;
      const arr = posAttr.array;
      const mx = mouse.x * 10;
      const mz = -mouse.y * 8;

      for (let i = 0; i < arr.length; i += 3) {
        const bx = basePositions[i];
        const bz = basePositions[i + 2];
        const dist = Math.hypot(bx - mx, bz - mz);
        const ripple = Math.sin(dist * 0.9 - t * 3.0) * Math.exp(-dist * 0.14) * 1.45;
        const wave =
          Math.sin(bx * 0.35 + t * 0.9) * 0.55 +
          Math.cos(bz * 0.4 + t * 0.7) * 0.45;
        arr[i + 1] = wave + ripple;
      }
      posAttr.needsUpdate = true;

      // Color gently shifts violet -> cyan while scrolling
      planeMat.color.copy(colorViolet).lerp(colorCyan, smoothScroll * 0.85);

      camera.position.x = mouse.x * 1.6;
      camera.position.y = 4.2 - smoothScroll * 1.2 + mouse.y * 0.6;
      camera.position.z = 10.5 - smoothScroll * 3.4;
      camera.lookAt(0, -0.4, 0);

      stars.rotation.y = t * 0.025 + mouse.x * 0.08;

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      planeGeo.dispose();
      planeMat.dispose();
      pGeo.dispose();
      pMat.dispose();
      renderer.dispose();
      if (container.contains(renderer.domElement)) container.removeChild(renderer.domElement);
    };
  }, []);

  return <div ref={mountRef} className="wave-canvas" aria-hidden="true" />;
}
