import { useEffect, useRef } from "react";
import * as THREE from "three";

export default function DashboardWidget3D({ streak = 0 }) {
  const mountRef = useRef(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 220;
    const height = container.clientHeight || 180;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 50);
    camera.position.z = 4.2;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      renderer.setSize(width, height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
      container.appendChild(renderer.domElement);
    } catch {
      return;
    }

    // Determine color scheme based on streak
    const primaryColor = streak >= 14 ? 0xf59e0b : streak >= 7 ? 0x8b5cf6 : 0x06b6d4;
    const emissiveColor = streak >= 14 ? 0xd97706 : streak >= 7 ? 0x6d28d9 : 0x0891b2;

    const group = new THREE.Group();
    scene.add(group);

    // Main floating habit core: Octahedron
    const coreGeo = new THREE.OctahedronGeometry(1.0, 0);
    const coreMat = new THREE.MeshStandardMaterial({
      color: primaryColor,
      emissive: emissiveColor,
      emissiveIntensity: 0.7,
      roughness: 0.2,
      metalness: 0.85,
      wireframe: false,
    });
    const core = new THREE.Mesh(coreGeo, coreMat);
    group.add(core);

    // Outer wireframe ring
    const ringGeo = new THREE.TorusGeometry(1.6, 0.02, 16, 64);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.6,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = Math.PI / 3;
    group.add(ring);

    // Second intersecting ring
    const ring2Geo = new THREE.TorusGeometry(1.4, 0.015, 16, 64);
    const ring2Mat = new THREE.MeshBasicMaterial({
      color: 0xa855f7,
      transparent: true,
      opacity: 0.5,
    });
    const ring2 = new THREE.Mesh(ring2Geo, ring2Mat);
    ring2.rotation.y = Math.PI / 4;
    group.add(ring2);

    // Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
    scene.add(ambientLight);

    const pointLight = new THREE.PointLight(primaryColor, 2.8, 10);
    pointLight.position.set(2, 2, 3);
    scene.add(pointLight);

    let animationId;
    let clock = new THREE.Clock();

    const animate = () => {
      animationId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      group.rotation.y = t * 0.45;
      group.rotation.x = Math.sin(t * 0.5) * 0.2;
      core.rotation.y = t * 0.6;
      core.rotation.z = Math.sin(t * 0.3) * 0.3;
      ring.rotation.z = t * 0.3;
      ring2.rotation.x = -t * 0.25;

      renderer.render(scene, camera);
    };

    animate();

    const handleResize = () => {
      if (!container || !renderer) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener("resize", handleResize);

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener("resize", handleResize);
      if (container && renderer.domElement && container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      coreGeo.dispose();
      coreMat.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      ring2Geo.dispose();
      ring2Mat.dispose();
      renderer.dispose();
    };
  }, [streak]);

  return (
    <div className="dashboard-3d-widget-wrapper">
      <div ref={mountRef} className="dashboard-3d-canvas" />
      <div className="widget-3d-glow" />
    </div>
  );
}
