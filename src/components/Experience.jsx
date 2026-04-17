import { useEffect, useRef } from "react";
import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { gsap } from "gsap";

const SECTION_STATES = {
  intro: {
    position: new THREE.Vector3(0, 0.45, 9.8),
    lookAt: new THREE.Vector3(0, 0.1, 0),
    fogDensity: 0.028,
    bloomStrength: 1.3
  },
  problem: {
    position: new THREE.Vector3(-3.1, 1.3, 7.2),
    lookAt: new THREE.Vector3(-1.2, 0.2, 0.2),
    fogDensity: 0.04,
    bloomStrength: 1.8
  },
  solution: {
    position: new THREE.Vector3(2.1, 0.8, 6.4),
    lookAt: new THREE.Vector3(0.6, 0.4, -0.5),
    fogDensity: 0.022,
    bloomStrength: 1.4
  },
  dashboard: {
    position: new THREE.Vector3(0.9, 1.45, 5.6),
    lookAt: new THREE.Vector3(0.1, 0.65, -0.8),
    fogDensity: 0.018,
    bloomStrength: 1.55
  },
  future: {
    position: new THREE.Vector3(0, 2.8, 12.8),
    lookAt: new THREE.Vector3(0, 1.2, -2.4),
    fogDensity: 0.012,
    bloomStrength: 2.25
  }
};

const NODE_CONFIG = [
  { id: "origin", label: "Origin", position: [0, 0, 0], color: 0x8ef8ff, size: 0.52 },
  { id: "career", label: "Career Pivot", position: [2.8, 1.3, -0.8], color: 0x9d7bff, size: 0.38 },
  { id: "health", label: "Health Signal", position: [-2.4, 1.2, -1.1], color: 0x7dfff1, size: 0.34 },
  { id: "venture", label: "Venture Arc", position: [1.7, -1.8, 0.6], color: 0xff8de1, size: 0.4 },
  { id: "family", label: "Family Path", position: [-2.2, -1.2, 1], color: 0xffc476, size: 0.36 },
  { id: "wealth", label: "Capital Flow", position: [3.8, 0.2, 1.5], color: 0x74c6ff, size: 0.32 },
  { id: "research", label: "Innovation Lab", position: [-3.7, 0.1, 1.6], color: 0x79ffe1, size: 0.3 }
];

const CONNECTIONS = [
  ["origin", "career"],
  ["origin", "health"],
  ["origin", "venture"],
  ["origin", "family"],
  ["career", "wealth"],
  ["health", "family"],
  ["venture", "wealth"],
  ["research", "origin"],
  ["research", "career"],
  ["research", "health"]
];

