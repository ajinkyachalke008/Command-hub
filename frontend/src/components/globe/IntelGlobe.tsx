"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Sphere, Html, Line, Points, PointMaterial } from "@react-three/drei";
import { Suspense, useRef, useMemo, useState } from "react";
import * as THREE from 'three';

// ── Theme configuration ──
const THEME = {
  bg: "#050505",
  globeSolid: "#020617",                 // Super dark slate
  globeWire: "#0ea5e9",                  // Neon Blue outline
  gridColor: "#27272a",                  // Background grid
  satellite: "#22c55e",                  // Tactical Green
  infrastructure: "#8b5cf6",             // Neon Purple (Cables)
  threat: "#ef4444",                     // High Risk Red
  sentimentHigh: "#3b82f6",              // Blue
  sentimentLow: "#ea580c"                // Orange
};

function BaseEarth() {
  const earthRef = useRef<THREE.Group>(null);
  
  useFrame(() => {
    if (earthRef.current) earthRef.current.rotation.y += 0.0003;
  });

  return (
    <group ref={earthRef}>
      {/* Ocean/Landmass base core */}
      <Sphere args={[2, 64, 64]}>
        <meshStandardMaterial color={THEME.globeSolid} roughness={0.7} metalness={0.2} transparent opacity={0.95} />
      </Sphere>
      
      {/* High-tech orbital grid (Latitude/Longitude frame) */}
      <Sphere args={[2.01, 32, 32]}>
        <meshBasicMaterial color={THEME.globeWire} wireframe={true} transparent={true} opacity={0.15} blending={THREE.AdditiveBlending} />
      </Sphere>
    </group>
  );
}

// ── 1. SIGNAL: Satellites ──
function SatelliteLayer({ isCritical }: { isCritical: boolean }) {
  // Generate 80 LEO satellites
  const sats = useMemo(() => Array.from({length: 80}, () => ({
    lat: (Math.random() - 0.5) * 180,
    lon: (Math.random() - 0.5) * 360,
    alt: Math.random() * 0.4 + 0.3,
    speed: Math.random() * 0.03 + 0.01,
    jammed: Math.random() > 0.85
  })), []);

  const groupRef = useRef<THREE.Group>(null);
  
  useFrame(({ clock }) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = clock.getElapsedTime() * 0.04;
      groupRef.current.rotation.z = Math.sin(clock.getElapsedTime() * 0.01) * 0.05;
    }
  });

  return (
    <group ref={groupRef}>
      {sats.map((sat, i) => {
        const phi = (90 - sat.lat) * (Math.PI / 180);
        const theta = (sat.lon + 180) * (Math.PI / 180);
        const r = 2.05 + sat.alt;
        const x = -(r * Math.sin(phi) * Math.cos(theta));
        const z = (r * Math.sin(phi) * Math.sin(theta));
        const y = (r * Math.cos(phi));
        
        // During critical threat, jammed satellites flash red.
        const color = (isCritical && sat.jammed) ? THEME.threat : THEME.satellite;

        return (
          <mesh key={'sat'+i} position={[x, y, z]}>
            <sphereGeometry args={[0.012, 8, 8]} />
            <meshBasicMaterial color={color} />
            {(isCritical && sat.jammed) && <pointLight color={THEME.threat} intensity={0.4} distance={0.5} />}
          </mesh>
        );
      })}
    </group>
  );
}

// ── 2. INFRASTRUCTURE: Subsea Cables ──
function InfrastructureLayer({ isCritical }: { isCritical: boolean }) {
  // Draw simulated connection curves across the ocean
  const cables = useMemo(() => {
    const points: [number, number, number][][] = [];
    // Trans-Pacific
    points.push([ [1.8, 0.5, 0.8], [0, 0, 2.1], [-1.8, 0.5, 0.8] ]);
    // Trans-Atlantic
    points.push([ [1.5, 1.0, -1.0], [0.5, 1.2, -1.8], [-1.2, 0.8, -1.5] ]);
    return points;
  }, []);

  return (
    <group>
      {cables.map((pts, i) => {
        const curve = new THREE.QuadraticBezierCurve3(
          new THREE.Vector3(...pts[0]),
          new THREE.Vector3(...pts[1]),
          new THREE.Vector3(...pts[2])
        );
        const linePoints = curve.getPoints(50);
        // If critical, the Pacific cable turns red
        const color = (isCritical && i === 0) ? THEME.threat : THEME.infrastructure;
        return (
          <Line key={'cable'+i} points={linePoints} color={color} lineWidth={1.5} opacity={isCritical && i === 0 ? 1 : 0.4} transparent />
        );
      })}
    </group>
  );
}

