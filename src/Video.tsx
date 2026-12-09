import React from "react";
import {
  AbsoluteFill,
  Easing,
  Interactive,
  Sequence,
  Series,
  interpolate,
  interpolateColors,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import {useThree} from "@react-three/fiber";
import {loadFont} from "@remotion/google-fonts/Fredoka";
import {Char, Creature, Crate, Ground, House, Jail, Sack, Sign, V3} from "./Roblox";
import {DURS} from "./timeline";

const {fontFamily} = loadFont();
const cl = {extrapolateLeft: "clamp", extrapolateRight: "clamp"} as const;
const pop = Easing.bezier(0.34, 1.56, 0.64, 1);
const PI = Math.PI;

/* ------------------------------ câmera / palco ------------------------------ */

const lerp3 = (a: V3, b: V3, t: number): V3 => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];

const Rig: React.FC<{
  from: V3;
  to: V3;
  lookFrom: V3;
  lookTo: V3;
  dur: number;
  shake?: number;
  shakeFrom?: number;
}> = ({from, to, lookFrom, lookTo, dur, shake = 0, shakeFrom = 0}) => {
  const frame = useCurrentFrame();
  const {camera} = useThree();
  const t = interpolate(frame, [0, dur], [0, 1], {...cl, easing: Easing.inOut(Easing.quad)});
  const p = lerp3(from, to, t);
  const l = lerp3(lookFrom, lookTo, t);
  const k = frame >= shakeFrom ? shake : 0;
  camera.position.set(p[0] + Math.sin(frame * 2.3) * k, p[1] + Math.cos(frame * 1.9) * k, p[2]);
  camera.lookAt(l[0], l[1], l[2]);
  return null;
};

const Stage: React.FC<{
  bg: string;
  from: V3;
  to: V3;
  lookFrom: V3;
  lookTo: V3;
  dur: number;
  ambient?: number;
  sun?: number;
  sunColor?: string;
  shake?: number;
  shakeFrom?: number;
  children: React.ReactNode;
}> = ({bg, from, to, lookFrom, lookTo, dur, ambient = 1.1, sun = 2.5, sunColor = "#ffffff", shake, shakeFrom, children}) => {
  const {width, height} = useVideoConfig();
  return (
    <ThreeCanvas width={width} height={height} camera={{fov: 50, position: from, near: 0.5, far: 400}}>
      <color attach="background" args={[bg]} />
      <fog attach="fog" args={[bg, 70, 170]} />
      <ambientLight intensity={ambient} />
      <directionalLight position={[30, 50, 40]} intensity={sun} color={sunColor} />
      <Rig from={from} to={to} lookFrom={lookFrom} lookTo={lookTo} dur={dur} shake={shake} shakeFrom={shakeFrom} />
      {children}
    </ThreeCanvas>
  );
};

/* ------------------------------ overlays 2D ------------------------------ */

const Caption: React.FC<{text: string}> = ({text}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{justifyContent: "flex-end", alignItems: "center", paddingBottom: 300, paddingLeft: 80, paddingRight: 80}}>
      <Interactive.Div
        name="Legenda"
        style={{
          fontFamily,
          fontSize: 60,
          fontWeight: 700,
          color: "#ffffff",
          textAlign: "center",
          lineHeight: 1.2,
          WebkitTextStroke: "12px #000000",
          paintOrder: "stroke fill",
          opacity: interpolate(frame, [0, 8], [0, 1], cl),
          translate: interpolate(frame, [0, 10], ["0px 30px", "0px 0px"], {...cl, easing: Easing.out(Easing.quad)}),
        }}
      >
        {text}
      </Interactive.Div>
    </AbsoluteFill>
  );
};

const Pop: React.FC<{
  text: string;
  color?: string;
  size?: number;
  top?: number;
  from?: number;
  shake?: number;
  rotate?: number;
}> = ({text, color = "#ff3b30", size = 200, top = 300, from = 0, shake = 0, rotate = 0}) => {
  const frame = useCurrentFrame();
  const f = frame - from;
  if (f < 0) return null;
  return (
    <AbsoluteFill style={{alignItems: "center", paddingTop: top}}>
      <Interactive.Div
        name={`Texto ${text}`}
        style={{
          fontFamily,
          fontSize: size,
          fontWeight: 700,
          color,
          textAlign: "center",
          lineHeight: 1,
          WebkitTextStroke: "16px #000000",
          paintOrder: "stroke fill",
          scale: interpolate(f, [0, 12], [0, 1], {...cl, easing: pop}),
          rotate: `${rotate + Math.sin(f * 0.6) * shake}deg`,
          translate: `${Math.sin(f * 2.1) * shake * 2}px ${Math.cos(f * 1.7) * shake * 2}px`,
        }}
      >
        {text}
      </Interactive.Div>
    </AbsoluteFill>
  );
};

