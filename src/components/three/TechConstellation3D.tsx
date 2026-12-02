"use client";

import * as THREE from "three";
import { PortfolioCanvas3D, PortfolioSceneContext } from "./PortfolioCanvas3D";
import { useCMS } from "@/context/CMSContext";

/**
 * Interactive 3D Engineering Pillars Constellation for the About / Services pages.
 */
export function TechConstellation3D() {
  const { config } = useCMS();
  const accentHex = config.theme?.accent || "#75c5de";

  const buildScene = ({ root }: PortfolioSceneContext) => {
    const accent = new THREE.Color(accentHex);

    // Central faceted prism
    const prism = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.75, 0),
      new THREE.MeshStandardMaterial({
        color: accent,
        emissive: accent,
        emissiveIntensity: 0.32,
        flatShading: true,
        roughness: 0.2,
        metalness: 0.5,
      })
    );
    root.add(prism);

    // Four orbiting pillar satellites (Performance, Accessibility, Motion, Architecture)
    const pillarColors = [0x75c5de, 0xf4f1ea, 0x38bdf8, 0x94a3b8];
    const satellites = pillarColors.map((col, idx) => {
      const angle = (idx / pillarColors.length) * Math.PI * 2;
      const mesh = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.24, 0),
        new THREE.MeshStandardMaterial({
          color: col,
          flatShading: true,
          roughness: 0.3,
          metalness: 0.45,
        })
      );
      root.add(mesh);
      return { mesh, angle, radius: 1.55, phase: idx * 1.4 };
    });

    const halo = new THREE.Mesh(
      new THREE.TorusGeometry(1.55, 0.02, 8, 64),
      new THREE.MeshStandardMaterial({
        color: 0xf4f1ea,
        transparent: true,
        opacity: 0.45,
      })
    );
    halo.rotation.x = Math.PI / 2;
    root.add(halo);

    return {
      onFrame: (elapsed: number) => {
        prism.rotation.y = elapsed * 0.6;
        prism.position.y = Math.sin(elapsed * 1.6) * 0.08;
        satellites.forEach((s) => {
          const a = s.angle + elapsed * 0.5;
          s.mesh.position.set(
            Math.cos(a) * s.radius,
            Math.sin(elapsed * 1.9 + s.phase) * 0.22,
            Math.sin(a) * s.radius
          );
          s.mesh.rotation.y = elapsed * 1.1;
        });
      },
    };
  };

  return (
    <PortfolioCanvas3D
      buildScene={buildScene}
      sceneKey={`constellation-${accentHex}`}
      cameraPosition={[0, 1.0, 4.5]}
      height={240}
      ariaLabel="Interactive 3D frontend craft constellation"
      fallbackLabel="Frontend Engineering 3D Constellation"
    />
  );
}
