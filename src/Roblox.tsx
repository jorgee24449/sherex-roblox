import React, {useMemo} from "react";
import {Easing, interpolate, useCurrentFrame} from "remotion";
import * as THREE from "three";

export type V3 = [number, number, number];
export type Mood = "happy" | "scared" | "angry" | "shout" | "quiet";

const cl = {extrapolateLeft: "clamp", extrapolateRight: "clamp"} as const;

export const Box: React.FC<{
  size: V3;
  pos?: V3;
  rot?: V3;
  color: string;
  glow?: boolean;
}> = ({size, pos = [0, 0, 0], rot = [0, 0, 0], color, glow}) => (
  <mesh position={pos} rotation={rot}>
    <boxGeometry args={size} />
    <meshStandardMaterial
      color={color}
      roughness={0.65}
      emissive={glow ? color : "#000000"}
      emissiveIntensity={glow ? 1.2 : 0}
    />
  </mesh>
);

/* ---------------------------------------------------------------- */
/* Personagem estilo Roblox (cabeça 1.2, tronco 2x2x1, braços/pernas 1x2x1) */
/* ---------------------------------------------------------------- */

const Face: React.FC<{mood: Mood}> = ({mood}) => {
  const z = 0.61;
  const eyeY = 4.72;
  const dark = "#1a1a1a";
  const eye: V3 =
    mood === "scared"
      ? [0.2, 0.34, 0.02]
      : mood === "shout"
        ? [0.2, 0.12, 0.02]
        : [0.15, 0.24, 0.02];
  return (
    <group>
      <Box size={eye} pos={[-0.28, eyeY, z]} color={dark} />
      <Box size={eye} pos={[0.28, eyeY, z]} color={dark} />
      {(mood === "angry" || mood === "shout") && (
        <>
          <Box size={[0.4, 0.08, 0.02]} pos={[-0.28, eyeY + 0.22, z]} rot={[0, 0, -0.45]} color={dark} />
          <Box size={[0.4, 0.08, 0.02]} pos={[0.28, eyeY + 0.22, z]} rot={[0, 0, 0.45]} color={dark} />
        </>
      )}
      {mood === "happy" && (
        <>
          <Box size={[0.5, 0.07, 0.02]} pos={[0, 4.3, z]} color={dark} />
          <Box size={[0.07, 0.1, 0.02]} pos={[-0.29, 4.35, z]} color={dark} />
          <Box size={[0.07, 0.1, 0.02]} pos={[0.29, 4.35, z]} color={dark} />
        </>
      )}
      {mood === "scared" && <Box size={[0.3, 0.42, 0.02]} pos={[0, 4.2, z]} color={dark} />}
      {mood === "shout" && <Box size={[0.5, 0.5, 0.02]} pos={[0, 4.2, z]} color="#3a0d0d" />}
      {mood === "angry" && <Box size={[0.5, 0.07, 0.02]} pos={[0, 4.2, z]} color={dark} />}
      {mood === "quiet" && <Box size={[0.3, 0.06, 0.02]} pos={[0, 4.25, z]} color={dark} />}
    </group>
  );
};

