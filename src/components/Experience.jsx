import { useEffect, useRef } from "react";
import * as THREE from "three";
import { gsap } from "gsap";

const CAMERA_STATES = {
  hero: {
    position: new THREE.Vector3(0, 0.4, 8.5),
    lookAt: new THREE.Vector3(0, 0.1, 0),
    fogDensity: 0.02,
    beamIntensity: 0.8
  },
  problem: {
    position: new THREE.Vector3(-2.4, 0.9, 6.8),
    lookAt: new THREE.Vector3(-0.8, 0.3, 0.6),
    fogDensity: 0.032,
    beamIntensity: 1.35
  },
  solution: {
    position: new THREE.Vector3(1.8, 1.1, 6.1),
    lookAt: new THREE.Vector3(0.9, 0.4, 0),
    fogDensity: 0.018,
    beamIntensity: 0.6
  },
  future: {
    position: new THREE.Vector3(0, 2.3, 11.5),
    lookAt: new THREE.Vector3(0, 1, -1.2),
    fogDensity: 0.01,
    beamIntensity: 1.8
  }
};

function Experience({ cinematicState, onLoaded }) {
  const mountRef = useRef(null);
  const cinematicStateRef = useRef(cinematicState);
  const interactionRef = useRef(cinematicState.interactionPulse);
  const onLoadedRef = useRef(onLoaded);

  cinematicStateRef.current = cinematicState;
  onLoadedRef.current = onLoaded;

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) {
      return undefined;
    }

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x030712, CAMERA_STATES.hero.fogDensity);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.8));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    mount.appendChild(renderer.domElement);

    const camera = new THREE.PerspectiveCamera(
      48,
      window.innerWidth / window.innerHeight,
      0.1,
      240
    );
    camera.position.copy(CAMERA_STATES.hero.position);

    const motionState = {
      cameraPosition: CAMERA_STATES.hero.position.clone(),
      cameraLookAt: CAMERA_STATES.hero.lookAt.clone(),
      currentLookAt: CAMERA_STATES.hero.lookAt.clone(),
      fogDensity: CAMERA_STATES.hero.fogDensity,
      beamIntensity: CAMERA_STATES.hero.beamIntensity,
      pulse: 0,
      startBlend: 0,
      finaleBlend: 0
    };

    const sceneRig = new THREE.Group();
    scene.add(sceneRig);

    const createEnvironmentTexture = () => {
      const canvas = document.createElement("canvas");
      canvas.width = 2048;
      canvas.height = 1024;
      const context = canvas.getContext("2d");

      const skyGradient = context.createLinearGradient(0, 0, 0, canvas.height);
      skyGradient.addColorStop(0, "#040816");
      skyGradient.addColorStop(0.35, "#091830");
      skyGradient.addColorStop(0.6, "#09111f");
      skyGradient.addColorStop(1, "#02040a");
      context.fillStyle = skyGradient;
      context.fillRect(0, 0, canvas.width, canvas.height);

      for (let index = 0; index < 160; index += 1) {
        const x = Math.random() * canvas.width;
        const y = Math.random() * canvas.height * 0.6;
        const radius = 1 + Math.random() * 3;
        const glow = context.createRadialGradient(x, y, 0, x, y, radius * 9);
        glow.addColorStop(0, "rgba(255,255,255,1)");
        glow.addColorStop(0.3, "rgba(120,240,255,0.5)");
        glow.addColorStop(1, "rgba(120,240,255,0)");
        context.fillStyle = glow;
        context.beginPath();
        context.arc(x, y, radius * 9, 0, Math.PI * 2);
        context.fill();
      }

      for (let index = 0; index < 48; index += 1) {
        const bandY = canvas.height * 0.45 + Math.random() * canvas.height * 0.26;
        const bandGradient = context.createLinearGradient(0, bandY, 0, bandY + 160);
        const hue = index % 2 === 0 ? "113,248,255" : "255,95,214";
        bandGradient.addColorStop(0, `rgba(${hue},0)`);
        bandGradient.addColorStop(0.5, `rgba(${hue},0.11)`);
        bandGradient.addColorStop(1, `rgba(${hue},0)`);
        context.fillStyle = bandGradient;
        context.fillRect(0, bandY, canvas.width, 160);
      }

      for (let tower = 0; tower < 120; tower += 1) {
        const width = 14 + Math.random() * 24;
        const height = 100 + Math.random() * 320;
        const x = (tower / 120) * canvas.width;
        const y = canvas.height * 0.68 - height;
        context.fillStyle = `rgba(8, 15, 30, ${0.9 - Math.random() * 0.24})`;
        context.fillRect(x, y, width, height);

        for (let windowRow = y + 12; windowRow < y + height - 12; windowRow += 14) {
          if (Math.random() > 0.35) {
            context.fillStyle = Math.random() > 0.5 ? "rgba(120,240,255,0.28)" : "rgba(255,95,214,0.22)";
            context.fillRect(x + 3, windowRow, width - 6, 4);
          }
        }
      }

      const texture = new THREE.CanvasTexture(canvas);
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.wrapS = THREE.RepeatWrapping;
      texture.wrapT = THREE.ClampToEdgeWrapping;
      return texture;
    };

    const environmentTexture = createEnvironmentTexture();
    const environmentSphere = new THREE.Mesh(
      new THREE.SphereGeometry(92, 80, 80),
      new THREE.MeshBasicMaterial({
        side: THREE.BackSide,
        map: environmentTexture,
        transparent: true,
        opacity: 0.98
      })
    );
    scene.add(environmentSphere);

    const ambientLight = new THREE.AmbientLight(0xb4ddff, 1.2);
    scene.add(ambientLight);

    const hemisphereLight = new THREE.HemisphereLight(0xb1edff, 0x02040b, 2.1);
    scene.add(hemisphereLight);

    const keyLight = new THREE.SpotLight(0x8cf8ff, 38, 60, Math.PI / 5, 0.5, 1.3);
    keyLight.position.set(7, 10, 8);
    scene.add(keyLight);

    const magentaFill = new THREE.PointLight(0xff61d8, 18, 36, 2);
    magentaFill.position.set(-6, 1, -4);
    scene.add(magentaFill);

    const rimLight = new THREE.DirectionalLight(0xffffff, 2.4);
    rimLight.position.set(-2, 5, 8);
    scene.add(rimLight);

    const particleCanvas = document.createElement("canvas");
    particleCanvas.width = 128;
    particleCanvas.height = 128;
    const particleContext = particleCanvas.getContext("2d");
    const particleGradient = particleContext.createRadialGradient(64, 64, 0, 64, 64, 64);
    particleGradient.addColorStop(0, "rgba(255,255,255,1)");
    particleGradient.addColorStop(0.18, "rgba(167,247,255,1)");
    particleGradient.addColorStop(0.56, "rgba(113,248,255,0.22)");
    particleGradient.addColorStop(1, "rgba(113,248,255,0)");
    particleContext.fillStyle = particleGradient;
    particleContext.fillRect(0, 0, 128, 128);
    const particleTexture = new THREE.CanvasTexture(particleCanvas);
    particleTexture.colorSpace = THREE.SRGBColorSpace;

    const createPointsField = (count, spread, size, color, opacity) => {
      const geometry = new THREE.BufferGeometry();
      const positions = new Float32Array(count * 3);
      for (let index = 0; index < count; index += 1) {
        const stride = index * 3;
        positions[stride] = (Math.random() - 0.5) * spread.x;
        positions[stride + 1] = (Math.random() - 0.5) * spread.y;
        positions[stride + 2] = (Math.random() - 0.5) * spread.z;
      }
      geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));

      const material = new THREE.PointsMaterial({
        map: particleTexture,
        color,
        size,
        opacity,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });

      return new THREE.Points(geometry, material);
    };

    const deepStars = createPointsField(3200, { x: 130, y: 90, z: 130 }, 0.22, 0xc7f7ff, 0.85);
    scene.add(deepStars);

    const energyDust = createPointsField(1200, { x: 24, y: 12, z: 24 }, 0.42, 0x9af9ff, 0.24);
    sceneRig.add(energyDust);

    const sparks = createPointsField(240, { x: 10, y: 8, z: 10 }, 0.68, 0xff72d7, 0.22);
    sceneRig.add(sparks);

    const lightBeams = new THREE.Group();
    for (let index = 0; index < 5; index += 1) {
      const beam = new THREE.Mesh(
        new THREE.CylinderGeometry(0.08, 0.8, 14, 20, 1, true),
        new THREE.MeshBasicMaterial({
          color: index % 2 === 0 ? 0x79f8ff : 0xff70dd,
          transparent: true,
          opacity: 0.1,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        })
      );
      beam.position.set(-6 + index * 3, 1.4, -4 - index * 1.5);
      beam.rotation.z = Math.PI / 10 + index * 0.05;
      lightBeams.add(beam);
    }
    scene.add(lightBeams);

    const ringGroup = new THREE.Group();
    sceneRig.add(ringGroup);
    [2.4, 3.8, 5.2].forEach((radius, index) => {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(radius, 0.05 + index * 0.015, 16, 200),
        new THREE.MeshBasicMaterial({
          color: index === 1 ? 0xff74dc : 0x7cf8ff,
          transparent: true,
          opacity: 0.32 - index * 0.06,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        })
      );
      ring.rotation.x = Math.PI / 2 + index * 0.2;
      ring.rotation.y = index * 0.5;
      ringGroup.add(ring);
    });

    const core = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.6, 24),
      new THREE.MeshPhysicalMaterial({
        color: 0x84f7ff,
        emissive: 0x0a2f5f,
        emissiveIntensity: 1.8,
        metalness: 0.68,
        roughness: 0.08,
        transmission: 0.22,
        thickness: 0.9,
        clearcoat: 1
      })
    );
    sceneRig.add(core);

    const glowShell = new THREE.Mesh(
      new THREE.SphereGeometry(2.1, 48, 48),
      new THREE.MeshBasicMaterial({
        color: 0x75f8ff,
        transparent: true,
        opacity: 0.15,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    sceneRig.add(glowShell);

    const decisionOrb = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.78, 3),
      new THREE.MeshStandardMaterial({
        color: 0xff78df,
        emissive: 0x81004f,
        emissiveIntensity: 1.4,
        metalness: 0.72,
        roughness: 0.22
      })
    );
    decisionOrb.position.set(2.8, 0.8, -0.8);
    sceneRig.add(decisionOrb);

    const logicRing = new THREE.Mesh(
      new THREE.TorusKnotGeometry(2.7, 0.1, 240, 26),
      new THREE.MeshStandardMaterial({
        color: 0x8ef8ff,
        emissive: 0x004f6a,
        emissiveIntensity: 1.2,
        metalness: 0.8,
        roughness: 0.18
      })
    );
    logicRing.rotation.x = Math.PI / 3;
    logicRing.rotation.z = Math.PI / 5;
    sceneRig.add(logicRing);

    const panelGroup = new THREE.Group();
    sceneRig.add(panelGroup);
    for (let index = 0; index < 3; index += 1) {
      const panel = new THREE.Mesh(
        new THREE.PlaneGeometry(2.2, 1.25),
        new THREE.MeshBasicMaterial({
          color: 0x73f8ff,
          transparent: true,
          opacity: 0.09,
          side: THREE.DoubleSide,
          blending: THREE.AdditiveBlending
        })
      );
      panel.position.set(1.5 + index * 0.4, -1.1 + index * 0.35, -1.3 - index * 0.4);
      panel.rotation.y = -0.6;
      panel.rotation.x = 0.12;
      panelGroup.add(panel);
    }

    const burstGroup = new THREE.Group();
    sceneRig.add(burstGroup);
    for (let index = 0; index < 24; index += 1) {
      const shard = new THREE.Mesh(
        new THREE.BoxGeometry(0.05, 0.6 + Math.random() * 0.8, 0.05),
        new THREE.MeshBasicMaterial({
          color: index % 2 === 0 ? 0x7cf8ff : 0xff7bdd,
          transparent: true,
          opacity: 0.2,
          blending: THREE.AdditiveBlending
        })
      );
      const angle = (index / 24) * Math.PI * 2;
      shard.position.set(Math.cos(angle) * 1.8, (Math.random() - 0.5) * 0.8, Math.sin(angle) * 1.8);
      shard.lookAt(0, 0, 0);
      burstGroup.add(shard);
    }

    const mouse = { x: 0, y: 0 };
    const scrollState = { progress: 0 };

    const introTimeline = gsap.timeline({ defaults: { ease: "power3.out" } });
    introTimeline
      .fromTo(sceneRig.scale, { x: 0.3, y: 0.3, z: 0.3 }, { x: 1, y: 1, z: 1, duration: 1.7 })
      .fromTo(glowShell.scale, { x: 0.2, y: 0.2, z: 0.2 }, { x: 1, y: 1, z: 1, duration: 1.8 }, 0.05)
      .fromTo(environmentSphere.material, { opacity: 0.1 }, { opacity: 0.98, duration: 1.8 }, 0);

    const clickBurst = () => {
      motionState.pulse = 1;
      gsap.fromTo(
        burstGroup.scale,
        { x: 0.4, y: 0.4, z: 0.4 },
        { x: 1.8, y: 1.8, z: 1.8, duration: 1.2, ease: "expo.out" }
      );
      gsap.fromTo(
        burstGroup.children.map((child) => child.material),
        { opacity: 0.45 },
        { opacity: 0, duration: 1.1, stagger: 0.01, ease: "power2.out" }
      );
    };

    renderer.domElement.addEventListener("click", clickBurst);

    const onPointerMove = (event) => {
      mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
      mouse.y = (event.clientY / window.innerHeight) * 2 - 1;
    };

    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.8));
    };

    const onScroll = () => {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      scrollState.progress = maxScroll > 0 ? window.scrollY / maxScroll : 0;
    };

    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("resize", onResize);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    const loadedTimer = window.setTimeout(() => {
      onLoadedRef.current();
    }, 1800);

    const clock = new THREE.Clock();
    let frame = 0;

    const animate = () => {
      const elapsed = clock.getElapsedTime();
      frame = window.requestAnimationFrame(animate);

      const state = cinematicStateRef.current;
      const activeState = CAMERA_STATES[state.activeSection] ?? CAMERA_STATES.hero;
      if (interactionRef.current !== state.interactionPulse) {
        interactionRef.current = state.interactionPulse;
        clickBurst();
      }

      motionState.cameraPosition.lerp(activeState.position, 0.03);
      motionState.cameraLookAt.lerp(activeState.lookAt, 0.045);
      motionState.currentLookAt.lerp(
        new THREE.Vector3(
          motionState.cameraLookAt.x + mouse.x * 0.36,
          motionState.cameraLookAt.y - mouse.y * 0.18,
          motionState.cameraLookAt.z
        ),
        0.08
      );
      motionState.fogDensity += (activeState.fogDensity - motionState.fogDensity) * 0.025;
      motionState.beamIntensity += (activeState.beamIntensity - motionState.beamIntensity) * 0.04;
      motionState.startBlend += ((state.hasStarted ? 1 : 0) - motionState.startBlend) * 0.03;
      motionState.finaleBlend += ((state.activeSection === "future" ? 1 : 0) - motionState.finaleBlend) * 0.018;
      motionState.pulse *= 0.92;

      environmentTexture.offset.x = elapsed * 0.003;
      environmentSphere.rotation.y = elapsed * 0.01;
      environmentSphere.rotation.x = Math.sin(elapsed * 0.08) * 0.03;

      deepStars.rotation.y = elapsed * 0.008;
      deepStars.rotation.x = Math.sin(elapsed * 0.06) * 0.04;

      energyDust.rotation.y = -elapsed * 0.09;
      energyDust.rotation.x = Math.cos(elapsed * 0.14) * 0.08;
      sparks.rotation.y = elapsed * 0.18;
      sparks.rotation.z = elapsed * 0.06;

      sceneRig.position.y = Math.sin(elapsed * 0.9) * 0.16;
      sceneRig.rotation.y += ((mouse.x * 0.18 + scrollState.progress * 0.8) - sceneRig.rotation.y) * 0.02;
      sceneRig.rotation.x += ((mouse.y * 0.08) - sceneRig.rotation.x) * 0.02;

      core.rotation.x = elapsed * 0.22 + scrollState.progress * Math.PI * 0.5;
      core.rotation.y = elapsed * 0.35 + scrollState.progress * Math.PI * 0.9;
      glowShell.scale.setScalar(
        1.02 +
          Math.sin(elapsed * 1.7) * 0.06 +
          state.audioLevel * 0.1 +
          motionState.pulse * 0.18
      );
      glowShell.material.opacity = 0.12 + state.audioLevel * 0.08 + motionState.pulse * 0.08;

      decisionOrb.position.y = 0.8 + Math.sin(elapsed * 1.6) * 0.35;
      decisionOrb.position.x = 2.8 + Math.cos(elapsed * 0.8) * 0.22;
      decisionOrb.rotation.x = elapsed * 0.8;
      decisionOrb.rotation.y = elapsed * 0.5;

      logicRing.rotation.x = elapsed * 0.18 + Math.PI / 3;
      logicRing.rotation.y = elapsed * 0.14 + motionState.startBlend * 0.35;
      logicRing.rotation.z = elapsed * 0.09;

      ringGroup.children.forEach((ring, index) => {
        ring.rotation.z = elapsed * (0.16 + index * 0.05);
        ring.scale.setScalar(1 + state.audioLevel * 0.08 + index * 0.02);
        ring.material.opacity =
          0.12 +
          motionState.startBlend * 0.16 +
          state.audioLevel * 0.18 -
          index * 0.03 +
          motionState.pulse * 0.12;
      });

      panelGroup.visible = state.activeSection !== "problem";
      panelGroup.children.forEach((panel, index) => {
        panel.position.y = -1.1 + index * 0.35 + Math.sin(elapsed * 1.3 + index) * 0.05;
        panel.material.opacity =
          state.activeSection === "solution"
            ? 0.16 + state.audioLevel * 0.08
            : 0.05 + state.audioLevel * 0.03;
      });

      burstGroup.rotation.y = elapsed * 0.2;

      lightBeams.children.forEach((beam, index) => {
        beam.material.opacity =
          0.04 +
          motionState.beamIntensity * 0.06 +
          Math.sin(elapsed * 1.1 + index) * 0.03 +
          motionState.pulse * 0.08;
        beam.scale.y = 0.9 + motionState.beamIntensity * 0.25;
      });

      if (state.activeSection === "problem") {
        environmentSphere.material.color.setHex(0x160812);
        magentaFill.intensity = 26;
        keyLight.intensity = 24;
        renderer.domElement.style.filter = "saturate(1.2) contrast(1.08)";
      } else if (state.activeSection === "solution") {
        environmentSphere.material.color.setHex(0x06101f);
        magentaFill.intensity = 12;
        keyLight.intensity = 34;
        renderer.domElement.style.filter = "saturate(1.02) contrast(1.02)";
      } else if (state.activeSection === "future") {
        environmentSphere.material.color.setHex(0x02060f);
        magentaFill.intensity = 20;
        keyLight.intensity = 42;
        renderer.domElement.style.filter = "brightness(1.08) saturate(1.12)";
      } else {
        environmentSphere.material.color.setHex(0x050816);
        magentaFill.intensity = 18;
        keyLight.intensity = 38;
        renderer.domElement.style.filter = "none";
      }

      scene.fog.density = motionState.fogDensity;

      camera.position.x = motionState.cameraPosition.x + mouse.x * 0.22;
      camera.position.y =
        motionState.cameraPosition.y -
        mouse.y * 0.12 +
        motionState.startBlend * 0.15 +
        motionState.finaleBlend * 0.55;
      camera.position.z =
        motionState.cameraPosition.z -
        motionState.startBlend * 0.55 +
        motionState.finaleBlend * 3.8 +
        Math.sin(elapsed * 0.22) * 0.08;
      camera.lookAt(motionState.currentLookAt);

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      window.clearTimeout(loadedTimer);
      window.cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", onScroll);
      renderer.domElement.removeEventListener("click", clickBurst);
      introTimeline.kill();

      renderer.dispose();
      environmentTexture.dispose();
      particleTexture.dispose();
      scene.traverse((object) => {
        if (object.geometry) {
          object.geometry.dispose();
        }
        if (object.material) {
          if (Array.isArray(object.material)) {
            object.material.forEach((material) => material.dispose());
          } else {
            object.material.dispose();
          }
        }
      });

      if (mount.contains(renderer.domElement)) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div ref={mountRef} className="experience-canvas" aria-hidden="true" />;
}

export default Experience;
