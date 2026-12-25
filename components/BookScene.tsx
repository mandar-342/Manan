"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

const LEFT = ["गावातलं वाचनालय", "", "आमच्या गावात एक छोटंसं", "वाचनालय आहे. तिथे लाकडी", "कपाटं आणि जुनी, पिवळसर", "पानांची पुस्तकं आहेत.", "", "संध्याकाळी शाळा सुटली की", "मुलं तिथे धावत येतात."];
const RIGHT = ["ग्रंथपाल काका प्रत्येकाला", "एक नवीन गोष्ट सुचवतात.", "", "एखादं पान समजलं नाही, तर", "ते हसून ते पान पुन्हा", "वाचून दाखवतात.", "", "रोज दहा पानं वाचणारा", "माणूस कधीच एकटा पडत नाही."];
const GLYPHS = ["अ", "क", "म", "न", "श", "ळ", "ज्ञ", "ग", "र", "व"];

const PAPER = "#f6efe2";
const pointer = { x: 0, y: 0 }; // mouse position, -1 to 1
const W = 1.5; // page width
const D = 2.1; // page depth
const LINE_TOP = 0.17; // first text line, as a fraction of page depth
const LINE_STEP = 0.085;

function family() {
  return getComputedStyle(document.documentElement).getPropertyValue("--font-devanagari").trim() || "serif";
}