export const Char: React.FC<{
  pos?: V3;
  rotY?: number;
  scale?: number;
  skin?: string;
  shirt?: string;
  pants?: string;
  walk?: number;
  mood?: Mood;
  armsUp?: number;
  bounce?: number;
  hat?: "police";
}> = ({
  pos = [0, 0, 0],
  rotY = 0,
  scale = 1,
  skin = "#f5cd30",
  shirt = "#1b6ef3",
  pants = "#2b9a3a",
  walk = 0,
  mood = "happy",
  armsUp = 0,
  bounce = 0,
  hat,
}) => {
  const frame = useCurrentFrame();
  const sw = Math.sin(frame * 0.28) * 0.75 * walk;
  return (
    <group position={[pos[0], pos[1] + bounce, pos[2]]} rotation={[0, rotY, 0]} scale={scale}>
      {/* pernas */}
      <group position={[-0.5, 2, 0]} rotation={[sw, 0, 0]}>
        <Box size={[0.98, 2, 1]} pos={[0, -1, 0]} color={pants} />
      </group>
      <group position={[0.5, 2, 0]} rotation={[-sw, 0, 0]}>
        <Box size={[0.98, 2, 1]} pos={[0, -1, 0]} color={pants} />
      </group>
      {/* tronco */}
      <Box size={[2, 2, 1]} pos={[0, 3, 0]} color={shirt} />
      {/* braços */}
      <group position={[-1.5, 4, 0]} rotation={[-sw - armsUp, 0, 0]}>
        <Box size={[1, 2, 1]} pos={[0, -1, 0]} color={skin} />
      </group>
      <group position={[1.5, 4, 0]} rotation={[sw - armsUp, 0, 0]}>
        <Box size={[1, 2, 1]} pos={[0, -1, 0]} color={skin} />
      </group>
      {/* cabeça */}
      <Box size={[1.2, 1.2, 1.2]} pos={[0, 4.6, 0]} color={skin} />
      <Face mood={mood} />
      {hat === "police" && (
        <>
          <Box size={[1.4, 0.4, 1.4]} pos={[0, 5.4, 0]} color="#10151f" />
          <Box size={[1.4, 0.1, 0.6]} pos={[0, 5.2, 0.85]} color="#05070b" />
          <Box size={[0.3, 0.3, 0.02]} pos={[0.5, 3.6, 0.51]} color="#ffd400" />
        </>
      )}
    </group>
  );
};

/* ---------------------------------------------------------------- */
/* A criatura                                                        */
/* ---------------------------------------------------------------- */

export const Creature: React.FC<{
  pos?: V3;
  rotY?: number;
  scale?: number;
  armsUp?: number;
}> = ({pos = [0, 0, 0], rotY = 0, scale = 1, armsUp = 0}) => {
  const frame = useCurrentFrame();
  const bob = Math.sin(frame * 0.15) * 0.15;
  const body = "#3b1d6b";
  return (
    <group position={[pos[0], pos[1] + bob, pos[2]]} rotation={[0, rotY, 0]} scale={scale}>
      <Box size={[1.1, 2.2, 1.1]} pos={[-0.9, 1.1, 0]} color="#2a1450" />
      <Box size={[1.1, 2.2, 1.1]} pos={[0.9, 1.1, 0]} color="#2a1450" />
      <Box size={[3, 3.2, 1.8]} pos={[0, 3.8, 0]} color={body} />
      <Box size={[1.6, 2, 0.05]} pos={[0, 3.6, 0.93]} color="#6b3fc4" />
      <Box size={[2.2, 1.9, 1.9]} pos={[0, 6.3, 0]} color="#4a2488" />
      <Box size={[0.5, 0.35, 0.05]} pos={[-0.55, 6.5, 0.97]} color="#ff2a2a" glow />
      <Box size={[0.5, 0.35, 0.05]} pos={[0.55, 6.5, 0.97]} color="#ff2a2a" glow />
      <Box size={[1.3, 0.35, 0.05]} pos={[0, 5.85, 0.97]} color="#0a0510" />
      <Box size={[0.2, 0.25, 0.06]} pos={[-0.4, 5.95, 0.98]} color="#ffffff" />
      <Box size={[0.2, 0.25, 0.06]} pos={[0.4, 5.95, 0.98]} color="#ffffff" />
      {/* chifres */}
      <mesh position={[-0.8, 7.6, 0]}>
        <coneGeometry args={[0.35, 1.2, 4]} />
        <meshStandardMaterial color="#e8e0c8" />
      </mesh>
      <mesh position={[0.8, 7.6, 0]}>
        <coneGeometry args={[0.35, 1.2, 4]} />
        <meshStandardMaterial color="#e8e0c8" />
      </mesh>
      {/* braços */}
      <group position={[-2.1, 5.2, 0]} rotation={[-armsUp, 0, 0]}>
        <Box size={[0.9, 3, 0.9]} pos={[0, -1.5, 0]} color={body} />
      </group>
      <group position={[2.1, 5.2, 0]} rotation={[-armsUp, 0, 0]}>
        <Box size={[0.9, 3, 0.9]} pos={[0, -1.5, 0]} color={body} />
      </group>
      <pointLight position={[0, 6.5, 3]} color="#ff2a2a" intensity={40} distance={22} decay={1.5} />
    </group>
  );
};

/* ---------------------------------------------------------------- */
/* Casa                                                              */
/* ---------------------------------------------------------------- */

