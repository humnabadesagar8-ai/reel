import { useEffect, useRef } from "react";
import * as THREE from "three";
import { gsap } from "gsap";

function Experience() {
  const mountRef = useRef(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) {
      return undefined;
    }

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x02030f, 0.032);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    mount.appendChild(renderer.domElement);

    const camera = new THREE.PerspectiveCamera(
      60,
      window.innerWidth / window.innerHeight,
      0.1,
      200
    );
    camera.position.set(0, 0.5, 8);

    const mainRig = new THREE.Group();
    scene.add(mainRig);

    const ambientLight = new THREE.AmbientLight(0xaad9ff, 1.3);
    scene.add(ambientLight);

    const hemisphereLight = new THREE.HemisphereLight(0x9ee8ff, 0x040912, 1.7);
    scene.add(hemisphereLight);

    const mainLight = new THREE.PointLight(0x58f0ff, 18, 40, 2);
    mainLight.position.set(4, 3, 5);
    scene.add(mainLight);

    const accentLight = new THREE.PointLight(0xff4fd8, 14, 30, 2);
    accentLight.position.set(-5, -2, -3);
    scene.add(accentLight);

    const rimLight = new THREE.DirectionalLight(0xf2fbff, 2.2);
    rimLight.position.set(-2, 4, 6);
    scene.add(rimLight);

    const createParticleTexture = () => {
      const size = 128;
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
      const context = canvas.getContext("2d");
      const gradient = context.createRadialGradient(
        size / 2,
        size / 2,
        0,
        size / 2,
        size / 2,
        size / 2
      );
      gradient.addColorStop(0, "rgba(255,255,255,1)");
      gradient.addColorStop(0.2, "rgba(157,251,255,0.95)");
      gradient.addColorStop(0.55, "rgba(113,248,255,0.35)");
      gradient.addColorStop(1, "rgba(113,248,255,0)");
      context.fillStyle = gradient;
      context.fillRect(0, 0, size, size);
      const texture = new THREE.CanvasTexture(canvas);
      texture.colorSpace = THREE.SRGBColorSpace;
      return texture;
    };

    const particleTexture = createParticleTexture();

    const starGeometry = new THREE.BufferGeometry();
    const starCount = 2500;
    const starPositions = new Float32Array(starCount * 3);
    for (let index = 0; index < starCount; index += 1) {
      const stride = index * 3;
      const radius = 28 + Math.random() * 35;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      starPositions[stride] = radius * Math.sin(phi) * Math.cos(theta);
      starPositions[stride + 1] = radius * Math.cos(phi);
      starPositions[stride + 2] = radius * Math.sin(phi) * Math.sin(theta);
    }
    starGeometry.setAttribute("position", new THREE.BufferAttribute(starPositions, 3));

    const starMaterial = new THREE.PointsMaterial({
      color: 0xc8f8ff,
      size: 0.12,
      transparent: true,
      opacity: 0.9,
      sizeAttenuation: true
    });

    const stars = new THREE.Points(starGeometry, starMaterial);
    scene.add(stars);

    const dustGeometry = new THREE.BufferGeometry();
    const dustCount = 850;
    const dustPositions = new Float32Array(dustCount * 3);
    for (let index = 0; index < dustCount; index += 1) {
      const stride = index * 3;
      dustPositions[stride] = (Math.random() - 0.5) * 18;
      dustPositions[stride + 1] = (Math.random() - 0.5) * 10;
      dustPositions[stride + 2] = (Math.random() - 0.5) * 18;
    }
    dustGeometry.setAttribute("position", new THREE.BufferAttribute(dustPositions, 3));

    const dustMaterial = new THREE.PointsMaterial({
      map: particleTexture,
      color: 0x9dfbff,
      size: 0.4,
      transparent: true,
      opacity: 0.26,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });

    const dustCloud = new THREE.Points(dustGeometry, dustMaterial);
    mainRig.add(dustCloud);

    const backgroundGeometry = new THREE.SphereGeometry(65, 64, 64);
    const backgroundMaterial = new THREE.MeshBasicMaterial({
      side: THREE.BackSide,
      transparent: true,
      opacity: 0.95,
      color: 0x050816
    });
    const backgroundSphere = new THREE.Mesh(backgroundGeometry, backgroundMaterial);
    scene.add(backgroundSphere);

    const coreGeometry = new THREE.IcosahedronGeometry(1.55, 20);
    const coreMaterial = new THREE.MeshPhysicalMaterial({
      color: 0x80f7ff,
      emissive: 0x09305d,
      emissiveIntensity: 1.8,
      metalness: 0.65,
      roughness: 0.08,
      transmission: 0.2,
      thickness: 0.8,
      clearcoat: 1
    });
    const core = new THREE.Mesh(coreGeometry, coreMaterial);
    mainRig.add(core);

    const glowShellGeometry = new THREE.SphereGeometry(1.95, 48, 48);
    const glowShellMaterial = new THREE.MeshBasicMaterial({
      color: 0x68f6ff,
      transparent: true,
      opacity: 0.13,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const glowShell = new THREE.Mesh(glowShellGeometry, glowShellMaterial);
    mainRig.add(glowShell);

    const wireGeometry = new THREE.TorusKnotGeometry(2.55, 0.12, 220, 32);
    const wireMaterial = new THREE.MeshStandardMaterial({
      color: 0xff61e6,
      emissive: 0xa5007b,
      emissiveIntensity: 1.25,
      metalness: 0.8,
      roughness: 0.24
    });
    const orbitKnot = new THREE.Mesh(wireGeometry, wireMaterial);
    orbitKnot.rotation.x = Math.PI / 3;
    orbitKnot.rotation.y = Math.PI / 6;
    mainRig.add(orbitKnot);

    const haloGeometry = new THREE.TorusGeometry(3.3, 0.05, 16, 120);
    const haloMaterial = new THREE.MeshBasicMaterial({
      color: 0x71f8ff,
      transparent: true,
      opacity: 0.85
    });
    const halo = new THREE.Mesh(haloGeometry, haloMaterial);
    halo.rotation.x = Math.PI / 2.5;
    mainRig.add(halo);

    const ringGeometry = new THREE.TorusGeometry(4.1, 0.08, 16, 200);
    const ringMaterial = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.16,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const energyRing = new THREE.Mesh(ringGeometry, ringMaterial);
    energyRing.rotation.x = Math.PI / 2;
    mainRig.add(energyRing);

    const mouse = { x: 0, y: 0 };
    const scrollState = { progress: 0 };
    const cameraTarget = new THREE.Vector3(0, 0, 0);

    const introTimeline = gsap.timeline({ defaults: { ease: "power3.out" } });
    introTimeline
      .fromTo(core.scale, { x: 0.3, y: 0.3, z: 0.3 }, { x: 1, y: 1, z: 1, duration: 1.6 })
      .fromTo(
        orbitKnot.scale,
        { x: 0.1, y: 0.1, z: 0.1 },
        { x: 1, y: 1, z: 1, duration: 1.4 },
        0.12
      )
      .fromTo(backgroundMaterial, { opacity: 0.45 }, { opacity: 0.95, duration: 1.8 }, 0)
      .fromTo(glowShell.scale, { x: 0.2, y: 0.2, z: 0.2 }, { x: 1, y: 1, z: 1, duration: 1.8 }, 0.1);

    const onPointerMove = (event) => {
      mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
      mouse.y = (event.clientY / window.innerHeight) * 2 - 1;
    };

    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    };

    const onScroll = () => {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      scrollState.progress = maxScroll > 0 ? window.scrollY / maxScroll : 0;
    };

    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("resize", onResize);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    const clock = new THREE.Clock();

    const animate = () => {
      const elapsed = clock.getElapsedTime();
      const parallaxX = mouse.x * 0.85;
      const parallaxY = mouse.y * 0.45;
      const scroll = scrollState.progress;

      backgroundSphere.rotation.y = elapsed * 0.02;
      stars.rotation.y = elapsed * 0.015 + scroll * 0.9;
      stars.rotation.x = Math.sin(elapsed * 0.08) * 0.08;
      dustCloud.rotation.y = -elapsed * 0.08;
      dustCloud.rotation.x = Math.sin(elapsed * 0.2) * 0.1;

      core.rotation.x = elapsed * 0.2 + scroll * Math.PI * 0.6;
      core.rotation.y = elapsed * 0.38 + scroll * Math.PI * 1.4;
      core.position.y = Math.sin(elapsed * 1.1) * 0.28;
      core.scale.setScalar(1 + Math.sin(elapsed * 1.8) * 0.03);

      glowShell.scale.setScalar(1.03 + Math.sin(elapsed * 1.5) * 0.07);
      glowShell.material.opacity = 0.12 + (Math.sin(elapsed * 1.2) + 1) * 0.04;

      orbitKnot.rotation.x = elapsed * 0.28 + scroll * Math.PI * 0.8;
      orbitKnot.rotation.y = elapsed * 0.24 + scroll * Math.PI * 0.5;
      orbitKnot.rotation.z = elapsed * 0.12;

      halo.rotation.z = elapsed * 0.36 + scroll * Math.PI * 0.55;
      halo.position.y = Math.cos(elapsed * 0.9) * 0.22;
      halo.material.opacity = 0.58 + (Math.sin(elapsed * 1.3) + 1) * 0.11;

      energyRing.rotation.z = elapsed * 0.24 - scroll * Math.PI * 0.4;
      energyRing.scale.setScalar(1 + Math.cos(elapsed * 0.9) * 0.02);

      mainRig.rotation.y += ((mouse.x * 0.16 + scroll * 0.48) - mainRig.rotation.y) * 0.025;
      mainRig.rotation.x += ((mouse.y * 0.08) - mainRig.rotation.x) * 0.025;

      const targetX = parallaxX + Math.sin(scroll * Math.PI * 2) * 0.25;
      const targetY = -parallaxY * 0.65 + 0.3 - scroll * 0.9;
      camera.position.x += (targetX - camera.position.x) * 0.035;
      camera.position.y += (targetY - camera.position.y) * 0.035;
      camera.position.z += (7.2 - scroll * 2.1 - camera.position.z) * 0.04;
      cameraTarget.x = mouse.x * 0.45;
      cameraTarget.y = mouse.y * -0.24 + scroll * 0.16;
      camera.lookAt(cameraTarget);

      renderer.render(scene, camera);
      animationFrame = window.requestAnimationFrame(animate);
    };

    let animationFrame = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(animationFrame);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", onScroll);
      introTimeline.kill();

      starGeometry.dispose();
      starMaterial.dispose();
      backgroundGeometry.dispose();
      backgroundMaterial.dispose();
      coreGeometry.dispose();
      coreMaterial.dispose();
      glowShellGeometry.dispose();
      glowShellMaterial.dispose();
      wireGeometry.dispose();
      wireMaterial.dispose();
      haloGeometry.dispose();
      haloMaterial.dispose();
      ringGeometry.dispose();
      ringMaterial.dispose();
      dustGeometry.dispose();
      dustMaterial.dispose();
      particleTexture.dispose();
      renderer.dispose();

      if (mount.contains(renderer.domElement)) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div ref={mountRef} className="experience-canvas" aria-hidden="true" />;
}

export default Experience;