function pageTexture(lines: string[], fam: string) {
  const c = document.createElement("canvas");
  c.width = 768;
  c.height = 1076;
  const g = c.getContext("2d")!;
  g.fillStyle = PAPER;
  g.fillRect(0, 0, c.width, c.height);
  g.fillStyle = "#2b1d13";
  g.textBaseline = "middle";
  lines.forEach((l, i) => {
    g.font = i === 0 && lines === LEFT ? `600 50px ${fam}` : `38px ${fam}`;
    g.fillText(l, 70, c.height * (LINE_TOP + i * LINE_STEP));
  });
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

function glyphTexture(ch: string, fam: string) {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  g.fillStyle = "#7a1f2b";
  g.font = `84px ${fam}`;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(ch, 64, 70);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function shadowTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d")!;
  const r = g.createRadialGradient(128, 128, 10, 128, 128, 128);
  r.addColorStop(0, "rgba(60,30,15,0.45)");
  r.addColorStop(1, "rgba(60,30,15,0)");
  g.fillStyle = r;
  g.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
}

function Book({ fam }: { fam: string }) {
  const float = useRef<THREE.Group>(null);
  const book = useRef<THREE.Group>(null);
  const flip = useRef<THREE.Group>(null);
  const reader = useRef<THREE.Mesh>(null);
  const glyphs = useRef<THREE.Group>(null);
  const { viewport } = useThree();

  useEffect(() => {
    const move = (e: PointerEvent) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, []);

  const left = useMemo(() => pageTexture(LEFT, fam), [fam]);
  const right = useMemo(() => pageTexture(RIGHT, fam), [fam]);
  const shadow = useMemo(() => shadowTexture(), []);
  const glyphMaps = useMemo(() => GLYPHS.map((g) => glyphTexture(g, fam)), [fam]);
  const seeds = useMemo(() => GLYPHS.map((_, i) => ({ x: (i / GLYPHS.length - 0.5) * 3, phase: i * 0.37, speed: 0.1 + (i % 3) * 0.035 })), []);

  // Portrait screens: book above the headline. Wide screens: book to the right of it.
  const portrait = viewport.aspect < 1;
  const scale = portrait ? Math.min(0.62, viewport.width / 4.8) : 0.74;
  const x = portrait ? 0 : Math.min(viewport.width * 0.25, 2.7);
  const y = portrait ? viewport.height * 0.24 : 0.55;

  useFrame(({ clock }, dt) => {
    const t = clock.elapsedTime;
    const scroll = Math.min(window.scrollY / window.innerHeight, 1.5);
    if (float.current) float.current.position.y = y + Math.sin(t * 0.9) * 0.06 + scroll * 0.9;
    const b = book.current;
    if (b) {
      b.rotation.x = THREE.MathUtils.damp(b.rotation.x, 0.85 - pointer.y * 0.1 + scroll * 0.25, 4, dt);
      b.rotation.y = THREE.MathUtils.damp(b.rotation.y, -0.32 + pointer.x * 0.18 + scroll * 0.4, 4, dt);
      b.rotation.z = THREE.MathUtils.damp(b.rotation.z, 0.06, 4, dt);
    }
    const cycle = (t % 7) / 7;
    const turn = THREE.MathUtils.smootherstep(cycle, 0.55, 0.85);
    if (flip.current) {
      flip.current.rotation.z = turn * Math.PI * 0.98;
      flip.current.visible = turn > 0.001 && turn < 0.999;
    }
    if (reader.current) {
      const line = Math.floor((t * 0.8) % RIGHT.length);
      const target = D / 2 - D * (LINE_TOP + line * LINE_STEP);
      const m = reader.current;
      m.position.z = THREE.MathUtils.damp(m.position.z, -target, 10, dt);
      (m.material as THREE.MeshBasicMaterial).opacity = RIGHT[line] ? 0.32 : 0;
    }
    glyphs.current?.children.forEach((child, i) => {
      const s = seeds[i];
      const k = (t * s.speed + s.phase) % 1;
      child.position.set(s.x + Math.sin(t + i) * 0.12, 0.3 + k * 2.2, Math.cos(t * 0.6 + i) * 0.6);
      (child as THREE.Sprite).material.opacity = Math.sin(k * Math.PI) * 0.8;
    });
  });

  return (
    <group position={[x, 0, 0]} scale={scale}>
      {/* Pedestal and its shadow */}
      <mesh position={[0, -1.55, 0]} visible={!portrait}>
        <cylinderGeometry args={[0.8, 0.86, 0.14, 64]} />
        <meshStandardMaterial color="#5b3a2f" roughness={0.75} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, -1.64, 0]} visible={!portrait}>
        <planeGeometry args={[4.6, 2.6]} />
        <meshBasicMaterial map={shadow} transparent depthWrite={false} />
      </mesh>

      <group ref={float}>
        <group ref={book}>
          {[-1, 1].map((side) => (
            <group key={side} rotation-z={side * 0.16}>
              <mesh position={[side * (W / 2 + 0.04), -0.075, 0]}>
                <boxGeometry args={[W + 0.08, 0.05, D + 0.14]} />
                <meshStandardMaterial color="#6d1a25" roughness={0.6} />
              </mesh>
              <mesh position={[(side * W) / 2, -0.01, 0]}>
                <boxGeometry args={[W, 0.08, D]} />
                <meshStandardMaterial color="#e9dfcc" roughness={0.9} />
              </mesh>
              <mesh position={[(side * W) / 2, 0.031, 0]} rotation-x={-Math.PI / 2}>
                <planeGeometry args={[W, D]} />
                <meshStandardMaterial map={side < 0 ? left : right} roughness={0.95} />
              </mesh>
            </group>
          ))}
          <group rotation-z={0.16}>
          <mesh ref={reader} rotation-x={-Math.PI / 2} position={[W / 2, 0.034, 0]}>
            <planeGeometry args={[W * 0.86, 0.12]} />
            <meshBasicMaterial color="#e0892b" transparent opacity={0.3} depthWrite={false} />
          </mesh>
          <group ref={flip} position={[0, 0.04, 0]}>
            <mesh position={[W / 2, 0, 0]} rotation-x={-Math.PI / 2}>
              <planeGeometry args={[W, D]} />
              <meshStandardMaterial map={right} roughness={0.95} />
            </mesh>
            <mesh position={[W / 2, -0.001, 0]} rotation-x={Math.PI / 2}>
              <planeGeometry args={[W, D]} />
              <meshStandardMaterial color="#efe6d6" roughness={0.95} />
            </mesh>
          </group>
          </group>
        </group>
        <group ref={glyphs}>
          {glyphMaps.map((map, i) => (
            <sprite key={i} scale={0.24}>
              <spriteMaterial map={map} transparent depthWrite={false} />
            </sprite>
          ))}
        </group>
      </group>
    </group>
  );
}

export default function BookScene() {
  const [fam, setFam] = useState<string | null>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const f = family();
    let done = false;
    const go = () => !done && ((done = true), setFam(f));
    document.fonts.load(`38px ${f}`, "अ").then(go, go);
    const t = setTimeout(go, 700);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="pointer-events-none absolute inset-0 transition-opacity duration-1000" style={{ opacity: shown ? 1 : 0 }} aria-hidden>
      {fam && (
        <Canvas
          dpr={[1, 2]}
          camera={{ position: [0, 0.6, 7.2], fov: 34 }}
          gl={{ antialias: true, alpha: true }}
          onCreated={({ camera }) => {
            camera.lookAt(0, -0.2, 0);
            setShown(true);
          }}
        >
          <ambientLight intensity={1.6} />
          <directionalLight position={[3, 6, 4]} intensity={1.6} color="#fff4e0" />
          <Book fam={fam} />
        </Canvas>
      )}
    </div>
  );
}