export const House: React.FC<{
  pos?: V3;
  rotY?: number;
  wall?: string;
  roof?: string;
  doorOpen?: number;
  lit?: boolean;
}> = ({pos = [0, 0, 0], rotY = 0, wall = "#f2d7a3", roof = "#c0392b", doorOpen = 0, lit = false}) => {
  const win = lit ? "#ffe27a" : "#9fd8ff";
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      <Box size={[8, 6, 8]} pos={[0, 3, 0]} color={wall} />
      <mesh position={[0, 7.6, 0]} rotation={[0, Math.PI / 4, 0]}>
        <coneGeometry args={[6.4, 3.6, 4]} />
        <meshStandardMaterial color={roof} roughness={0.7} />
      </mesh>
      {/* vão da porta (escuro) + porta que abre */}
      <Box size={[2.2, 3.4, 0.1]} pos={[0, 1.7, 4.03]} color="#120c06" />
      <group position={[-1.1, 0, 4.12]} rotation={[0, -doorOpen * 1.7, 0]}>
        <Box size={[2.2, 3.4, 0.16]} pos={[1.1, 1.7, 0]} color="#6b3f1d" />
        <Box size={[0.2, 0.2, 0.1]} pos={[1.8, 1.7, 0.12]} color="#ffd400" />
      </group>
      <Box size={[1.8, 1.8, 0.1]} pos={[-2.8, 3.6, 4.03]} color={win} glow={lit} />
      <Box size={[1.8, 1.8, 0.1]} pos={[2.8, 3.6, 4.03]} color={win} glow={lit} />
    </group>
  );
};

/* ---------------------------------------------------------------- */
/* Chão com studs (pinos) do Roblox                                  */
/* ---------------------------------------------------------------- */

export const Ground: React.FC<{
  color?: string;
  studColor?: string;
  road?: boolean;
}> = ({color = "#4aa83a", studColor = "#5cc047", road = false}) => {
  const studs = useMemo(() => {
    const out: [number, number][] = [];
    for (let gx = -8; gx <= 8; gx++) {
      for (let gz = -8; gz <= 8; gz++) {
        const x = gx * 12;
        if (road && Math.abs(x) < 7) continue;
        out.push([x, gz * 12]);
      }
    }
    return out;
  }, [road]);
  return (
    <group>
      <Box size={[240, 1, 240]} pos={[0, -0.5, 0]} color={color} />
      {studs.map(([x, z], i) => (
        <mesh key={i} position={[x, 0.125, z]}>
          <cylinderGeometry args={[0.9, 0.9, 0.25, 14]} />
          <meshStandardMaterial color={studColor} />
        </mesh>
      ))}
      {road && (
        <>
          <Box size={[12, 0.1, 240]} pos={[0, 0.03, 0]} color="#4a4f57" />
          {Array.from({length: 24}).map((_, i) => (
            <Box key={i} size={[0.5, 0.12, 4]} pos={[0, 0.06, -110 + i * 10]} color="#f2f2f2" />
          ))}
        </>
      )}
    </group>
  );
};

/* ---------------------------------------------------------------- */
/* Placa com texto (textura de canvas)                               */
/* ---------------------------------------------------------------- */

export const Sign: React.FC<{
  pos?: V3;
  rotY?: number;
  lines: string[];
  bg?: string;
  fg?: string;
  w?: number;
  h?: number;
  cross?: number;
}> = ({pos = [0, 0, 0], rotY = 0, lines, bg = "#0d2a6b", fg = "#ffd400", w = 8, h = 5, cross = 0}) => {
  const tex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 1024;
    c.height = Math.round((1024 * h) / w);
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.strokeStyle = fg;
    ctx.lineWidth = 18;
    ctx.strokeRect(14, 14, c.width - 28, c.height - 28);
    ctx.fillStyle = fg;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "bold 100px Arial, Helvetica, sans-serif";
    lines.forEach((l, i) => ctx.fillText(l, c.width / 2, (c.height * (i + 1)) / (lines.length + 1)));
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, [lines.join("|"), bg, fg, w, h]);

  const angle = Math.atan2(h, w);
  const len = Math.hypot(w, h) * 1.02;
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      <Box size={[0.5, h + 2, 0.5]} pos={[-w / 2 + 0.6, (h + 2) / 2 - 1, -0.1]} color="#5a3a1a" />
      <Box size={[0.5, h + 2, 0.5]} pos={[w / 2 - 0.6, (h + 2) / 2 - 1, -0.1]} color="#5a3a1a" />
      <group position={[0, h / 2 + 1.5, 0]}>
        <Box size={[w, h, 0.4]} color="#2a2a2a" />
        <mesh position={[0, 0, 0.21]}>
          <planeGeometry args={[w, h]} />
          <meshBasicMaterial map={tex} toneMapped={false} />
        </mesh>
        {cross > 0 && (
          <>
            <Box size={[len * cross, 0.55, 0.15]} pos={[0, 0, 0.35]} rot={[0, 0, angle]} color="#e11d1d" glow />
            <Box size={[len * cross, 0.55, 0.15]} pos={[0, 0, 0.36]} rot={[0, 0, -angle]} color="#e11d1d" glow />
          </>
        )}
      </group>
    </group>
  );
};

