import { useEffect, useRef } from 'react';
import * as THREE from 'three';

/** A panoramic map responds to pointer movement and can be dragged on its open areas. */
export function HomeWorld() {
  const canvasHost = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const host = canvasHost.current;
    if (!host) return;
    let renderer: THREE.WebGLRenderer;
    try { renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' }); } catch { return; }
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.25));
    host.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, 1, .1, 50); camera.position.z = 11;
    scene.add(new THREE.HemisphereLight(0xe2f9ff, 0x31304f, 2));
    const lamp = new THREE.DirectionalLight(0xffe3ae, 2); lamp.position.set(2, 5, 7); scene.add(lamp);
    const group = new THREE.Group(); scene.add(group);
    const palette = [0x86d9d3, 0xeac995, 0xc1b6f0, 0xa4d5f0];
    const pieces: THREE.Mesh[] = [];
    for (let i = 0; i < 8; i++) {
      const geometry = i % 3 === 0 ? new THREE.OctahedronGeometry(.075 + (i % 2) * .025) : new THREE.IcosahedronGeometry(.035 + (i % 3) * .015, 0);
      const material = new THREE.MeshStandardMaterial({ color: palette[i % palette.length], metalness: .45, roughness: .28, emissive: palette[i % palette.length], emissiveIntensity: .08, transparent: true, opacity: .72 });
      const piece = new THREE.Mesh(geometry, material);
      piece.position.set(Math.sin(i * 2.4) * 2.1, Math.cos(i * 3.2) * 1.4, (i % 3) * .2);
      piece.userData.baseY = piece.position.y; group.add(piece); pieces.push(piece);
    }
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0, pointerX = 0, pointerY = 0;
    const resize = () => { const { width, height } = host.getBoundingClientRect(); if (!width || !height) return; renderer.setSize(width, height, false); camera.aspect = width / height; camera.updateProjectionMatrix(); renderer.render(scene, camera); };
    const observer = new ResizeObserver(resize); observer.observe(host); resize();
    const move = (event: PointerEvent) => { pointerX = (event.clientX / innerWidth - .5); pointerY = (event.clientY / innerHeight - .5); };
    const render = (time: number) => { if (document.hidden || motion.matches) return; group.rotation.y += (pointerX * .22 - group.rotation.y) * .03; group.rotation.x += (pointerY * .12 - group.rotation.x) * .03; pieces.forEach((piece, i) => { piece.position.y = piece.userData.baseY + Math.sin(time * .0006 + i) * .055; piece.rotation.y = time * .0003 + i; piece.rotation.x = time * .0002 + i; }); renderer.render(scene, camera); frame = requestAnimationFrame(render); };
    const sync = () => { cancelAnimationFrame(frame); if (!document.hidden && !motion.matches) frame = requestAnimationFrame(render); else renderer.render(scene, camera); };
    window.addEventListener('pointermove', move); document.addEventListener('visibilitychange', sync); motion.addEventListener('change', sync); sync();
    return () => { cancelAnimationFrame(frame); observer.disconnect(); window.removeEventListener('pointermove', move); document.removeEventListener('visibilitychange', sync); motion.removeEventListener('change', sync); pieces.forEach(piece => { piece.geometry.dispose(); (piece.material as THREE.Material).dispose(); }); renderer.dispose(); renderer.domElement.remove(); };
  }, []);
  useEffect(() => {
    const shell = document.querySelector<HTMLElement>('.app-shell.view-home');
    const hero = document.querySelector<HTMLElement>('.home-hero');
    if (!shell || !hero) return;
    const canvas = document.createElement('canvas');
    canvas.className = 'world-magic-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    shell.prepend(canvas);
    const context = canvas.getContext('2d');
    if (!context) return;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0, visible = true, lastFrame = 0;
    const resize = () => {
      const box = shell.getBoundingClientRect();
      const ratio = Math.min(devicePixelRatio, 1.25);
      canvas.width = Math.round(box.width * ratio); canvas.height = Math.round(box.height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    };
    const observer = new ResizeObserver(resize); observer.observe(shell); resize();
    const visibility = new IntersectionObserver(entries => { visible = entries[0]?.isIntersecting ?? false; sync(); });
    visibility.observe(hero);
    const render = (time: number) => {
      if (time - lastFrame < 32) { frame = requestAnimationFrame(render); return; }
      lastFrame = time;
      const bounds = shell.getBoundingClientRect(), area = bounds;
      context.clearRect(0, 0, area.width, area.height);
      if (!visible || document.hidden || motion.matches) return;
      const width = Math.max(innerWidth * 1.12, innerHeight * 1.99);
      const height = width * 941 / 1672;
      const dx = parseFloat(shell.style.getPropertyValue('--world-x')) || 0;
      const dy = parseFloat(shell.style.getPropertyValue('--world-y')) || 0;
      const left = bounds.left + (bounds.width - width) * (1 + dx / 100);
      const top = bounds.top + (bounds.height - height) * (0 + dy / 100);
      const scale = width / 1672;
      const x = left + 884 * scale - area.left, y = top + 144 * scale - area.top;
      context.save(); context.translate(x, y); context.scale(29 * scale, 37 * scale);
      context.beginPath(); context.ellipse(0, 0, 1, 1, 0, 0, Math.PI * 2); context.clip();
      const glow = context.createRadialGradient(0, 0, .08, 0, 0, 1);
      glow.addColorStop(0, 'rgba(245,213,255,.65)'); glow.addColorStop(.55, 'rgba(171,70,255,.53)'); glow.addColorStop(1, 'rgba(129,43,237,0)');
      context.fillStyle = glow; context.fillRect(-1, -1, 2, 2);
      context.rotate(time * .00155); context.lineWidth = .065; context.strokeStyle = 'rgba(255,237,255,.95)';
      for (let arm = 0; arm < 2; arm++) {
        context.beginPath();
        for (let i = 0; i <= 80; i++) {
          const t = i / 80, angle = t * Math.PI * 3.2 + arm * Math.PI, radius = .05 + t * .78;
          const px = Math.cos(angle) * radius, py = Math.sin(angle) * radius;
          if (i === 0) context.moveTo(px, py); else context.lineTo(px, py);
        }
        context.stroke();
      }
      context.restore();

      // Effects use the same image coordinates as the backdrop so they follow its movement.
      context.save();
      context.translate(left - area.left, top - area.top);
      context.scale(scale, scale);
      const halo = (cx: number, cy: number, radius: number, color: string, strength: number) => {
        const light = context.createRadialGradient(cx, cy, 0, cx, cy, radius);
        light.addColorStop(0, color); light.addColorStop(1, 'rgba(255,255,255,0)');
        context.globalAlpha = strength; context.fillStyle = light;
        context.beginPath(); context.arc(cx, cy, radius, 0, Math.PI * 2); context.fill();
      };
      // Portal and castle glow breathe gently, like light from within the scene.
      halo(884, 144, 65, 'rgba(191,108,255,.42)', .72 + Math.sin(time * .002) * .2);
      halo(1182, 248, 42, 'rgba(255,194,93,.45)', .65 + Math.sin(time * .0025 + 1) * .2);
      halo(1408, 151, 53, 'rgba(255,191,89,.48)', .65 + Math.sin(time * .003 + 2) * .12);
      halo(977, 294, 42, 'rgba(255,226,120,.42)', .55 + Math.sin(time * .0028) * .2);
      context.globalAlpha = 1;
      // Water glints descend within the illustrated falls and fade at their edges.
      context.save();
      context.beginPath(); context.ellipse(905, 450, 27, 55, 0, 0, Math.PI * 2); context.clip();
      for (let i = 0; i < 15; i++) {
        const sx = 882 + (i * 19 % 47);
        const sy = 399 + ((time * (.035 + (i % 3) * .01) + i * 17) % 104);
        context.strokeStyle = i % 2 ? 'rgba(177,249,255,.45)' : 'rgba(77,200,255,.38)';
        context.lineWidth = i % 3 === 0 ? 2 : 1;
        context.beginPath(); context.moveTo(sx, sy); context.lineTo(sx - 1, sy + 9 + i % 7); context.stroke();
      }
      context.restore();
      // Small firefly-like sparks rise around the magic portal and castle.
      for (let i = 0; i < 12; i++) {
        const centerX = i < 6 ? 884 : 1180, centerY = i < 6 ? 145 : 250;
        const phase = (time * .00024 + i * .173) % 1;
        const px = centerX + Math.sin(i * 8.1 + time * .0006) * (22 + i % 4 * 7);
        const py = centerY + 24 - phase * 72;
        context.globalAlpha = Math.sin(phase * Math.PI) * .75;
        context.fillStyle = i < 6 ? '#f0c9ff' : '#ffe8a5';
        context.beginPath(); context.arc(px, py, 1.1 + (i % 3) * .35, 0, Math.PI * 2); context.fill();
      }
      context.restore(); frame = requestAnimationFrame(render);
    };
    const sync = () => { cancelAnimationFrame(frame); if (visible && !document.hidden && !motion.matches) frame = requestAnimationFrame(render); else context.clearRect(0, 0, canvas.width, canvas.height); };
    document.addEventListener('visibilitychange', sync); motion.addEventListener('change', sync); sync();
    return () => { cancelAnimationFrame(frame); observer.disconnect(); visibility.disconnect(); canvas.remove(); document.removeEventListener('visibilitychange', sync); motion.removeEventListener('change', sync); };
  }, []);
  useEffect(() => {
    const shell = document.querySelector<HTMLElement>('.app-shell.view-home');
    const hero = document.querySelector<HTMLElement>('.home-hero');
    if (!shell || !hero) return;
    const canvas = document.createElement('canvas');
    canvas.className = 'world-art-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    shell.prepend(canvas);
    const context = canvas.getContext('2d');
    if (!context) return;
    const wheel = new Image(); wheel.src = new URL('../assets/noova-gear.png', import.meta.url).href;
    const banner = new Image(); banner.src = new URL('../assets/noova-banner.png', import.meta.url).href;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0, inView = true, lastFrame = 0;
    const resize = () => {
      const rect = shell.getBoundingClientRect(), pixelRatio = Math.min(devicePixelRatio, 1.25);
      canvas.width = Math.round(rect.width * pixelRatio); canvas.height = Math.round(rect.height * pixelRatio);
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      if (motion.matches) draw(0);
    };
    const draw = (time: number) => {
      const bounds = shell.getBoundingClientRect(), area = bounds;
      context.clearRect(0, 0, area.width, area.height);
      if (!inView || document.hidden) return;
      const width = Math.max(innerWidth * 1.12, innerHeight * 1.99), height = width * 941 / 1672;
      const dx = parseFloat(shell.style.getPropertyValue('--world-x')) || 0, dy = parseFloat(shell.style.getPropertyValue('--world-y')) || 0;
      const left = bounds.left + (bounds.width - width) * (1 + dx / 100), top = bounds.top + (bounds.height - height) * (0 + dy / 100);
      const scale = width / 1672;
      context.save(); context.translate(left - area.left, top - area.top); context.scale(scale, scale);
      context.filter = document.documentElement.dataset.theme === 'dark' ? 'brightness(.76)' : 'brightness(.95)';
      if (banner.complete && banner.naturalWidth) {
        // Top edge is pinned; each strip moves gradually more toward the loose end.
        for (let row = 0; row < 138; row += 2) {
          const wave = motion.matches ? 0 : Math.sin(time * .0014 - row * .045) * 1.5 * (row / 138);
          context.drawImage(banner, 160, 60 + row * 9.3, 750, 19, 1262 + wave, 18 + row, 80, 2.1);
        }
      }
      if (wheel.complete && wheel.naturalWidth) {
        context.save(); context.translate(1540, 152); context.scale(1, 1.12);
        context.rotate(motion.matches ? 0 : time * .00016);
        context.drawImage(wheel, 280, 35, 920, 930, -90, -90, 180, 180);
        context.restore();
      }
      context.restore();
    };
    const render = (time: number) => { if (time - lastFrame >= 32) { draw(time); lastFrame = time; } if (inView && !document.hidden && !motion.matches) frame = requestAnimationFrame(render); };
    const sync = () => { cancelAnimationFrame(frame); if (inView && !document.hidden && !motion.matches) frame = requestAnimationFrame(render); else draw(0); };
    const observer = new ResizeObserver(resize); observer.observe(shell);
    const visibility = new IntersectionObserver(entries => { inView = entries[0]?.isIntersecting ?? false; sync(); }); visibility.observe(hero);
    wheel.onload = sync; banner.onload = sync;
    document.addEventListener('visibilitychange', sync); motion.addEventListener('change', sync); resize(); sync();
    return () => { cancelAnimationFrame(frame); observer.disconnect(); visibility.disconnect(); wheel.onload = null; banner.onload = null; canvas.remove(); document.removeEventListener('visibilitychange', sync); motion.removeEventListener('change', sync); };
  }, []);
  useEffect(() => {
    const shell = document.querySelector<HTMLElement>('.app-shell.view-home');
    const hero = document.querySelector<HTMLElement>('.home-hero');
    if (!shell || !hero) return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let offsetX = 0, offsetY = 0, dragging = false, lastX = 0, lastY = 0;
    let pointerX = 0, pointerY = 0, currentX = 0, currentY = 0, frame = 0, previousTime = 0;
    const scrollArea = shell.querySelector<HTMLElement>('.home-scroll');
    let scrollTimer = 0, scrolling = false;
    const onScroll = () => {
      scrolling = true; window.clearTimeout(scrollTimer);
      scrollTimer = window.setTimeout(() => { scrolling = false; previousTime = 0; }, 180);
    };
    scrollArea?.addEventListener('scroll', onScroll, { passive: true });
    const paint = (x: number, y: number) => {
      shell.style.setProperty('--world-x', `${x.toFixed(3)}%`);
      shell.style.setProperty('--world-y', `${y.toFixed(3)}%`);
    };
    const animate = (time: number) => {
      if (motion.matches || document.hidden) return;
      if (scrolling) { previousTime = 0; frame = requestAnimationFrame(animate); return; }
      const delta = Math.min((time - (previousTime || time)) / 1000, .05); previousTime = time;
      const driftX = dragging ? 0 : Math.sin(time * .00009) * .45;
      const driftY = dragging ? 0 : Math.sin(time * .00012) * .18;
      const targetX = offsetX + (dragging ? 0 : pointerX) + driftX;
      const targetY = offsetY + (dragging ? 0 : pointerY) + driftY;
      const blend = 1 - Math.exp(-delta * (dragging ? 12 : 3.5));
      currentX += (targetX - currentX) * blend;
      currentY += (targetY - currentY) * blend;
      paint(currentX, currentY);
      frame = requestAnimationFrame(animate);
    };
    const updateAnimation = () => {
      cancelAnimationFrame(frame); previousTime = 0;
      if (!motion.matches && !document.hidden) frame = requestAnimationFrame(animate);
      else { currentX = offsetX; currentY = offsetY; paint(currentX, currentY); }
    };
    const move = (event: PointerEvent) => {
      if (dragging) {
        offsetX = Math.max(-5, Math.min(5, offsetX + (event.clientX - lastX) * .015));
        offsetY = Math.max(-1.5, Math.min(1.5, offsetY + (event.clientY - lastY) * .008));
        lastX = event.clientX; lastY = event.clientY;
        if (motion.matches) paint(offsetX, offsetY);
        return;
      }
      if (motion.matches || event.pointerType === 'touch') return;
      pointerX = (event.clientX / innerWidth - .5) * -1.2;
      pointerY = (event.clientY / innerHeight - .5) * -.7;
    };
    const down = (event: PointerEvent) => {
      if (event.target !== hero || event.button !== 0) return;
      dragging = true; lastX = event.clientX; lastY = event.clientY;
      pointerX = 0; pointerY = 0;
      hero.setPointerCapture(event.pointerId); hero.classList.add('is-map-dragging');
    };
    const up = () => { dragging = false; hero.classList.remove('is-map-dragging'); };
    const reset = () => { dragging = false; pointerX = 0; pointerY = 0; hero.classList.remove('is-map-dragging'); };
    window.addEventListener('pointermove', move); window.addEventListener('blur', reset);
    hero.addEventListener('pointerdown', down); hero.addEventListener('pointerup', up); hero.addEventListener('pointercancel', up);
    motion.addEventListener('change', updateAnimation); document.addEventListener('visibilitychange', updateAnimation); updateAnimation();
    return () => { scrollArea?.removeEventListener('scroll', onScroll); window.clearTimeout(scrollTimer); window.removeEventListener('pointermove', move); window.removeEventListener('blur', reset); hero.removeEventListener('pointerdown', down); hero.removeEventListener('pointerup', up); hero.removeEventListener('pointercancel', up); motion.removeEventListener('change', updateAnimation); document.removeEventListener('visibilitychange', updateAnimation); cancelAnimationFrame(frame); shell.style.removeProperty('--world-x'); shell.style.removeProperty('--world-y'); };
  }, []);
  return <div className="home-world-atmosphere" aria-hidden="true"><div ref={canvasHost} className="world-game-pieces" /></div>;
}