// ── 3. EVENTS: Hotspots (Pulsing Red) ──
function HotspotsLayer({ isCritical }: { isCritical: boolean }) {
  const spots = useMemo(() => [
    { name: "SCS NAVAL BUILDUP", lat: 15, lon: 115, baseSeverity: 0.9 },
    { name: "BALTIC ANOMALY", lat: 55, lon: 20, baseSeverity: 0.7 },
    { name: "RED SEA TRAFFIC", lat: 20, lon: 38, baseSeverity: 0.6 }
  ], []);

  const [t, setT] = useState(0);
  useFrame(({ clock }) => setT(clock.getElapsedTime()));

  return (
    <group>
      {spots.map((spot, i) => {
        const phi = (90 - spot.lat) * (Math.PI / 180);
        const theta = (spot.lon + 180) * (Math.PI / 180);
        const r = 2.02;
        const x = -(r * Math.sin(phi) * Math.cos(theta));
        const z = (r * Math.sin(phi) * Math.sin(theta));
        const y = (r * Math.cos(phi));
        
        const severity = isCritical && i === 0 ? 1.5 : spot.baseSeverity;
        const scaleMult = 1 + Math.sin(t * 5 + i) * 0.2 * severity;

        return (
          <mesh key={'spot'+i} position={[x, y, z]} scale={[scaleMult, scaleMult, scaleMult]}>
            <sphereGeometry args={[0.04 * severity, 16, 16]} />
            <meshBasicMaterial color={THEME.threat} transparent opacity={0.6} blending={THREE.AdditiveBlending} />
            <pointLight color={THEME.threat} intensity={severity * 1.5} distance={1.2} />
            {isCritical && i === 0 && (
              <Html distanceFactor={8}>
                 <div className="text-[10px] font-bold text-[#ef4444] whitespace-nowrap bg-black/60 px-1 border border-[#ef4444]/50 backdrop-blur" style={{ transform: 'translate(10px, -15px)' }}>
                   ► CYBER-KINETIC TARGET
                 </div>
              </Html>
            )}
          </mesh>
        );
      })}
    </group>
  );
}

export default function IntelGlobe({ isCritical = false }: { isCritical?: boolean }) {
  return (
    <div className="w-full h-full cursor-grab active:cursor-grabbing relative" style={{ backgroundImage: 'radial-gradient(circle at center, #0a0a0f 0%, #000 100%)' }}>
      {/* Background Tech Grid overlay */}
      <div className="absolute inset-0 pointer-events-none opacity-20" style={{ 
        backgroundImage: 'linear-gradient(#27272a 1px, transparent 1px), linear-gradient(90deg, #27272a 1px, transparent 1px)', 
        backgroundSize: '40px 40px' 
      }} />
      
      <Canvas camera={{ position: [0, 1.5, 6], fov: 45 }}>
        <color attach="background" args={["#030305"]} />
        <ambientLight intensity={0.2} />
        <directionalLight position={[10, 5, 5]} intensity={1.5} color={THEME.globeWire} />
        <directionalLight position={[-10, -5, -5]} intensity={0.5} color={THEME.infrastructure} />
        
        <Suspense fallback={null}>
          <BaseEarth />
          <SatelliteLayer isCritical={isCritical} />
          <InfrastructureLayer isCritical={isCritical} />
          <HotspotsLayer isCritical={isCritical} />
        </Suspense>
        
        <OrbitControls 
          enablePan={false}
          enableZoom={true}
          autoRotate={!isCritical}
          autoRotateSpeed={0.3}
          minDistance={2.5}
          maxDistance={10}
        />
      </Canvas>
    </div>
  );
}