/* ---------------------------------------------------------------- */
/* Caixas de doação                                                  */
/* ---------------------------------------------------------------- */

export const Crate: React.FC<{
  pos: V3;
  size?: number;
  delay?: number;
  color?: string;
}> = ({pos, size = 1.4, delay = 0, color = "#c8873a"}) => {
  const frame = useCurrentFrame();
  if (frame < delay) return null;
  const s = interpolate(frame, [delay, delay + 10], [0, 1], {
    ...cl,
    easing: Easing.bezier(0.34, 1.56, 0.64, 1),
  });
  const drop = interpolate(frame, [delay, delay + 10], [3, 0], {...cl, easing: Easing.out(Easing.quad)});
  return (
    <group position={[pos[0], pos[1] + drop, pos[2]]} scale={Math.max(s, 0.001)}>
      <Box size={[size, size, size]} color={color} />
      <Box size={[size * 1.02, size * 0.18, size * 1.02]} pos={[0, size * 0.3, 0]} color="#8a5a22" />
      <Box size={[size * 1.02, size * 0.18, size * 1.02]} pos={[0, -size * 0.3, 0]} color="#8a5a22" />
    </group>
  );
};

export const Sack: React.FC<{pos: V3; delay?: number}> = ({pos, delay = 0}) => {
  const frame = useCurrentFrame();
  if (frame < delay) return null;
  const s = interpolate(frame, [delay, delay + 12], [0, 1], {
    ...cl,
    easing: Easing.bezier(0.34, 1.56, 0.64, 1),
  });
  return (
    <group position={pos} scale={Math.max(s, 0.001)}>
      <mesh scale={[1, 1.1, 1]}>
        <sphereGeometry args={[1.1, 14, 12]} />
        <meshStandardMaterial color="#e8d9b0" />
      </mesh>
      <Box size={[0.9, 0.3, 0.9]} pos={[0, 1.25, 0]} color="#a8553a" />
    </group>
  );
};

/* ---------------------------------------------------------------- */
/* Cela                                                              */
/* ---------------------------------------------------------------- */

export const Jail: React.FC<{pos?: V3; progress: number}> = ({pos = [0, 0, 0], progress}) => {
  if (progress <= 0) return null;
  const h = 6.5;
  const hh = h * progress;
  const bars: [number, number][] = [];
  for (let i = -2; i <= 2; i++) {
    const t = i * 1.5;
    bars.push([t, -3], [t, 3]);
    if (Math.abs(i) !== 2) bars.push([-3, t], [3, t]);
  }
  const bar = "#3b3f46";
  return (
    <group position={pos}>
      {bars.map(([x, z], i) => (
        <Box key={i} size={[0.3, hh, 0.3]} pos={[x, hh / 2, z]} color={bar} />
      ))}
      {[-3, 3].map((v) => (
        <React.Fragment key={v}>
          <Box size={[6.6, 0.3, 0.3]} pos={[0, hh, v]} color={bar} />
          <Box size={[0.3, 0.3, 6.6]} pos={[v, hh, 0]} color={bar} />
          <Box size={[6.6, 0.3, 0.3]} pos={[0, 0.15, v]} color={bar} />
          <Box size={[0.3, 0.3, 6.6]} pos={[v, 0.15, 0]} color={bar} />
        </React.Fragment>
      ))}
    </group>
  );
};
