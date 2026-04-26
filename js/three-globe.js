/**
 * Three.js Interactive Particle Globe
 * Creates a futuristic digital network sphere for the hero section.
 */

(function () {
  'use strict';

  // Wait for DOM and Three.js
  function init() {
    const container = document.getElementById('three-globe-container');
    if (!container || typeof THREE === 'undefined') return;

    // ── Configuration ──
    const CONFIG = {
      particleCount: 800,
      globeRadius: 2.2,
      connectionDistance: 0.6,
      maxConnections: 300,
      particleSize: 0.035,
      rotationSpeed: 0.001,
      packetCount: 40,
      colors: {
        primary: new THREE.Color(0x8b5a3c),      // brown accent
        secondary: new THREE.Color(0xa67c52),     // lighter brown
        highlight: new THREE.Color(0xc4654a),     // warm highlight
        line: new THREE.Color(0x8b5a3c),
        packet: new THREE.Color(0xdca375),
        background: 0xffffff
      }
    };

    // ── Scene ──
    const scene = new THREE.Scene();

    // ── Camera ──
    const camera = new THREE.PerspectiveCamera(
      45,
      container.clientWidth / container.clientHeight,
      0.1,
      100
    );
    camera.position.z = 6.5;

    // ── Renderer ──
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance'
    });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0); // transparent
    container.appendChild(renderer.domElement);

    // ── Lighting ──
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);

    const pointLight1 = new THREE.PointLight(0x8b5a3c, 1.2, 20);
    pointLight1.position.set(5, 5, 5);
    scene.add(pointLight1);

    const pointLight2 = new THREE.PointLight(0xa67c52, 0.8, 20);
    pointLight2.position.set(-5, -3, 3);
    scene.add(pointLight2);

    // ── Globe Group (holds particles + lines) ──
    const globeGroup = new THREE.Group();
    scene.add(globeGroup);

    // ── Generate Sphere Points ──
    const positions = [];
    const sizes = [];

    for (let i = 0; i < CONFIG.particleCount; i++) {
      // Fibonacci sphere distribution for even spacing
      const phi = Math.acos(1 - 2 * (i + 0.5) / CONFIG.particleCount);
      const theta = Math.PI * (1 + Math.sqrt(5)) * (i + 0.5);

      const x = CONFIG.globeRadius * Math.sin(phi) * Math.cos(theta);
      const y = CONFIG.globeRadius * Math.sin(phi) * Math.sin(theta);
      const z = CONFIG.globeRadius * Math.cos(phi);

      positions.push(x, y, z);
      sizes.push(CONFIG.particleSize + Math.random() * 0.02);
    }

    // ── Particles (Points) ──
    const particleGeometry = new THREE.BufferGeometry();
    particleGeometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    particleGeometry.setAttribute('size', new THREE.Float32BufferAttribute(sizes, 1));

    // Custom shader material for glowing particles
    const particleMaterial = new THREE.ShaderMaterial({
      uniforms: {
        uColor: { value: CONFIG.colors.primary },
        uHighlightColor: { value: CONFIG.colors.highlight },
        uTime: { value: 0 },
        uHoverIndex: { value: -1 }
      },
      vertexShader: `
        attribute float size;
        varying float vDist;
        varying vec3 vPos;
        void main() {
          vPos = position;
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          vDist = -mvPosition.z;
          gl_PointSize = size * (300.0 / -mvPosition.z);
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        uniform float uTime;
        varying float vDist;
        varying vec3 vPos;
        void main() {
          float dist = length(gl_PointCoord - vec2(0.5));
          if (dist > 0.5) discard;
          
          // Soft glow falloff
          float alpha = 1.0 - smoothstep(0.0, 0.5, dist);
          alpha *= 0.9;
          
          // Subtle shimmer based on position
          float shimmer = 0.85 + 0.15 * sin(uTime * 2.0 + vPos.x * 5.0 + vPos.y * 3.0);
          
          gl_FragColor = vec4(uColor * shimmer, alpha);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });

    const particles = new THREE.Points(particleGeometry, particleMaterial);
    globeGroup.add(particles);

    // ── Connecting Lines ──
    const linePositions = [];
    const lineOpacities = [];
    const posArray = particleGeometry.attributes.position.array;
    const validConnections = []; // For data packets

    for (let i = 0; i < CONFIG.particleCount && linePositions.length / 6 < CONFIG.maxConnections; i++) {
      const x1 = posArray[i * 3];
      const y1 = posArray[i * 3 + 1];
      const z1 = posArray[i * 3 + 2];

      for (let j = i + 1; j < CONFIG.particleCount && linePositions.length / 6 < CONFIG.maxConnections; j++) {
        const x2 = posArray[j * 3];
        const y2 = posArray[j * 3 + 1];
        const z2 = posArray[j * 3 + 2];

        const dx = x1 - x2;
        const dy = y1 - y2;
        const dz = z1 - z2;
        const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);

        if (dist < CONFIG.connectionDistance) {
          linePositions.push(x1, y1, z1, x2, y2, z2);
          const opacity = 1 - dist / CONFIG.connectionDistance;
          lineOpacities.push(opacity, opacity);
          validConnections.push({
            p1: new THREE.Vector3(x1, y1, z1),
            p2: new THREE.Vector3(x2, y2, z2)
          });
        }
      }
    }

    const lineGeometry = new THREE.BufferGeometry();
    lineGeometry.setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3));
    lineGeometry.setAttribute('alpha', new THREE.Float32BufferAttribute(lineOpacities, 1));

    const lineMaterial = new THREE.ShaderMaterial({
      uniforms: {
        uColor: { value: CONFIG.colors.line },
        uTime: { value: 0 }
      },
      vertexShader: `
        attribute float alpha;
        varying float vAlpha;
        void main() {
          vAlpha = alpha;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        uniform float uTime;
        varying float vAlpha;
        void main() {
          float pulse = 0.6 + 0.4 * sin(uTime * 1.5 + vAlpha * 10.0);
          gl_FragColor = vec4(uColor, vAlpha * 0.25 * pulse);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.NormalBlending
    });

    const lines = new THREE.LineSegments(lineGeometry, lineMaterial);
    globeGroup.add(lines);

    // ── Inner Glow Sphere ──
    const glowGeometry = new THREE.SphereGeometry(CONFIG.globeRadius * 0.95, 32, 32);
    const glowMaterial = new THREE.ShaderMaterial({
      uniforms: {
        uColor: { value: CONFIG.colors.secondary },
        uTime: { value: 0 }
      },
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vPosition;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          vPosition = (modelViewMatrix * vec4(position, 1.0)).xyz;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        uniform float uTime;
        varying vec3 vNormal;
        varying vec3 vPosition;
        void main() {
          vec3 viewDir = normalize(-vPosition);
          float fresnel = pow(1.0 - max(dot(viewDir, vNormal), 0.0), 3.0);
          float pulse = 0.85 + 0.15 * sin(uTime * 0.8);
          gl_FragColor = vec4(uColor, fresnel * 0.08 * pulse);
        }
      `,
      transparent: true,
      side: THREE.BackSide,
      depthWrite: false
    });

    const glowSphere = new THREE.Mesh(glowGeometry, glowMaterial);
    globeGroup.add(glowSphere);

    // ── Orbit Rings ──
    const createRing = (radiusIn, radiusOut, color, opacity, rotX, rotY, rotZ) => {
      const geo = new THREE.RingGeometry(radiusIn, radiusOut, 128);
      const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity, side: THREE.DoubleSide });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.rotation.set(rotX, rotY, rotZ);
      globeGroup.add(mesh);
      return mesh;
    };

    const ring = createRing(CONFIG.globeRadius * 1.35, CONFIG.globeRadius * 1.38, CONFIG.colors.primary, 0.12, Math.PI * 0.55, Math.PI * 0.1, 0);
    const ring2 = createRing(CONFIG.globeRadius * 1.55, CONFIG.globeRadius * 1.57, CONFIG.colors.secondary, 0.07, Math.PI * 0.35, 0, Math.PI * 0.2);
    const ring3 = createRing(CONFIG.globeRadius * 1.75, CONFIG.globeRadius * 1.76, CONFIG.colors.highlight, 0.05, Math.PI * 0.15, Math.PI * 0.4, 0);

    // ── Orbiting Particles ──
    const orbitParticlesGroup = new THREE.Group();
    globeGroup.add(orbitParticlesGroup);
    
    const createOrbitParticles = (count, radius, color, size) => {
      const geo = new THREE.BufferGeometry();
      const pos = [];
      for (let i = 0; i < count; i++) {
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(Math.random() * 2 - 1);
        pos.push(
          radius * Math.sin(phi) * Math.cos(theta),
          radius * Math.sin(phi) * Math.sin(theta),
          radius * Math.cos(phi)
        );
      }
      geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      const mat = new THREE.PointsMaterial({ color, size, transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending });
      const points = new THREE.Points(geo, mat);
      orbitParticlesGroup.add(points);
      return points;
    };
    
    const orbitPts1 = createOrbitParticles(150, CONFIG.globeRadius * 1.4, CONFIG.colors.secondary, 0.03);
    const orbitPts2 = createOrbitParticles(100, CONFIG.globeRadius * 1.6, CONFIG.colors.highlight, 0.02);

    // ── Data Packets ──
    const packetGeometry = new THREE.BufferGeometry();
    const packetPositions = new Float32Array(CONFIG.packetCount * 3);
    packetGeometry.setAttribute('position', new THREE.BufferAttribute(packetPositions, 3));
    const packetMaterial = new THREE.PointsMaterial({
      color: CONFIG.colors.packet,
      size: 0.06,
      transparent: true,
      opacity: 0.8,
      blending: THREE.AdditiveBlending
    });
    const packets = new THREE.Points(packetGeometry, packetMaterial);
    globeGroup.add(packets);

    const packetData = [];
    for (let i = 0; i < CONFIG.packetCount; i++) {
      const conn = validConnections[Math.floor(Math.random() * validConnections.length)];
      packetData.push({
        start: conn ? conn.p1 : new THREE.Vector3(),
        end: conn ? conn.p2 : new THREE.Vector3(),
        progress: Math.random(),
        speed: 0.01 + Math.random() * 0.02
      });
    }

    // ── Light Pulse ──
    const pulseGeometry = new THREE.SphereGeometry(CONFIG.globeRadius * 0.98, 32, 32);
    const pulseMaterial = new THREE.MeshBasicMaterial({
      color: CONFIG.colors.primary,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.BackSide
    });
    const pulseSphere = new THREE.Mesh(pulseGeometry, pulseMaterial);
    globeGroup.add(pulseSphere);

    // ── Floating Tech Icons ──
    const iconsGroup = new THREE.Group();
    globeGroup.add(iconsGroup);
    
    const createIconSprite = (label, colorStr) => {
      const canvas = document.createElement('canvas');
      canvas.width = 128;
      canvas.height = 128;
      const ctx = canvas.getContext('2d');
      
      // Draw background
      ctx.beginPath();
      ctx.arc(64, 64, 56, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = colorStr;
      ctx.stroke();

      // Draw text/icon
      ctx.fillStyle = colorStr;
      ctx.font = 'bold 36px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, 64, 64);

      const texture = new THREE.CanvasTexture(canvas);
      const spriteMaterial = new THREE.SpriteMaterial({ map: texture, transparent: true });
      const sprite = new THREE.Sprite(spriteMaterial);
      sprite.scale.set(0.4, 0.4, 1);
      return sprite;
    };

    const iconLabels = ['☁️', 'AI', 'DB', '📱', 'API'];
    const iconSprites = [];
    iconLabels.forEach((label, i) => {
      const sprite = createIconSprite(label, '#' + CONFIG.colors.primary.getHexString());
      const angle = (i / iconLabels.length) * Math.PI * 2;
      const radius = CONFIG.globeRadius * 1.8;
      sprite.position.set(Math.cos(angle) * radius, (Math.random() - 0.5) * 1.5, Math.sin(angle) * radius);
      sprite.userData = { angle, radius, yOffset: sprite.position.y, speed: 0.005 + Math.random() * 0.005 };
      iconsGroup.add(sprite);
      iconSprites.push(sprite);
    });

    // ── Mouse Interaction ──
    const mouse = new THREE.Vector2(-10, -10); // offscreen initially
    const raycaster = new THREE.Raycaster();
    raycaster.params.Points.threshold = 0.15;

    let isDragging = false;
    let previousMouse = { x: 0, y: 0 };
    let rotationVelocity = { x: 0, y: 0 };

    container.addEventListener('mousemove', (e) => {
      const rect = container.getBoundingClientRect();
      mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      if (isDragging) {
        const deltaX = e.clientX - previousMouse.x;
        const deltaY = e.clientY - previousMouse.y;
        rotationVelocity.x = deltaY * 0.005;
        rotationVelocity.y = deltaX * 0.005;
        previousMouse.x = e.clientX;
        previousMouse.y = e.clientY;
      }
    });

    container.addEventListener('mousedown', (e) => {
      isDragging = true;
      previousMouse.x = e.clientX;
      previousMouse.y = e.clientY;
      container.style.cursor = 'grabbing';
    });

    window.addEventListener('mouseup', () => {
      isDragging = false;
      container.style.cursor = 'grab';
    });

    container.addEventListener('mouseleave', () => {
      mouse.set(-10, -10);
    });

    container.style.cursor = 'grab';

    // ── Hover Highlight Effect ──
    // Create a highlight ring that follows hovered point
    const highlightGeometry = new THREE.RingGeometry(0.08, 0.12, 16);
    const highlightMaterial = new THREE.MeshBasicMaterial({
      color: CONFIG.colors.highlight,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide
    });
    const highlightRing = new THREE.Mesh(highlightGeometry, highlightMaterial);
    scene.add(highlightRing);

    // ── Animation Loop ──
    const clock = new THREE.Clock();

    function animate() {
      requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();

      // Update uniforms
      particleMaterial.uniforms.uTime.value = elapsed;
      lineMaterial.uniforms.uTime.value = elapsed;
      glowMaterial.uniforms.uTime.value = elapsed;

      // Auto rotation
      if (!isDragging) {
        globeGroup.rotation.y += CONFIG.rotationSpeed;
        globeGroup.rotation.x += CONFIG.rotationSpeed * 0.3;
      }

      // Apply drag velocity with damping
      if (isDragging) {
        globeGroup.rotation.x += rotationVelocity.x;
        globeGroup.rotation.y += rotationVelocity.y;
      } else {
        rotationVelocity.x *= 0.95;
        rotationVelocity.y *= 0.95;
        globeGroup.rotation.x += rotationVelocity.x;
        globeGroup.rotation.y += rotationVelocity.y;
      }

      // Subtle floating motion & Mouse Parallax
      globeGroup.position.y = Math.sin(elapsed * 0.5) * 0.1;
      camera.position.x += (mouse.x * 0.8 - camera.position.x) * 0.05;
      camera.position.y += (mouse.y * 0.8 - camera.position.y) * 0.05;
      camera.lookAt(scene.position);

      // Ring rotation
      ring.rotation.z = elapsed * 0.15;
      ring2.rotation.z = -elapsed * 0.1;
      ring3.rotation.z = elapsed * 0.08;

      // Orbiting particles
      orbitPts1.rotation.y = elapsed * 0.2;
      orbitPts1.rotation.z = elapsed * 0.1;
      orbitPts2.rotation.x = elapsed * 0.15;
      orbitPts2.rotation.y = -elapsed * 0.1;

      // Packets animation
      if (validConnections.length > 0) {
        for (let i = 0; i < CONFIG.packetCount; i++) {
          const pData = packetData[i];
          pData.progress += pData.speed;
          if (pData.progress >= 1) {
            pData.progress = 0;
            const conn = validConnections[Math.floor(Math.random() * validConnections.length)];
            pData.start = conn.p1;
            pData.end = conn.p2;
          }
          const pos = new THREE.Vector3().copy(pData.start).lerp(pData.end, pData.progress);
          packetPositions[i * 3] = pos.x;
          packetPositions[i * 3 + 1] = pos.y;
          packetPositions[i * 3 + 2] = pos.z;
        }
        packets.geometry.attributes.position.needsUpdate = true;
      }

      // Light Pulse
      const pulseTime = (elapsed * 0.5) % 1.0;
      const pulseScale = 1 + pulseTime * 0.4;
      pulseSphere.scale.set(pulseScale, pulseScale, pulseScale);
      pulseMaterial.opacity = (1 - pulseTime) * 0.15;

      // Icons animation
      iconsGroup.rotation.y = elapsed * 0.05;
      iconSprites.forEach((sprite, i) => {
        const yOffset = Math.sin(elapsed * 2 + i) * 0.2;
        sprite.position.y = sprite.userData.yOffset + yOffset;
        sprite.lookAt(camera.position);
      });

      // Raycasting for hover
      raycaster.setFromCamera(mouse, camera);
      const intersects = raycaster.intersectObject(particles);

      if (intersects.length > 0) {
        const point = intersects[0];
        // Position highlight at the intersection point in world space
        const worldPos = new THREE.Vector3();
        worldPos.fromBufferAttribute(
          particleGeometry.attributes.position,
          point.index
        );
        globeGroup.localToWorld(worldPos);
        highlightRing.position.copy(worldPos);
        highlightRing.lookAt(camera.position);
        highlightMaterial.opacity = 0.6 + 0.3 * Math.sin(elapsed * 5);
        highlightRing.scale.setScalar(1 + 0.2 * Math.sin(elapsed * 4));
      } else {
        highlightMaterial.opacity *= 0.9; // fade out
      }

      renderer.render(scene, camera);
    }

    animate();

    // ── Responsive ──
    function onResize() {
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    }

    window.addEventListener('resize', onResize);

    // ── Cleanup on page leave ──
    window.addEventListener('beforeunload', () => {
      renderer.dispose();
    });
  }

  // Start when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
