import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

const ParticleBackground = () => {
  const containerRef = useRef();

  useEffect(() => {
    let animationFrameId;
    const container = containerRef.current;
    if (!container) return;

    // 1. Scene setup
    const scene = new THREE.Scene();
    
    // 2. Camera setup
    const camera = new THREE.PerspectiveCamera(
      60,
      window.innerWidth / window.innerHeight,
      1,
      1000
    );
    camera.position.z = 400;

    // 3. Renderer setup
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    // 4. Create glowing particle texture dynamically
    const createParticleTexture = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 64;
      canvas.height = 64;
      const ctx = canvas.getContext('2d');

      const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
      gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
      gradient.addColorStop(0.2, 'rgba(198, 183, 255, 0.8)'); // Lavender
      gradient.addColorStop(0.5, 'rgba(109, 74, 255, 0.3)');  // Violet
      gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');

      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, 64, 64);

      return new THREE.CanvasTexture(canvas);
    };

    const particleTexture = createParticleTexture();

    // 5. Particles Geometry (Stellar Field)
    const particleCount = 1800;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const sizes = new Float32Array(particleCount);
    const speed = [];

    const color1 = new THREE.Color('#6D4AFF'); // Cosmic Violet
    const color2 = new THREE.Color('#FFB347'); // Neon Amber
    const color3 = new THREE.Color('#C6B7FF'); // Lavender

    for (let i = 0; i < particleCount; i++) {
      // Random coordinates in space
      positions[i * 3] = (Math.random() - 0.5) * 800;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 800;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 800;

      // Color blending (mostly violet and lavender, with some amber sparkles)
      const rand = Math.random();
      let chosenColor;
      if (rand < 0.6) {
        chosenColor = color1.clone().lerp(color3, Math.random());
      } else if (rand < 0.85) {
        chosenColor = color3;
      } else {
        chosenColor = color2;
      }

      colors[i * 3] = chosenColor.r;
      colors[i * 3 + 1] = chosenColor.g;
      colors[i * 3 + 2] = chosenColor.b;

      sizes[i] = Math.random() * 8 + 2;

      // Speed multipliers for drifting motion
      speed.push({
        x: (Math.random() - 0.5) * 0.1,
        y: (Math.random() - 0.5) * 0.1 + 0.05, // slow upward drift
        z: (Math.random() - 0.5) * 0.05
      });
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    // 6. Material setup
    const material = new THREE.PointsMaterial({
      size: 4,
      map: particleTexture,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      vertexColors: true
    });

    const particles = new THREE.Points(geometry, material);
    scene.add(particles);

    // 7. Nebula ambient light glow points
    const bgGlowGeometry = new THREE.BufferGeometry();
    const bgCount = 5;
    const bgPositions = new Float32Array(bgCount * 3);
    const bgColors = new Float32Array(bgCount * 3);

    for (let i = 0; i < bgCount; i++) {
      bgPositions[i * 3] = (Math.random() - 0.5) * 400;
      bgPositions[i * 3 + 1] = (Math.random() - 0.5) * 400;
      bgPositions[i * 3 + 2] = (Math.random() - 0.5) * 200 - 100;

      // Deep purple/magenta for nebula clouds
      bgColors[i * 3] = 0.17; // R
      bgColors[i * 3 + 1] = 0.07; // G
      bgColors[i * 3 + 2] = 0.3; // B
    }

    bgGlowGeometry.setAttribute('position', new THREE.BufferAttribute(bgPositions, 3));
    bgGlowGeometry.setAttribute('color', new THREE.BufferAttribute(bgColors, 3));

    const bgGlowMaterial = new THREE.PointsMaterial({
      size: 350,
      map: particleTexture,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      opacity: 0.35,
      vertexColors: true
    });

    const nebulae = new THREE.Points(bgGlowGeometry, bgGlowMaterial);
    scene.add(nebulae);

    // Mouse interaction parameters
    let mouseX = 0;
    let mouseY = 0;
    let targetX = 0;
    let targetY = 0;

    const handleMouseMove = (event) => {
      mouseX = (event.clientX - window.innerWidth / 2) * 0.05;
      mouseY = (event.clientY - window.innerHeight / 2) * 0.05;
    };

    window.addEventListener('mousemove', handleMouseMove);

    // Resize handler
    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };

    window.addEventListener('resize', handleResize);

    // 8. Animation Loop
    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);

      // Smooth mouse follow (interpolation)
      targetX += (mouseX - targetX) * 0.05;
      targetY += (mouseY - targetY) * 0.05;

      particles.rotation.y = targetX * 0.005;
      particles.rotation.x = targetY * 0.005;
      nebulae.rotation.y = targetX * 0.002;

      // Particle drifting physics (slow rising loop)
      const positionsArr = geometry.attributes.position.array;
      for (let i = 0; i < particleCount; i++) {
        // Drift position
        positionsArr[i * 3] += speed[i].x;
        positionsArr[i * 3 + 1] += speed[i].y;
        positionsArr[i * 3 + 2] += speed[i].z;

        // Reset if drifted too far upwards
        if (positionsArr[i * 3 + 1] > 400) {
          positionsArr[i * 3 + 1] = -400;
        }
        // Boundaries checks
        if (positionsArr[i * 3] > 400) positionsArr[i * 3] = -400;
        if (positionsArr[i * 3] < -400) positionsArr[i * 3] = 400;
      }
      geometry.attributes.position.needsUpdate = true;

      // Rotate starfield slowly on its own axis
      particles.rotation.z += 0.0005;

      renderer.render(scene, camera);
    };

    animate();

    // Clean up on component unmount
    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
      particleTexture.dispose();
      bgGlowMaterial.dispose();
      material.dispose();
      geometry.dispose();
      bgGlowGeometry.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 -z-50 bg-[#07070A] pointer-events-none"
      style={{
        background: 'radial-gradient(circle at center, #0e0d1d 0%, #07070a 100%)'
      }}
    />
  );
};

export default ParticleBackground;
