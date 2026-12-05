"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { LOGISTICS_HUBS } from "./logisticsData";

const COLORS = {
  bg: "#0b1418",
  gridNode: "#203842",
  roadTrack: "#213640",
  emerald: "#2ea578",
  emeraldBright: "#45c493",
  copper: "#c95c3c",
  cab: "#e8efec",
  trailer: "#1c2c33",
  chassis: "#0f191e",
  glass: "#74c2a8",
  wheel: "#091013",
  ringMuted: "#29424d",
};

function InstancedGrid() {
  const meshRef = useRef(null);
  const cols = 13;
  const rows = 9;
  const count = cols * rows;

  const { geometry, material } = useMemo(() => {
    const geo = new THREE.CylinderGeometry(0.025, 0.025, 0.014, 8);
    const mat = new THREE.MeshBasicMaterial({
      color: COLORS.gridNode,
      transparent: true,
      opacity: 0.75,
    });
    return { geometry: geo, material: mat };
  }, []);

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    let idx = 0;

    for (let x = 0; x < cols; x += 1) {
      for (let z = 0; z < rows; z += 1) {
        dummy.position.set((x - (cols - 1) / 2) * 0.85, -0.05, (z - (rows - 1) / 2) * 0.72);
        dummy.updateMatrix();
        mesh.setMatrixAt(idx, dummy.matrix);
        idx += 1;
      }
    }

    mesh.instanceMatrix.needsUpdate = true;

    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  return <instancedMesh ref={meshRef} args={[geometry, material, count]} />;
}

function HubMarker({ hub, isSelected, onSelect }) {
  const pulseRef = useRef(null);

  useFrame(({ clock }) => {
    if (!pulseRef.current) return;
    const t = clock.getElapsedTime();
    const scale = isSelected ? 1 + Math.sin(t * 3.2) * 0.16 : 1 + Math.sin(t * 1.8) * 0.06;
    pulseRef.current.scale.set(scale, scale, 1);
  });

  const accentColor =
    hub.id === "south-depot"
      ? COLORS.copper
      : isSelected
        ? COLORS.emeraldBright
        : COLORS.emerald;

  return (
    <group
      position={hub.position}
      onClick={(event) => {
        event.stopPropagation();
        onSelect(hub.id);
      }}
      onPointerOver={() => {
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        document.body.style.cursor = "auto";
      }}
    >
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.03, 0]}>
        <ringGeometry args={[0.22, 0.27, 28]} />
        <meshBasicMaterial color={accentColor} transparent opacity={isSelected ? 0.95 : 0.45} />
      </mesh>
      <mesh ref={pulseRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.032, 0]}>
        <ringGeometry args={[0.35, 0.38, 28]} />
        <meshBasicMaterial color={accentColor} transparent opacity={isSelected ? 0.55 : 0.16} />
      </mesh>
      <mesh position={[0, 0.04, 0]}>
        <cylinderGeometry args={[0.14, 0.17, 0.08, 20]} />
        <meshStandardMaterial color={COLORS.trailer} metalness={0.35} roughness={0.55} />
      </mesh>
      <mesh position={[0, 0.28, 0]}>
        <cylinderGeometry args={[0.022, 0.022, 0.42, 10]} />
        <meshBasicMaterial color={accentColor} transparent opacity={isSelected ? 0.92 : 0.65} />
      </mesh>
      <mesh position={[0, 0.52, 0]}>
        <sphereGeometry args={[isSelected ? 0.085 : 0.065, 16, 16]} />
        <meshBasicMaterial color={accentColor} />
      </mesh>
    </group>
  );
}

