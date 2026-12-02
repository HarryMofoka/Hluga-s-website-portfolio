"use client";

import * as THREE from "three";
import { PortfolioCanvas3D, PortfolioSceneContext } from "./PortfolioCanvas3D";
import { useCMS } from "@/context/CMSContext";

/**
 * Interactive 3D Architectural Sculpture reacting to the live CMS accent theme.
 */
export function HeroMonolith3D() {
  const { config } = useCMS();
  const accentHex = config.theme?.accent || "#75c5de";

  const buildScene = ({ root }: PortfolioSceneContext) => {
    const accentColor = new THREE.Color(accentHex);

    // Faceted obsidian core icosahedron
    const coreGeo = new THREE.IcosahedronGeometry(0.95, 0);
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0x181b20,
      flatShading: true,
      roughness: 0.25,
      metalness: 0.75,
    });
    const core = new THREE.Mesh(coreGeo, coreMat);
    root.add(core);

    // Luminous geodesic wireframe cage around the core
    const wireGeo = new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(1.18, 1));
    const wireMat = new THREE.LineBasicMaterial({
      color: accentColor,
      transparent: true,
      opacity: 0.75,
    });
    const wire = new THREE.LineSegments(wireGeo, wireMat);
    root.add(wire);

    // Dual editorial orbital rings
    const ring1 = new THREE.Mesh(
      new THREE.TorusGeometry(1.58, 0.028, 10, 64),
      new THREE.MeshStandardMaterial({
        color: accentColor,
        emissive: accentColor,
        emissiveIntensity: 0.35,
        metalness: 0.6,
        roughness: 0.2,
      })
    );
    ring1.rotation.set(Math.PI / 2.6, 0.3, 0);
    root.add(ring1);

    const ring2 = new THREE.Mesh(
      new THREE.TorusGeometry(1.82, 0.018, 8, 64),
      new THREE.MeshStandardMaterial({
        color: 0xf4f1ea,
        roughness: 0.35,
        metalness: 0.5,
      })
    );
    ring2.rotation.set(-Math.PI / 3.1, -0.4, 0.5);
    root.add(ring2);

    // Orbiting geometric code nodes
    const nodes: { mesh: THREE.Mesh; angle: number; radius: number; yOffset: number }[] = [];
    for (let i = 0; i < 6; i++) {
      const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(0.14, 0.14, 0.14),
        new THREE.MeshStandardMaterial({
          color: i % 2 === 0 ? accentColor : 0xf4f1ea,
          emissive: accentColor,
          emissiveIntensity: i % 2 === 0 ? 0.5 : 0.15,
          roughness: 0.3,
          metalness: 0.4,
        })
      );
      const angle = (i / 6) * Math.PI * 2;
      const radius = 1.62 + (i % 2) * 0.25;
      const yOffset = ((i % 3) - 1) * 0.45;
      root.add(mesh);
      nodes.push({ mesh, angle, radius, yOffset });
    }

    return {
      onFrame: (elapsed: number) => {
        core.rotation.y = elapsed * 0.45;
        core.rotation.x = Math.sin(elapsed * 0.6) * 0.2;
        wire.rotation.y = -elapsed * 0.25;
        ring1.rotation.z = elapsed * 0.4;
        ring2.rotation.z = -elapsed * 0.28;
        nodes.forEach((n, idx) => {
          const a = n.angle + elapsed * 0.55;
          n.mesh.position.set(
            Math.cos(a) * n.radius,
            n.yOffset + Math.sin(elapsed * 1.8 + idx) * 0.1,
            Math.sin(a) * n.radius
          );
          n.mesh.rotation.x = elapsed * 1.2;
          n.mesh.rotation.y = elapsed * 0.9;
        });
      },
    };
  };

  return (
    <div style={{ position: "relative" }}>
      <PortfolioCanvas3D
        buildScene={buildScene}
        sceneKey={accentHex}
        cameraPosition={[0, 0.55, 4.6]}
        height={290}
        ariaLabel="Interactive 3D geometric HLUGA architecture monolith"
        fallbackLabel="HLUGA 3D Architecture Sculpture"
      />
      <p
        style={{
          textAlign: "center",
          fontSize: "0.75rem",
          letterSpacing: "0.08em",
          textTransform: "uppercase",
          opacity: 0.65,
          marginTop: 6,
        }}
      >
        Drag to orbit · Procedural Three.js
      </p>
    </div>
  );
}