function Experience({
  activeSection,
  audioLevel,
  hasStarted,
  interactionPulse,
  selectedNode,
  onLoaded,
  onNodeSelect
}) {
  const mountRef = useRef(null);
  const stateRef = useRef({
    activeSection,
    audioLevel,
    hasStarted,
    interactionPulse,
    selectedNode
  });
  const onLoadedRef = useRef(onLoaded);
  const onNodeSelectRef = useRef(onNodeSelect);

  stateRef.current = {
    activeSection,
    audioLevel,
    hasStarted,
    interactionPulse,
    selectedNode
  };
  onLoadedRef.current = onLoaded;
  onNodeSelectRef.current = onNodeSelect;

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) {
      return undefined;
    }

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x060816, SECTION_STATES.intro.fogDensity);

    const camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.1, 240);
    camera.position.copy(SECTION_STATES.intro.position);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance"
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    renderer.setSize(window.innerWidth, window.innerHeight);
    mount.appendChild(renderer.domElement);

    const composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    const bloomPass = new UnrealBloomPass(
      new THREE.Vector2(window.innerWidth, window.innerHeight),
      SECTION_STATES.intro.bloomStrength,
      0.8,
      0.18
    );
    bloomPass.threshold = 0.12;
    bloomPass.radius = 0.8;
    composer.addPass(bloomPass);

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const mouse = { x: 0, y: 0 };
    const scrollState = { progress: 0 };

    const sceneRig = new THREE.Group();
    const decisionCluster = new THREE.Group();
    scene.add(sceneRig);
    sceneRig.add(decisionCluster);

    const environment = new THREE.Mesh(
      new THREE.SphereGeometry(110, 96, 96),
      new THREE.MeshBasicMaterial({
        map: createEnvironmentTexture(),
        side: THREE.BackSide,
        transparent: true,
        opacity: 0.98,
        color: 0xffffff
      })
    );
    scene.add(environment);

    const starField = createParticleField({ count: 3200, spread: [140, 90, 140], size: 0.2, color: 0xbfe8ff });
    const energyField = createParticleField({ count: 1800, spread: [26, 16, 26], size: 0.46, color: 0x6ef2ff });
    const glitchField = createParticleField({ count: 500, spread: [14, 10, 14], size: 0.7, color: 0xff69d5 });
    scene.add(starField);
    sceneRig.add(energyField);
    sceneRig.add(glitchField);

    const ambientLight = new THREE.AmbientLight(0xa1d6ff, 1.7);
    const hemisphereLight = new THREE.HemisphereLight(0x9fe6ff, 0x02040d, 1.65);
    const keyLight = new THREE.SpotLight(0x8dedff, 42, 90, Math.PI / 5.2, 0.65, 1.2);
    keyLight.position.set(8, 9, 8);
    const magentaLight = new THREE.PointLight(0xff79db, 22, 48, 1.8);
    magentaLight.position.set(-7, 1.2, -3.4);
    const rimLight = new THREE.DirectionalLight(0xffffff, 2.2);
    rimLight.position.set(-2, 5, 7);
    scene.add(ambientLight, hemisphereLight, keyLight, magentaLight, rimLight);

    const halo = new THREE.Mesh(
      new THREE.SphereGeometry(2.4, 48, 48),
      new THREE.MeshBasicMaterial({
        color: 0x77f7ff,
        transparent: true,
        opacity: 0.14,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    decisionCluster.add(halo);

    const core = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.15, 12),
      new THREE.MeshPhysicalMaterial({
        color: 0x8ff7ff,
        emissive: 0x0b3560,
        emissiveIntensity: 2.2,
        metalness: 0.7,
        roughness: 0.15,
        clearcoat: 1,
        transmission: 0.16,
        thickness: 1.1
      })
    );
    decisionCluster.add(core);

    const shell = new THREE.Mesh(
      new THREE.TorusKnotGeometry(2.7, 0.11, 220, 24),
      new THREE.MeshStandardMaterial({
        color: 0x8be9ff,
        emissive: 0x013c61,
        emissiveIntensity: 1.3,
        metalness: 0.82,
        roughness: 0.18
      })
    );
    shell.rotation.set(0.8, 0.2, 0.4);
    decisionCluster.add(shell);

    const orbitRings = [2.3, 3.5, 4.8].map((radius, index) => {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(radius, 0.035 + index * 0.015, 12, 220),
        new THREE.MeshBasicMaterial({
          color: index === 1 ? 0xff8ade : 0x85f2ff,
          transparent: true,
          opacity: 0.22 - index * 0.03,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        })
      );
      ring.rotation.set(Math.PI / 2 + index * 0.28, index * 0.35, 0);
      decisionCluster.add(ring);
      return ring;
    });

    const beamGroup = new THREE.Group();
    for (let index = 0; index < 6; index += 1) {
      const beam = new THREE.Mesh(
        new THREE.CylinderGeometry(0.05, 0.85, 18, 24, 1, true),
        new THREE.MeshBasicMaterial({
          color: index % 2 === 0 ? 0x74f9ff : 0xff74d1,
          transparent: true,
          opacity: 0.08,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        })
      );
      beam.position.set(-8 + index * 3, 0.4 + index * 0.18, -4 - index * 1.4);
      beam.rotation.z = Math.PI / 10 + index * 0.06;
      beamGroup.add(beam);
    }
    scene.add(beamGroup);

    const nodeLookup = new Map();
    const interactiveNodes = [];

    NODE_CONFIG.forEach((config, index) => {
      const nodeGroup = new THREE.Group();
      nodeGroup.position.fromArray(config.position);
      nodeGroup.userData = { nodeId: config.id };

      const aura = new THREE.Mesh(
        new THREE.SphereGeometry(config.size * 1.8, 24, 24),
        new THREE.MeshBasicMaterial({
          color: config.color,
          transparent: true,
          opacity: 0.08,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        })
      );

      const sphere = new THREE.Mesh(
        new THREE.IcosahedronGeometry(config.size, 4),
        new THREE.MeshStandardMaterial({
          color: config.color,
          emissive: config.color,
          emissiveIntensity: 0.8,
          roughness: 0.24,
          metalness: 0.7
        })
      );
      sphere.userData = { nodeId: config.id };

      const miniRing = new THREE.Mesh(
        new THREE.TorusGeometry(config.size * 1.4, 0.022, 8, 80),
        new THREE.MeshBasicMaterial({
          color: 0xffffff,
          transparent: true,
          opacity: 0.22,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        })
      );
      miniRing.rotation.x = Math.PI / 2;

      nodeGroup.add(aura, sphere, miniRing);
      decisionCluster.add(nodeGroup);

      interactiveNodes.push(sphere);
      nodeLookup.set(config.id, { group: nodeGroup, sphere, aura, miniRing, index });
    });

    const connectionMaterial = new THREE.LineBasicMaterial({
      color: 0x81efff,
      transparent: true,
      opacity: 0.26,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });

    const connectionGroup = new THREE.Group();
    CONNECTIONS.forEach(([from, to]) => {
      const fromNode = nodeLookup.get(from);
      const toNode = nodeLookup.get(to);
      if (!fromNode || !toNode) {
        return;
      }
      const points = [fromNode.group.position.clone(), toNode.group.position.clone()];
      const geometry = new THREE.BufferGeometry().setFromPoints(points);
      const line = new THREE.Line(geometry, connectionMaterial.clone());
      line.userData = { from, to };
      connectionGroup.add(line);
    });
    decisionCluster.add(connectionGroup);

    const burstGroup = new THREE.Group();
    for (let index = 0; index < 34; index += 1) {
      const shard = new THREE.Mesh(
        new THREE.BoxGeometry(0.05, 0.45 + Math.random() * 1.5, 0.05),
        new THREE.MeshBasicMaterial({
          color: index % 2 === 0 ? 0x7cf8ff : 0xff7ddc,
          transparent: true,
          opacity: 0,
          blending: THREE.AdditiveBlending
        })
      );
      const angle = (index / 34) * Math.PI * 2;
      shard.position.set(Math.cos(angle) * 1.2, (Math.random() - 0.5) * 1.6, Math.sin(angle) * 1.2);
      shard.lookAt(0, 0, 0);
      burstGroup.add(shard);
    }
    decisionCluster.add(burstGroup);

    const motion = {
      cameraPosition: SECTION_STATES.intro.position.clone(),
      cameraLookAt: SECTION_STATES.intro.lookAt.clone(),
      lookAtCurrent: SECTION_STATES.intro.lookAt.clone(),
      fogDensity: SECTION_STATES.intro.fogDensity,
      bloomStrength: SECTION_STATES.intro.bloomStrength,
      startBlend: 0,
      pulse: 0,
      finale: 0,
      activeGlow: 0
    };

    const introTimeline = gsap.timeline({ defaults: { ease: "power3.out" } });
    introTimeline
      .fromTo(sceneRig.scale, { x: 0.25, y: 0.25, z: 0.25 }, { x: 1, y: 1, z: 1, duration: 1.8 })
      .fromTo(environment.material, { opacity: 0.04 }, { opacity: 0.98, duration: 1.6 }, 0)
      .fromTo(halo.scale, { x: 0.2, y: 0.2, z: 0.2 }, { x: 1, y: 1, z: 1, duration: 1.8 }, 0.08);

    const triggerBurst = (nodeId) => {
      motion.pulse = 1;
      const target = nodeLookup.get(nodeId) ?? nodeLookup.get("origin");
      if (!target) {
        return;
      }

      gsap.fromTo(
        burstGroup.scale,
        { x: 0.4, y: 0.4, z: 0.4 },
        { x: 2.6, y: 2.6, z: 2.6, duration: 1.05, ease: "expo.out" }
      );
      gsap.fromTo(
        burstGroup.children.map((child) => child.material),
        { opacity: 0.42 },
        { opacity: 0, duration: 1.05, stagger: 0.01, ease: "power2.out" }
      );
      gsap.fromTo(
        target.aura.material,
        { opacity: 0.52 },
        { opacity: 0.08, duration: 0.9, ease: "power2.out" }
      );
    };

    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
      composer.setSize(window.innerWidth, window.innerHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    };

    const handlePointerMove = (event) => {
      mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
      mouse.y = (event.clientY / window.innerHeight) * 2 - 1;
    };

    const handleScroll = () => {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      scrollState.progress = maxScroll > 0 ? window.scrollY / maxScroll : 0;
    };

    const handleClick = (event) => {
      const bounds = renderer.domElement.getBoundingClientRect();
      pointer.x = ((event.clientX - bounds.left) / bounds.width) * 2 - 1;
      pointer.y = -((event.clientY - bounds.top) / bounds.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const intersections = raycaster.intersectObjects(interactiveNodes, false);
      if (!intersections.length) {
        triggerBurst(stateRef.current.selectedNode);
        return;
      }

      const nodeId = intersections[0].object.userData.nodeId;
      triggerBurst(nodeId);
      onNodeSelectRef.current(nodeId);
    };

    window.addEventListener("resize", handleResize);
    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("scroll", handleScroll, { passive: true });
    renderer.domElement.addEventListener("click", handleClick);
    handleScroll();

    const loadedTimer = window.setTimeout(() => {
      onLoadedRef.current();
    }, 1800);

    const clock = new THREE.Clock();
    let frameId = 0;
    let lastPulse = interactionPulse;

    const animate = () => {
      frameId = window.requestAnimationFrame(animate);

      const elapsed = clock.getElapsedTime();
      const state = stateRef.current;
      const targetState = SECTION_STATES[state.activeSection] ?? SECTION_STATES.intro;
      const selected = nodeLookup.get(state.selectedNode) ?? nodeLookup.get("origin");

      if (lastPulse !== state.interactionPulse) {
        lastPulse = state.interactionPulse;
        triggerBurst(state.selectedNode);
      }

      motion.cameraPosition.lerp(targetState.position, 0.028);
      motion.cameraLookAt.lerp(targetState.lookAt, 0.045);
      motion.lookAtCurrent.lerp(
        new THREE.Vector3(
          motion.cameraLookAt.x + mouse.x * 0.45,
          motion.cameraLookAt.y - mouse.y * 0.22,
          motion.cameraLookAt.z
        ),
        0.08
      );
      motion.fogDensity += (targetState.fogDensity - motion.fogDensity) * 0.03;
      motion.bloomStrength += (targetState.bloomStrength - motion.bloomStrength) * 0.04;
      motion.startBlend += ((state.hasStarted ? 1 : 0) - motion.startBlend) * 0.028;
      motion.finale += ((state.activeSection === "future" ? 1 : 0) - motion.finale) * 0.02;
      motion.pulse *= 0.92;

      bloomPass.strength = motion.bloomStrength + state.audioLevel * 0.28 + motion.pulse * 0.36;
      scene.fog.density = motion.fogDensity;

      environment.material.map.offset.x = elapsed * 0.0025;
      environment.rotation.y = elapsed * 0.012;
      environment.rotation.x = Math.sin(elapsed * 0.07) * 0.025;
      environment.material.color.set(
        state.activeSection === "problem"
          ? 0x23071a
          : state.activeSection === "future"
            ? 0x091327
            : 0xffffff
      );

      starField.rotation.y = elapsed * 0.006;
      starField.rotation.x = Math.sin(elapsed * 0.04) * 0.04;
      energyField.rotation.y = -elapsed * 0.09;
      glitchField.rotation.y = elapsed * 0.14;
      glitchField.visible = state.activeSection === "problem";
      glitchField.material.opacity = state.activeSection === "problem" ? 0.38 : 0.08;

      sceneRig.position.y = Math.sin(elapsed * 0.8) * 0.14;
      sceneRig.rotation.y += ((mouse.x * 0.24 + scrollState.progress * 0.9) - sceneRig.rotation.y) * 0.022;
      sceneRig.rotation.x += ((mouse.y * 0.1) - sceneRig.rotation.x) * 0.02;

      decisionCluster.position.z = -0.6 + motion.finale * -1.8;
      decisionCluster.scale.setScalar(1 + motion.finale * 0.18);

      core.rotation.x = elapsed * 0.3 + scrollState.progress * Math.PI * 0.45;
      core.rotation.y = elapsed * 0.42 + scrollState.progress * Math.PI * 0.85;
      shell.rotation.x = 0.8 + elapsed * 0.18;
      shell.rotation.y = 0.2 + elapsed * 0.15 + motion.startBlend * 0.4;
      shell.rotation.z = 0.4 + elapsed * 0.08;

      halo.scale.setScalar(1.02 + Math.sin(elapsed * 1.6) * 0.06 + state.audioLevel * 0.12 + motion.pulse * 0.2);
      halo.material.opacity = 0.11 + state.audioLevel * 0.08 + motion.pulse * 0.06;

      orbitRings.forEach((ring, index) => {
        ring.rotation.z = elapsed * (0.14 + index * 0.04);
        ring.material.opacity = 0.12 + state.audioLevel * 0.12 + motion.pulse * 0.08 - index * 0.02;
      });

      beamGroup.children.forEach((beam, index) => {
        beam.scale.y = 0.9 + state.audioLevel * 0.4 + motion.finale * 0.8;
        beam.material.opacity =
          0.04 +
          (state.activeSection === "problem" ? 0.08 : 0.03) +
          Math.sin(elapsed * 1.1 + index) * 0.02 +
          state.audioLevel * 0.12;
      });

      nodeLookup.forEach((node, nodeId) => {
        const isSelected = nodeId === state.selectedNode;
        const bob = Math.sin(elapsed * 1.05 + node.index) * 0.18;
        node.group.position.y = NODE_CONFIG[node.index].position[1] + bob;
        node.group.rotation.y += isSelected ? 0.03 : 0.015;
        node.sphere.scale.setScalar(isSelected ? 1.3 + state.audioLevel * 0.15 : 1 + state.audioLevel * 0.04);
        node.aura.scale.setScalar(isSelected ? 1.6 + motion.pulse * 0.25 : 1);
        node.aura.material.opacity = isSelected ? 0.16 + state.audioLevel * 0.1 : 0.06 + state.audioLevel * 0.02;
        node.sphere.material.emissiveIntensity = isSelected ? 1.7 + motion.pulse * 0.7 : 0.8 + state.audioLevel * 0.25;
        node.miniRing.rotation.z += isSelected ? 0.05 : 0.025;
        node.miniRing.material.opacity = isSelected ? 0.46 : 0.22;
      });

      connectionGroup.children.forEach((line) => {
        const isAttached = line.userData.from === state.selectedNode || line.userData.to === state.selectedNode;
        line.material.opacity = isAttached ? 0.82 : 0.18 + state.audioLevel * 0.08;
        line.material.color.set(isAttached ? 0xffffff : 0x81efff);
      });

      if (selected) {
        const targetPos = selected.group.position;
        motion.activeGlow += (1 - motion.activeGlow) * 0.04;
        motion.lookAtCurrent.lerp(targetPos.clone().multiplyScalar(0.25), 0.02);
      }

      if (state.activeSection === "problem") {
        keyLight.intensity = 25;
        magentaLight.intensity = 34;
        renderer.domElement.style.filter = "contrast(1.12) saturate(1.18)";
      } else if (state.activeSection === "solution") {
        keyLight.intensity = 38;
        magentaLight.intensity = 18;
        renderer.domElement.style.filter = "contrast(1.04) saturate(1.04)";
      } else if (state.activeSection === "dashboard") {
        keyLight.intensity = 44;
        magentaLight.intensity = 16;
        renderer.domElement.style.filter = "brightness(1.05) saturate(1.08)";
      } else if (state.activeSection === "future") {
        keyLight.intensity = 50;
        magentaLight.intensity = 28;
        renderer.domElement.style.filter = "brightness(1.1) saturate(1.16)";
      } else {
        keyLight.intensity = 42;
        magentaLight.intensity = 22;
        renderer.domElement.style.filter = "none";
      }

      camera.position.x = motion.cameraPosition.x + mouse.x * 0.28;
      camera.position.y =
        motion.cameraPosition.y -
        mouse.y * 0.16 +
        motion.startBlend * 0.12 +
        Math.sin(elapsed * 0.2) * 0.1;
      camera.position.z = motion.cameraPosition.z - motion.startBlend * 0.4 + motion.finale * 4.6;
      camera.lookAt(motion.lookAtCurrent);

      composer.render();
    };

    animate();

    return () => {
      window.clearTimeout(loadedTimer);
      window.cancelAnimationFrame(frameId);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("scroll", handleScroll);
      renderer.domElement.removeEventListener("click", handleClick);
      introTimeline.kill();

      composer.dispose();
      renderer.dispose();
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

function createEnvironmentTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 2048;
  canvas.height = 1024;
  const context = canvas.getContext("2d");

  const gradient = context.createLinearGradient(0, 0, 0, canvas.height);
  gradient.addColorStop(0, "#040814");
  gradient.addColorStop(0.32, "#08162e");
  gradient.addColorStop(0.56, "#070d1d");
  gradient.addColorStop(1, "#010308");
  context.fillStyle = gradient;
  context.fillRect(0, 0, canvas.width, canvas.height);

  for (let index = 0; index < 300; index += 1) {
    const x = Math.random() * canvas.width;
    const y = Math.random() * canvas.height;
    const radius = Math.random() * 3 + 0.6;
    const glow = context.createRadialGradient(x, y, 0, x, y, radius * 9);
    glow.addColorStop(0, "rgba(255,255,255,1)");
    glow.addColorStop(0.3, index % 4 === 0 ? "rgba(255,123,220,0.55)" : "rgba(124,248,255,0.45)");
    glow.addColorStop(1, "rgba(0,0,0,0)");
    context.fillStyle = glow;
    context.beginPath();
    context.arc(x, y, radius * 9, 0, Math.PI * 2);
    context.fill();
  }

  for (let band = 0; band < 40; band += 1) {
    const x = Math.random() * canvas.width;
    const y = canvas.height * 0.28 + Math.random() * canvas.height * 0.4;
    const width = 220 + Math.random() * 500;
    const height = 18 + Math.random() * 80;
    const cloud = context.createLinearGradient(x, y, x + width, y + height);
    const tint = band % 2 === 0 ? "116,248,255" : "255,112,214";
    cloud.addColorStop(0, "rgba(0,0,0,0)");
    cloud.addColorStop(0.5, `rgba(${tint},0.08)`);
    cloud.addColorStop(1, "rgba(0,0,0,0)");
    context.fillStyle = cloud;
    context.fillRect(x, y, width, height);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  return texture;
}

function createParticleField({ count, spread, size, color }) {
  const textureCanvas = document.createElement("canvas");
  textureCanvas.width = 64;
  textureCanvas.height = 64;
  const ctx = textureCanvas.getContext("2d");
  const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  gradient.addColorStop(0, "rgba(255,255,255,1)");
  gradient.addColorStop(0.3, "rgba(130,244,255,0.9)");
  gradient.addColorStop(1, "rgba(130,244,255,0)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 64, 64);

  const texture = new THREE.CanvasTexture(textureCanvas);
  texture.colorSpace = THREE.SRGBColorSpace;

  const geometry = new THREE.BufferGeometry();
  const positions = new Float32Array(count * 3);
  for (let index = 0; index < count; index += 1) {
    const stride = index * 3;
    positions[stride] = (Math.random() - 0.5) * spread[0];
    positions[stride + 1] = (Math.random() - 0.5) * spread[1];
    positions[stride + 2] = (Math.random() - 0.5) * spread[2];
  }
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));

  const material = new THREE.PointsMaterial({
    map: texture,
    color,
    size,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });

  return new THREE.Points(geometry, material);
}

export default Experience;