function DispatchTruck({ curve, onProgressRef }) {
  const truckRef = useRef(null);
  const wheelRefs = useRef([]);
  const progressRef = useRef(0.18);
  const pointVec = useMemo(() => new THREE.Vector3(), []);
  const lookVec = useMemo(() => new THREE.Vector3(), []);

  useFrame((_, rawDelta) => {
    if (!truckRef.current) return;
    const delta = Math.min(rawDelta, 0.05);
    progressRef.current = (progressRef.current + delta * 0.085) % 1;

    const u = progressRef.current;
    curve.getPointAt(u, pointVec);
    curve.getPointAt((u + 0.015) % 1, lookVec);

    truckRef.current.position.set(pointVec.x, pointVec.y + 0.07, pointVec.z);
    truckRef.current.lookAt(lookVec.x, lookVec.y + 0.07, lookVec.z);

    for (const wheel of wheelRefs.current) {
      if (wheel) {
        wheel.rotation.x += delta * 6.5;
      }
    }

    if (onProgressRef?.current) {
      onProgressRef.current.style.transform = `scaleX(${Math.max(0.06, u).toFixed(3)})`;
    }
  });

  const wheelPositions = [
    [-0.14, 0.04, 0.22],
    [0.14, 0.04, 0.22],
    [-0.14, 0.04, -0.06],
    [0.14, 0.04, -0.06],
    [-0.14, 0.04, -0.28],
    [0.14, 0.04, -0.28],
  ];

  return (
    <group ref={truckRef}>
      {/* Chassis */}
      <mesh position={[0, 0.075, -0.02]}>
        <boxGeometry args={[0.24, 0.04, 0.68]} />
        <meshStandardMaterial color={COLORS.chassis} metalness={0.4} roughness={0.6} />
      </mesh>

      {/* Trailer */}
      <mesh position={[0, 0.185, -0.15]}>
        <boxGeometry args={[0.27, 0.2, 0.46]} />
        <meshStandardMaterial color={COLORS.trailer} metalness={0.25} roughness={0.45} />
      </mesh>

      {/* Emerald CargoNex Accent Stripe on Trailer */}
      <mesh position={[0, 0.19, -0.15]}>
        <boxGeometry args={[0.278, 0.032, 0.42]} />
        <meshBasicMaterial color={COLORS.emeraldBright} />
      </mesh>

      {/* Aerodynamic Cab */}
      <mesh position={[0, 0.17, 0.2]}>
        <boxGeometry args={[0.25, 0.17, 0.2]} />
        <meshStandardMaterial color={COLORS.cab} metalness={0.2} roughness={0.35} />
      </mesh>

      {/* Cab Windshield */}
      <mesh position={[0, 0.19, 0.295]}>
        <boxGeometry args={[0.21, 0.08, 0.02]} />
        <meshBasicMaterial color={COLORS.glass} />
      </mesh>

      {/* Headlights */}
      <mesh position={[-0.08, 0.1, 0.305]}>
        <boxGeometry args={[0.04, 0.025, 0.015]} />
        <meshBasicMaterial color={COLORS.emeraldBright} />
      </mesh>
      <mesh position={[0.08, 0.1, 0.305]}>
        <boxGeometry args={[0.04, 0.025, 0.015]} />
        <meshBasicMaterial color={COLORS.emeraldBright} />
      </mesh>

      {/* Headlight ground glow */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0.48]}>
        <circleGeometry args={[0.24, 16]} />
        <meshBasicMaterial color={COLORS.emerald} transparent opacity={0.16} />
      </mesh>

      {/* Wheels */}
      {wheelPositions.map((pos, index) => (
        <mesh
          key={index}
          ref={(el) => {
            wheelRefs.current[index] = el;
          }}
          position={pos}
          rotation={[0, 0, Math.PI / 2]}
        >
          <cylinderGeometry args={[0.045, 0.045, 0.038, 12]} />
          <meshStandardMaterial color={COLORS.wheel} roughness={0.8} />
        </mesh>
      ))}
    </group>
  );
}

function NetworkSignals({ curves }) {
  const signalRefs = useRef([]);
  const vec = useMemo(() => new THREE.Vector3(), []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    curves.forEach((curve, idx) => {
      const mesh = signalRefs.current[idx];
      if (!mesh) return;
      const u = (t * (0.2 + idx * 0.05) + idx * 0.35) % 1;
      curve.getPointAt(u, vec);
      mesh.position.copy(vec);
    });
  });

  return (
    <>
      {curves.map((_, idx) => (
        <mesh
          key={idx}
          ref={(el) => {
            signalRefs.current[idx] = el;
          }}
        >
          <sphereGeometry args={[0.05, 10, 10]} />
          <meshBasicMaterial color={idx === 0 ? COLORS.copper : COLORS.emeraldBright} />
        </mesh>
      ))}
    </>
  );
}

