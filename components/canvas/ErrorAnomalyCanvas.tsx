"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";

export default function ErrorAnomalyCanvas() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // 1. Scene, Camera, Renderer
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x050505, 0.0022);

    const camera = new THREE.PerspectiveCamera(
      55,
      container.clientWidth / container.clientHeight,
      1,
      1200
    );
    camera.position.z = 380;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setClearColor(0x050505, 1);
    container.appendChild(renderer.domElement);

    // 2. Central Anomaly: Multi-tier Crystalline Wireframe Icosahedron & Dodecahedron
    const icoGeometry = new THREE.IcosahedronGeometry(75, 1);
    const icoWireframe = new THREE.WireframeGeometry(icoGeometry);
    const icoLineMaterial = new THREE.LineBasicMaterial({
      color: 0xd4af37, // Sovereign Gold accent
      transparent: true,
      opacity: 0.35,
      blending: THREE.AdditiveBlending,
    });
    const icoMesh = new THREE.LineSegments(icoWireframe, icoLineMaterial);
    scene.add(icoMesh);

    // Inner Core Cube / Anomaly
    const innerGeometry = new THREE.OctahedronGeometry(42, 0);
    const innerWireframe = new THREE.WireframeGeometry(innerGeometry);
    const innerLineMaterial = new THREE.LineBasicMaterial({
      color: 0xef4444, // Quantum red / statutory anomaly highlight
      transparent: true,
      opacity: 0.6,
      blending: THREE.AdditiveBlending,
    });
    const innerMesh = new THREE.LineSegments(innerWireframe, innerLineMaterial);
    scene.add(innerMesh);

    // Orbital Ring (Torus)
    const torusGeometry = new THREE.TorusGeometry(120, 0.6, 16, 100);
    const torusMaterial = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.18,
      wireframe: true,
      blending: THREE.AdditiveBlending,
    });
    const torusMesh = new THREE.Mesh(torusGeometry, torusMaterial);
    torusMesh.rotation.x = Math.PI / 3;
    scene.add(torusMesh);

    // Secondary Outer Ring
    const torus2Geometry = new THREE.TorusGeometry(160, 0.4, 16, 100);
    const torus2Material = new THREE.MeshBasicMaterial({
      color: 0xa8a29e,
      transparent: true,
      opacity: 0.12,
      wireframe: true,
      blending: THREE.AdditiveBlending,
    });
    const torus2Mesh = new THREE.Mesh(torus2Geometry, torus2Material);
    torus2Mesh.rotation.y = Math.PI / 4;
    scene.add(torus2Mesh);

    // 3. Particle Starfield / Constellation
    const particleCount = 600;
    const particleGeometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const velocities = new Float32Array(particleCount * 3);

    const goldColor = new THREE.Color(0xd4af37);
    const redColor = new THREE.Color(0xf87171);
    const whiteColor = new THREE.Color(0xffffff);

    for (let i = 0; i < particleCount * 3; i += 3) {
      positions[i] = (Math.random() - 0.5) * 900;
      positions[i + 1] = (Math.random() - 0.5) * 700;
      positions[i + 2] = (Math.random() - 0.5) * 700;

      velocities[i] = (Math.random() - 0.5) * 0.25;
      velocities[i + 1] = (Math.random() - 0.5) * 0.25;
      velocities[i + 2] = (Math.random() - 0.5) * 0.25;

      // Color variation
      const rand = Math.random();
      let pickedColor = whiteColor;
      if (rand > 0.8) pickedColor = goldColor;
      else if (rand < 0.1) pickedColor = redColor;

      colors[i] = pickedColor.r;
      colors[i + 1] = pickedColor.g;
      colors[i + 2] = pickedColor.b;
    }

    particleGeometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    particleGeometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));

    const particleMaterial = new THREE.PointsMaterial({
      size: 2.4,
      vertexColors: true,
      transparent: true,
      opacity: 0.7,
      blending: THREE.AdditiveBlending,
    });

    const particles = new THREE.Points(particleGeometry, particleMaterial);
    scene.add(particles);

    // 4. Mouse Interactive Parallax
    let mouseX = 0;
    let mouseY = 0;
    let targetX = 0;
    let targetY = 0;

    const onMouseMove = (event: MouseEvent) => {
      mouseX = (event.clientX - window.innerWidth / 2) * 0.15;
      mouseY = (event.clientY - window.innerHeight / 2) * 0.15;
    };

    window.addEventListener("mousemove", onMouseMove);

    // 5. Responsive Resize
    const onResize = () => {
      if (!container) return;
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };

    window.addEventListener("resize", onResize);

    // 6. Animation Render Loop
    let animationFrameId: number;
    let clock = new THREE.Clock();

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();

      targetX += (mouseX - targetX) * 0.04;
      targetY += (mouseY - targetY) * 0.04;

      camera.position.x = targetX * 0.4;
      camera.position.y = -targetY * 0.4;
      camera.lookAt(scene.position);

      // Rotate geometric meshes
      icoMesh.rotation.x = elapsed * 0.15;
      icoMesh.rotation.y = elapsed * 0.22;
      icoMesh.rotation.z = Math.sin(elapsed * 0.3) * 0.1;

      innerMesh.rotation.x = -elapsed * 0.3;
      innerMesh.rotation.y = -elapsed * 0.25;

      torusMesh.rotation.z = elapsed * 0.08;
      torusMesh.rotation.y = elapsed * 0.05;

      torus2Mesh.rotation.x = -elapsed * 0.06;
      torus2Mesh.rotation.z = elapsed * 0.04;

      // Pulse particle positions
      const pos = particleGeometry.attributes.position.array as Float32Array;
      for (let i = 0; i < particleCount * 3; i += 3) {
        pos[i] += velocities[i];
        pos[i + 1] += velocities[i + 1];
        pos[i + 2] += velocities[i + 2];

        if (pos[i] < -450 || pos[i] > 450) velocities[i] = -velocities[i];
        if (pos[i + 1] < -350 || pos[i + 1] > 350) velocities[i + 1] = -velocities[i + 1];
        if (pos[i + 2] < -350 || pos[i + 2] > 350) velocities[i + 2] = -velocities[i + 2];
      }
      particleGeometry.attributes.position.needsUpdate = true;
      particles.rotation.y += 0.0004;

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("resize", onResize);
      if (container && renderer.domElement) {
        container.removeChild(renderer.domElement);
      }
      icoGeometry.dispose();
      icoWireframe.dispose();
      icoLineMaterial.dispose();
      innerGeometry.dispose();
      innerWireframe.dispose();
      innerLineMaterial.dispose();
      torusGeometry.dispose();
      torusMaterial.dispose();
      torus2Geometry.dispose();
      torus2Material.dispose();
      particleGeometry.dispose();
      particleMaterial.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div
      ref={mountRef}
      className="absolute inset-0 pointer-events-none z-0 overflow-hidden"
    />
  );
}
