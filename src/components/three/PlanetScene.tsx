import { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";

/**
 * "Our Planet": a lacquered black sphere inside a brushed-gold ring, lit by
 * studio light strips (no HDR download). It turns slowly and leans toward
 * the pointer.
 */
function Planet() {
  const group = useRef<THREE.Group>(null);
  const ring = useRef<THREE.Group>(null);

  useFrame((state, dt) => {
    if (!group.current || !ring.current) return;
    group.current.rotation.y += dt * 0.12;
    ring.current.rotation.z += dt * 0.05;
    const tx = 0.32 + state.pointer.y * 0.18;
    const tz = 0.28 - state.pointer.x * 0.2;
    group.current.rotation.x = THREE.MathUtils.lerp(group.current.rotation.x, tx, 0.04);
    group.current.rotation.z = THREE.MathUtils.lerp(group.current.rotation.z, tz, 0.04);
  });

  return (
    <group ref={group} rotation={[0.32, 0, 0.28]}>
      <mesh>
        <sphereGeometry args={[1, 128, 128]} />
        <meshPhysicalMaterial color="#0d0d0f" metalness={0.55} roughness={0.28} clearcoat={1} clearcoatRoughness={0.12} />
      </mesh>
      <group ref={ring} rotation={[Math.PI / 2, 0, 0]}>
        <mesh>
          <ringGeometry args={[1.42, 2.02, 192, 1]} />
          <meshStandardMaterial color="#d6b36c" metalness={1} roughness={0.22} side={THREE.DoubleSide} />
        </mesh>
        <mesh>
          <ringGeometry args={[2.1, 2.14, 192, 1]} />
          <meshStandardMaterial color="#d9d9de" metalness={1} roughness={0.15} side={THREE.DoubleSide} />
        </mesh>
      </group>
    </group>
  );
}

export default function PlanetScene({ active, onReady }: { active: boolean; onReady?: () => void }) {
  return (
    <Canvas
      dpr={[1, 1.75]}
      camera={{ position: [0, 0, 8.4], fov: 32 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      frameloop={active ? "always" : "never"}
      onCreated={() => onReady?.()}
      aria-hidden="true"
    >
      <ambientLight intensity={0.15} />
      <directionalLight position={[3, 4, 5]} intensity={1.2} color="#fff3d6" />
      <Planet />
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={4} color="#fff1d0" position={[0, 4, -2]} rotation-x={Math.PI / 2} scale={[8, 1.6, 1]} />
        <Lightformer form="rect" intensity={2.2} color="#ecd8a0" position={[-4, 0.5, 1]} rotation-y={Math.PI / 2} scale={[1.2, 5, 1]} />
        <Lightformer form="rect" intensity={1.6} color="#c9c9ce" position={[4, -0.5, 2]} rotation-y={-Math.PI / 2} scale={[1, 4, 1]} />
        <Lightformer form="ring" intensity={1.2} color="#ecd8a0" position={[0, -3, 3]} scale={2.5} />
      </Environment>
    </Canvas>
  );
}