const Scene: React.FC<{dur: number; last?: boolean; children: React.ReactNode}> = ({dur, last, children}) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [0, 8, dur - 12, dur], [1, 0, 0, last ? 1 : 0], cl);
  return (
    <AbsoluteFill style={{backgroundColor: "#000"}}>
      {children}
      <AbsoluteFill style={{backgroundColor: "#000", opacity: o}} />
    </AbsoluteFill>
  );
};

const Cap: React.FC<{from: number; dur: number; text: string}> = ({from, dur, text}) => (
  <Sequence from={from} durationInFrames={dur} layout="none">
    <Caption text={text} />
  </Sequence>
);

const shirts = ["#e74c3c", "#27ae60", "#8e44ad", "#f39c12", "#16a085"];
const pantsC = ["#2c3e50", "#7f8c8d", "#34495e", "#6d4c41", "#1f2d3d"];

/* ------------------------------ CENAS ------------------------------ */

// 1. A cidade
const SceneCity: React.FC = () => {
  const frame = useCurrentFrame();
  const walls = ["#f2d7a3", "#a7d3f2", "#f2a7b8", "#b8e6a7", "#f5e07a", "#d9c2f0"];
  const roofs = ["#c0392b", "#2c3e8f", "#7d3c98", "#d35400", "#16805a", "#b03a6b"];
  const zs = [8, -8, -24, -40, -56, -72];
  return (
    <Scene dur={DURS.city}>
      <Stage bg="#8fd3ff" from={[0, 12, 36]} to={[0, 9, 4]} lookFrom={[0, 5, -30]} lookTo={[0, 4, -40]} dur={DURS.city}>
        <Ground road />
        {zs.map((z, i) => (
          <React.Fragment key={i}>
            <House pos={[-12, 0, z]} rotY={PI / 2} wall={walls[i % 6]} roof={roofs[i % 6]} />
            <House pos={[12, 0, z]} rotY={-PI / 2} wall={walls[(i + 2) % 6]} roof={roofs[(i + 3) % 6]} />
          </React.Fragment>
        ))}
        <Sign pos={[0, 0, -34]} lines={["PROIBIDO", "FALAR SHEREX"]} bg="#b3201a" fg="#ffffff" w={9} h={4.5} />
        {[0, 1, 2, 3, 4].map((i) => {
          const z = 30 - ((frame * 0.18 + i * 22) % 110);
          return (
            <Char key={i} pos={[i % 2 ? 2.5 : -2.5, 0, z]} rotY={PI} walk={1} shirt={shirts[i]} pants={pantsC[i]} />
          );
        })}
      </Stage>
      <Cap from={0} dur={DURS.city} text="Nessa cidade, ninguém pode falar “sherex”… senão uma criatura rouba 28 kg de coisas da sua casa!" />
    </Scene>
  );
};

// 2. Ninguém fala
const SceneSilence: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <Scene dur={DURS.silence}>
      <Stage bg="#8fd3ff" from={[0, 6, 30]} to={[0, 5, 24]} lookFrom={[0, 4, 0]} lookTo={[0, 4, 0]} dur={DURS.silence}>
        <Ground />
        {[-10, 0, 10].map((x, i) => (
          <House key={i} pos={[x * 1.6, 0, -16]} wall={["#f2d7a3", "#a7d3f2", "#f2a7b8"][i]} roof={["#c0392b", "#2c3e8f", "#7d3c98"][i]} />
        ))}
        {[-4, 0, 4].map((x, i) => (
          <Char
            key={i}
            pos={[x, 0, 0]}
            rotY={Math.sin(frame * 0.07 + i * 2) * 0.7}
            mood="quiet"
            shirt={shirts[i]}
            pants={pantsC[i]}
          />
        ))}
      </Stage>
      <Pop text="SHHH..." color="#ffffff" size={190} top={260} from={10} shake={2} />
      <Cap from={0} dur={DURS.silence} text="Ninguém falava isso. Nem por brincadeira." />
    </Scene>
  );
};

// 3. O menino questiona
const SceneBoy: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <Scene dur={DURS.boy}>
      <Stage bg="#8fd3ff" from={[0, 5, 22]} to={[0, 5, 16]} lookFrom={[0, 5, 0]} lookTo={[0, 5, 0]} dur={DURS.boy}>
        <Ground />
        <House pos={[-16, 0, -14]} wall="#f2d7a3" roof="#c0392b" />
        <House pos={[16, 0, -14]} wall="#a7d3f2" roof="#2c3e8f" />
        <Sign pos={[0, 0, -6]} lines={["AVISO DO GOVERNO", "NÃO FALE", "“SHEREX”"]} w={8} h={5} />
        <Char pos={[0, 0, 3]} rotY={Math.sin(frame * 0.05) * 0.25} mood="quiet" armsUp={0.2} />
      </Stage>
      <Pop text="?" color="#ffd400" size={360} top={260} from={25} rotate={-10} shake={4} />
      <Cap from={0} dur={DURS.boy} text="Mas um menino questionava o que o governo tinha dito sobre o “sherex”." />
    </Scene>
  );
};

