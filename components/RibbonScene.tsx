"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

const LENGTH = 16;
const WIDTH = 1.1;
const SEGMENTS = 260;

// A strip of gold that twists like a sound wave.
function Ribbon() {
  const mesh = useRef<THREE.Mesh>(null);
  const base = useRef<Float32Array | null>(null);
  const { viewport } = useThree();

  useFrame(({ clock }) => {
    const geometry = mesh.current?.geometry;
    if (!geometry) return;
    const pos = geometry.attributes.position as THREE.BufferAttribute;
    base.current ??= Float32Array.from(pos.array);
    const src = base.current;
    const t = clock.elapsedTime;
    for (let i = 0; i < pos.count; i++) {
      const x = src[i * 3];
      const v = src[i * 3 + 1];
      const twist = x * 0.32 + t * 0.6;
      const wave = Math.sin(x * 0.42 + t * 0.9) * 1.1 + Math.sin(x * 0.17 - t * 0.4) * 0.5;
      pos.setXYZ(i, x, wave + v * Math.cos(twist), v * Math.sin(twist));
    }
    pos.needsUpdate = true;
    geometry.computeVertexNormals();
  });

  return (
    <mesh ref={mesh} scale={Math.min(1, viewport.width / 12)} rotation-z={-0.12}>
      <planeGeometry args={[LENGTH, WIDTH, SEGMENTS, 1]} />
      <meshPhysicalMaterial color="#d49a5c" metalness={1} roughness={0.22} clearcoat={0.6} side={THREE.DoubleSide} />
    </mesh>
  );
}

// Soft studio reflections so the metal reads as gold, not brown.
function lightUp({ gl, scene }: { gl: THREE.WebGLRenderer; scene: THREE.Scene }) {
  const pmrem = new THREE.PMREMGenerator(gl);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();
}

export default function RibbonScene({ running }: { running: boolean }) {
  return (
    <Canvas
      dpr={[1, 1.75]}
      frameloop={running ? "always" : "never"}
      camera={{ position: [0, 0, 9], fov: 40 }}
      gl={{ antialias: true, alpha: true }}
      style={{ pointerEvents: "none" }}
      onCreated={lightUp}
    >
      <directionalLight position={[3, 4, 5]} intensity={1.4} color="#ffe2b8" />
      <pointLight position={[-4, -2, 3]} intensity={18} color="#ff9a4d" />
      <Ribbon />
    </Canvas>
  );
}
