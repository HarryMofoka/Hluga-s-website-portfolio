"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

export interface PortfolioSceneContext {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  renderer: THREE.WebGLRenderer;
  root: THREE.Group;
}

export interface PortfolioSceneHooks {
  onFrame?: (elapsed: number, delta: number) => void;
  dispose?: () => void;
}

interface PortfolioCanvas3DProps {
  buildScene: (ctx: PortfolioSceneContext) => PortfolioSceneHooks | void;
  sceneKey: string;
  cameraPosition?: [number, number, number];
  ariaLabel: string;
  height?: number;
  fallbackLabel?: string;
}

export function PortfolioCanvas3D({
  buildScene,
  sceneKey,
  cameraPosition = [0, 0.8, 4.4],
  ariaLabel,
  height = 280,
  fallbackLabel = "Interactive 3D Sculpture",
}: PortfolioCanvas3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    setWebglUnavailable(false);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;

    const width = container.clientWidth || 360;
    const h = container.clientHeight || height;
    renderer.setSize(width, h, false);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / Math.max(h, 1), 0.1, 100);
    camera.position.set(cameraPosition[0], cameraPosition[1], cameraPosition[2]);
    camera.lookAt(0, 0, 0);

    const ambient = new THREE.AmbientLight(0xffffff, 0.85);
    scene.add(ambient);

    const key = new THREE.DirectionalLight(0xf4f1ea, 1.4);
    key.position.set(4, 5, 5);
    scene.add(key);

    const rim = new THREE.DirectionalLight(0x75c5de, 0.9);
    rim.position.set(-5, 3, -4);
    scene.add(rim);

    const root = new THREE.Group();
    scene.add(root);

    const hooks = buildScene({ scene, camera, renderer, root }) || {};

    const reducedMotion =
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let isDragging = false;
    let lastX = 0;
    let lastY = 0;
    let targetRotY = 0;
    let targetRotX = 0;

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      renderer.domElement.setPointerCapture?.(e.pointerId);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      targetRotY += dx * 0.01;
      targetRotX = Math.max(-0.5, Math.min(0.5, targetRotX + dy * 0.008));
    };

    const onPointerUp = () => {
      isDragging = false;
    };

    renderer.domElement.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);

    const resizeObserver =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver((entries) => {
            const entry = entries[0];
            if (!entry) return;
            const w = Math.max(1, Math.floor(entry.contentRect.width));
            const nextH = Math.max(1, Math.floor(entry.contentRect.height));
            camera.aspect = w / nextH;
            camera.updateProjectionMatrix();
            renderer.setSize(w, nextH, false);
          })
        : null;
    resizeObserver?.observe(container);

    const clock = new THREE.Clock();
    let rafId = 0;

    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      if (!isDragging && !reducedMotion) {
        targetRotY += delta * 0.32;
      }
      root.rotation.y += (targetRotY - root.rotation.y) * 0.12;
      root.rotation.x += (targetRotX - root.rotation.x) * 0.12;

      if (!reducedMotion) {
        hooks.onFrame?.(elapsed, delta);
      }
      renderer.render(scene, camera);
    };

    animate();

    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObserver?.disconnect();
      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      hooks.dispose?.();

      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.LineSegments) {
          obj.geometry?.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material?.dispose();
          }
        }
      });

      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sceneKey]);

  if (webglUnavailable) {
    return (
      <div
        role="img"
        aria-label={ariaLabel}
        style={{
          height,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          border: "1px solid rgba(244, 241, 234, 0.14)",
          borderRadius: 12,
          color: "var(--hl-muted)",
          fontSize: "0.85rem",
        }}
      >
        {fallbackLabel}
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      role="img"
      aria-label={ariaLabel}
      style={{
        width: "100%",
        height,
        cursor: "grab",
        touchAction: "none",
        userSelect: "none",
      }}
    />
  );
}