// 4. Ele grita
const SceneShout: React.FC = () => {
  const frame = useCurrentFrame();
  const bg = interpolateColors(frame, [15, 30], ["#8fd3ff", "#ff6a5a"]);
  const on = frame >= 20;
  return (
    <Scene dur={DURS.shout}>
      <Stage bg={bg} from={[0, 5, 11]} to={[0, 5, 9.5]} lookFrom={[0, 4.8, 0]} lookTo={[0, 4.8, 0]} dur={DURS.shout} shake={0.25} shakeFrom={20}>
        <Ground />
        <Char
          pos={[0, 0, 0]}
          mood={on ? "shout" : "scared"}
          armsUp={interpolate(frame, [20, 28], [0, 2.6], cl)}
          bounce={on ? Math.abs(Math.sin((frame - 20) * 0.35)) * 0.8 : 0}
        />
      </Stage>
      <Pop text="SHEREX!" color="#ff3b30" size={210} top={260} from={20} shake={3} />
      <Cap from={0} dur={DURS.shout} text="Então ele falou bem alto…" />
    </Scene>
  );
};

// 5. A campainha
const SceneBell: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <Scene dur={DURS.bell}>
      <Stage
        bg="#0b0f2a"
        ambient={0.45}
        sun={0.6}
        sunColor="#7f9cff"
        from={[26, 6, 6]}
        to={[22, 5.5, 6]}
        lookFrom={[0, 4, 6.5]}
        lookTo={[0, 4, 7]}
        dur={DURS.bell}
      >
        <Ground color="#1f4a22" studColor="#2a5f2d" />
        <House lit wall="#d8c08e" roof="#7a2a22" />
        <Creature pos={[0, 0, 9]} rotY={PI} />
      </Stage>
      <Pop text="DING DONG!" color="#ffd400" size={170} top={260} from={15} shake={3} />
      <Cap from={0} dur={DURS.bell} text="A campainha tocou…" />
    </Scene>
  );
};

// 6. A criatura doa
const SceneGift: React.FC = () => {
  const frame = useCurrentFrame();
  const kg = Math.round(interpolate(frame, [110, 160], [0, 28], cl));
  const open = interpolate(frame, [10, 40], [0, 1], {...cl, easing: Easing.out(Easing.quad)});
  const happy = frame > 130;
  const base: [number, number][] = [];
  // pirâmide ao longo de z (câmera lateral); cada posição vira 2 caixas (x = ±0.8)
  const pyr: [number, number][] = [
    [0.7, 7.5], [0.7, 9], [0.7, 10.5], [0.7, 12],
    [2.1, 8.25], [2.1, 9.75], [2.1, 11.25],
    [3.5, 9], [3.5, 10.5],
  ];
  pyr.forEach((p) => base.push(p));
  return (
    <Scene dur={DURS.gift}>
      <Stage bg="#8fd3ff" from={[26, 7, 10]} to={[22, 6, 10]} lookFrom={[0, 4, 9.5]} lookTo={[0, 4, 9.5]} dur={DURS.gift}>
        <Ground />
        <House doorOpen={open} wall="#f2d7a3" roof="#c0392b" />
        <Char
          pos={[0, 0, 5.4]}
          mood={happy ? "happy" : "scared"}
          armsUp={happy ? 2.8 : 0.5}
          bounce={happy ? Math.abs(Math.sin((frame - 130) * 0.3)) * 0.7 : 0}
        />
        <Creature pos={[0, 0, 15]} rotY={PI} armsUp={1.4} />
        {base.map(([y, z], i) =>
          [-0.8, 0.8].map((x, j) => (
            <Crate
              key={`${i}-${j}`}
              pos={[x, y, z]}
              delay={60 + i * 6 + j * 3}
              color={(i + j) % 2 ? "#c8873a" : "#b8a24a"}
            />
          ))
        )}
        <Sack pos={[0, 5.2, 9.75]} delay={125} />
      </Stage>
      {frame >= 110 && <Pop text={`${kg} KG`} color="#7CFC5A" size={190} top={240} from={110} />}
      <Cap from={0} dur={100} text="Morrendo de medo, ele abriu a porta…" />
      <Cap from={100} dur={DURS.gift - 100} text="…e a criatura DOOU 28 kg de coisas que a família precisava!" />
    </Scene>
  );
};