function LogisticsWorld({ activeHubId, onSelectHub, mode, progressBarRef }) {
  const { camera, pointer } = useThree();
  const targetCameraPos = useMemo(() => new THREE.Vector3(), []);
  const targetLookAt = useMemo(() => new THREE.Vector3(), []);
  const currentLookAt = useMemo(() => new THREE.Vector3(0, 0.1, 0), []);

  const { primaryCurve, secondaryCurves, primaryGeo, secondaryGeos, baseTrackGeo } =
    useMemo(() => {
      const primaryPoints = [
        new THREE.Vector3(...LOGISTICS_HUBS[0].position),
        new THREE.Vector3(-2.3, 0.02, 0.15),
        new THREE.Vector3(...LOGISTICS_HUBS[1].position),
        new THREE.Vector3(0.3, 0.02, 0.35),
        new THREE.Vector3(...LOGISTICS_HUBS[2].position),
        new THREE.Vector3(2.6, 0.02, 0.1),
        new THREE.Vector3(...LOGISTICS_HUBS[3].position),
      ];
      const pCurve = new THREE.CatmullRomCurve3(primaryPoints, false, "catmullrom", 0.45);
      const pGeo = new THREE.TubeGeometry(pCurve, 84, 0.036, 8, false);
      const bGeo = new THREE.TubeGeometry(pCurve, 84, 0.068, 8, false);

      const sCurves = [
        new THREE.CatmullRomCurve3([
          new THREE.Vector3(...LOGISTICS_HUBS[0].position),
          new THREE.Vector3(-0.7, 0.01, 2.05),
          new THREE.Vector3(...LOGISTICS_HUBS[2].position),
        ]),
        new THREE.CatmullRomCurve3([
          new THREE.Vector3(...LOGISTICS_HUBS[1].position),
          new THREE.Vector3(1.2, 0.01, -1.85),
          new THREE.Vector3(...LOGISTICS_HUBS[3].position),
        ]),
      ];
      const sGeos = sCurves.map((c) => new THREE.TubeGeometry(c, 48, 0.02, 6, false));

      return {
        primaryCurve: pCurve,
        secondaryCurves: sCurves,
        primaryGeo: pGeo,
        secondaryGeos: sGeos,
        baseTrackGeo: bGeo,
      };
    }, []);

  useEffect(() => {
    return () => {
      primaryGeo.dispose();
      baseTrackGeo.dispose();
      secondaryGeos.forEach((geo) => geo.dispose());
      document.body.style.cursor = "auto";
    };
  }, [primaryGeo, baseTrackGeo, secondaryGeos]);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const activeHub =
      LOGISTICS_HUBS.find((hub) => hub.id === activeHubId) || LOGISTICS_HUBS[1];

    if (mode === "network") {
      targetCameraPos.set(pointer.x * 0.45, 5.4 + pointer.y * 0.25, 4.9);
      targetLookAt.set(0, 0, 0);
    } else if (mode === "corridor") {
      targetCameraPos.set(
        activeHub.position[0] * 0.55 + pointer.x * 0.35,
        2.75 + pointer.y * 0.2,
        activeHub.position[2] + 3.6,
      );
      targetLookAt.set(activeHub.position[0] * 0.6, 0.15, activeHub.position[2] * 0.5);
    } else {
      targetCameraPos.set(pointer.x * 0.55, 3.65 + pointer.y * 0.25, 5.15);
      targetLookAt.set(0, 0.1, 0);
    }

    const alpha = 1 - Math.exp(-3.4 * delta);
    camera.position.lerp(targetCameraPos, alpha);
    currentLookAt.lerp(targetLookAt, alpha);
    camera.lookAt(currentLookAt);
  });

  return (
    <>
      <color attach="background" args={[COLORS.bg]} />
      <fogExp2 attach="fog" args={[COLORS.bg, 0.068]} />

      <ambientLight intensity={0.85} />
      <hemisphereLight args={[COLORS.emeraldBright, COLORS.bg, 0.55]} />
      <directionalLight position={[4.5, 6.5, 4]} intensity={1.35} color="#ffffff" />
      <directionalLight position={[-5, 3.5, -3]} intensity={0.55} color={COLORS.emerald} />

      <InstancedGrid />

      {/* Subtle topological reference rings */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.055, 0]}>
        <ringGeometry args={[2.5, 2.53, 64]} />
        <meshBasicMaterial color={COLORS.ringMuted} transparent opacity={0.35} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.055, 0]}>
        <ringGeometry args={[4.1, 4.13, 72]} />
        <meshBasicMaterial color={COLORS.ringMuted} transparent opacity={0.22} />
      </mesh>

      {/* Route corridors */}
      <mesh geometry={baseTrackGeo}>
        <meshBasicMaterial color={COLORS.roadTrack} transparent opacity={0.55} />
      </mesh>
      <mesh geometry={primaryGeo}>
        <meshBasicMaterial
          color={mode === "corridor" ? COLORS.emeraldBright : COLORS.emerald}
          transparent
          opacity={0.95}
        />
      </mesh>

      {secondaryGeos.map((geo, idx) => (
        <mesh geometry={geo} key={idx}>
          <meshBasicMaterial color={COLORS.ringMuted} transparent opacity={0.55} />
        </mesh>
      ))}

      <NetworkSignals curves={secondaryCurves} />

      {LOGISTICS_HUBS.map((hub) => (
        <HubMarker
          key={hub.id}
          hub={hub}
          isSelected={hub.id === activeHubId}
          onSelect={onSelectHub}
        />
      ))}

      <DispatchTruck curve={primaryCurve} onProgressRef={progressBarRef} />
    </>
  );
}

export default function HeroLogisticsCanvas({
  activeHubId,
  onSelectHub,
  mode,
  isRunning,
  progressBarRef,
  onContextLost,
}) {
  return (
    <Canvas
      className="hero-stage__canvas"
      dpr={[1, 1.75]}
      frameloop={isRunning ? "always" : "never"}
      camera={{ position: [0, 3.65, 5.15], fov: 40, near: 0.1, far: 45 }}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      onCreated={({ gl }) => {
        gl.domElement.addEventListener(
          "webglcontextlost",
          (event) => {
            event.preventDefault();
            onContextLost?.();
          },
          false,
        );
      }}
    >
      <LogisticsWorld
        activeHubId={activeHubId}
        onSelectHub={onSelectHub}
        mode={mode}
        progressBarRef={progressBarRef}
      />
    </Canvas>
  );
}