// 7. O menino fica bravo
const SceneAngry: React.FC = () => {
  const frame = useCurrentFrame();
  const bg = interpolateColors(frame, [0, 30], ["#8fd3ff", "#b8453a"]);
  return (
    <Scene dur={DURS.angry}>
      <Stage bg={bg} from={[0, 5, 18]} to={[0, 5, 13]} lookFrom={[0, 5.5, 0]} lookTo={[0, 5.5, 0]} dur={DURS.angry} shake={0.08} shakeFrom={30}>
        <Ground />
        <Sign
          pos={[0, 0, -2]}
          lines={["AVISO DO GOVERNO", "NÃO FALE", "“SHEREX”"]}
          w={8}
          h={5}
          cross={interpolate(frame, [20, 40], [0, 1], cl)}
        />
        <Char pos={[0, 0, 4]} mood="angry" armsUp={0.5 + Math.abs(Math.sin(frame * 0.4)) * 0.8} />
      </Stage>
      <Pop text="O GOVERNO MENTIU!" color="#ffffff" size={120} top={240} from={20} shake={1.5} />
      <Cap from={0} dur={75} text="O menino ficou bravo: o governo mentiu!" />
      <Cap from={75} dur={DURS.angry - 75} text="E a cidade era cheia de pobreza." />
    </Scene>
  );
};

// 8. Preso
const SceneJail: React.FC = () => {
  const frame = useCurrentFrame();
  const boyX = interpolate(frame, [0, 70], [-9, -3], cl);
  const running = frame < 70;
  const p1x = interpolate(frame, [80, 130], [14, 0.5], {...cl, easing: Easing.out(Easing.quad)});
  const p2z = interpolate(frame, [90, 135], [14, 5], {...cl, easing: Easing.out(Easing.quad)});
  const jail = interpolate(frame, [140, 175], [0, 1], cl);
  const turn = interpolate(frame, [95, 115], [-PI / 2, PI / 2], cl);
  const mood = frame < 80 ? "shout" : frame < 140 ? "scared" : "angry";
  return (
    <Scene dur={DURS.jail} last>
      <Stage bg="#8fd3ff" from={[0, 14, 40]} to={[0, 10, 32]} lookFrom={[0, 3, 0]} lookTo={[0, 3, 0]} dur={DURS.jail}>
        <Ground road={false} />
        <House pos={[-6, 0, -16]} wall="#f2d7a3" roof="#c0392b" />
        <House pos={[10, 0, -16]} wall="#a7d3f2" roof="#2c3e8f" />
        <Char
          pos={[boyX, 0, 0]}
          rotY={PI / 2}
          walk={running ? 1.3 : 0}
          mood={mood}
          armsUp={running ? 2.4 : frame < 140 ? 1.2 : 0}
        />
        {[3.5, 6.5, 9].map((x, i) => (
          <Char key={i} pos={[x, 0, i % 2 ? -2 : 1]} rotY={turn} shirt={shirts[i]} pants={pantsC[i]} mood="quiet" />
        ))}
        {frame >= 80 && <Char pos={[p1x, 0, 1]} rotY={-PI / 2} walk={frame < 130 ? 1.2 : 0} hat="police" shirt="#1b2a4a" pants="#0e1420" mood="angry" />}
        {frame >= 90 && <Char pos={[-3, 0, p2z]} rotY={PI} walk={frame < 135 ? 1.2 : 0} hat="police" shirt="#1b2a4a" pants="#0e1420" mood="angry" />}
        <Jail pos={[-3, 0, 0]} progress={jail} />
      </Stage>
      {frame >= 150 && <Pop text="PRESO!" color="#ff3b30" size={230} top={260} from={150} shake={2} rotate={-6} />}
      <Cap from={0} dur={110} text="Ele tentou avisar todo mundo…" />
      <Cap from={110} dur={DURS.jail - 110} text="…e foi preso por motivos nada a ver, só pra não falar da mentira." />
    </Scene>
  );
};

/* ------------------------------ montagem ------------------------------ */

export const SherexVideo: React.FC = () => {
  return (
    <AbsoluteFill style={{backgroundColor: "#000"}}>
      <Series>
        <Series.Sequence durationInFrames={DURS.city}><SceneCity /></Series.Sequence>
        <Series.Sequence durationInFrames={DURS.silence}><SceneSilence /></Series.Sequence>
        <Series.Sequence durationInFrames={DURS.boy}><SceneBoy /></Series.Sequence>
        <Series.Sequence durationInFrames={DURS.shout}><SceneShout /></Series.Sequence>
        <Series.Sequence durationInFrames={DURS.bell}><SceneBell /></Series.Sequence>
        <Series.Sequence durationInFrames={DURS.gift}><SceneGift /></Series.Sequence>
        <Series.Sequence durationInFrames={DURS.angry}><SceneAngry /></Series.Sequence>
        <Series.Sequence durationInFrames={DURS.jail}><SceneJail /></Series.Sequence>
      </Series>
    </AbsoluteFill>
  );
};
