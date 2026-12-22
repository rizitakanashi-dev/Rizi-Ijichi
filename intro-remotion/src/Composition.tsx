import {Composition, Easing, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig} from "remotion";

const clamp = {extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const};

const ProfileIntro: React.FC = () => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const enter = (from: number, to: number) => interpolate(frame, [from, to], [0, 1], {...clamp, easing: Easing.bezier(0.16, 1, 0.3, 1)});
  const portrait = enter(5, 32);
  const title = enter(15, 31);
  const role = enter(26, 41);
  const outro = interpolate(frame, [67, 83], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
  const mobile = width < 700;
  const scale = Math.min(width / 1440, height / 960);

  return (
    <div style={{position: "absolute", inset: 0, overflow: "hidden", background: "#14171a", color: "#fffaf1", fontFamily: "Arial, sans-serif"}}>
      <div style={{position: "absolute", inset: 0, opacity: 0.08, backgroundImage: "radial-gradient(#fffaf1 0.7px, transparent 0.7px)", backgroundSize: `${8 * scale}px ${8 * scale}px`}} />
      <div style={{position: "absolute", left: -width * 0.08, top: height * 0.2, width: width * 0.86, height: height * 0.15, background: "#f5ce62", rotate: "-12deg", translate: `${interpolate(frame, [0, 30], [-width * 0.4, 0], {...clamp, easing: Easing.bezier(0.16, 1, 0.3, 1)})}px 0px`}} />
      <div style={{position: "absolute", right: -width * 0.07, top: height * 0.43, width: width * 0.54, height: Math.max(3, height * 0.004), background: "#f5a9c8", rotate: "-12deg", opacity: enter(17, 25)}} />
      <div style={{position: "absolute", top: height * 0.065, left: width * 0.055, right: width * 0.055, display: "flex", justifyContent: "space-between", fontSize: 16 * scale, fontWeight: 700, letterSpacing: "0.05em", opacity: enter(0, 12)}}>
        <span>Rizi@Ijichi.</span><span>PROFILE / RIZI</span>
      </div>
      <div style={{position: "absolute", left: mobile ? width * 0.07 : width * 0.08, top: mobile ? height * 0.2 : height * 0.32, zIndex: 2, opacity: title, translate: `${interpolate(frame, [15, 31], [-30, 0], {...clamp, easing: Easing.bezier(0.16, 1, 0.3, 1)})}px 0px`, rotate: `${interpolate(frame, [15, 31], [-5, 0], clamp)}deg`}}>
        <div style={{fontSize: 16 * scale, fontWeight: 800, color: "#f5ce62", letterSpacing: "0.14em", marginBottom: 18 * scale}}>AI / ML · LEARNER</div>
        <div style={{fontFamily: "Impact, 'Arial Narrow', sans-serif", fontSize: (mobile ? 132 : 235) * scale, lineHeight: 0.76, letterSpacing: "-0.06em", fontWeight: 900}}>RIZI</div>
        <div style={{fontSize: (mobile ? 20 : 25) * scale, lineHeight: 1.42, maxWidth: 390 * scale, color: "#d1cec5", marginTop: 34 * scale, opacity: role}}>yang senang mengubah rasa penasaran jadi kode.</div>
      </div>
      <div style={{position: "absolute", right: mobile ? -width * 0.13 : width * 0.015, bottom: -height * 0.1, width: mobile ? width * 0.9 : width * 0.53, height: height * 0.9, clipPath: `polygon(${interpolate(frame, [5, 32], [100, 18], {...clamp, easing: Easing.bezier(0.16, 1, 0.3, 1)})}% 0,100% 0,100% 100%,0 100%)`, opacity: portrait, translate: `${interpolate(frame, [5, 32], [90, 0], {...clamp, easing: Easing.bezier(0.16, 1, 0.3, 1)})}px 0px`}}>
        <Img src={staticFile("profile.png")} style={{width: "100%", height: "100%", objectFit: "contain", objectPosition: "bottom right", filter: "drop-shadow(-22px 12px 0 rgba(245,169,200,.12))"}} />
      </div>
      <div style={{position: "absolute", left: width * 0.055, bottom: height * 0.065, fontSize: 15 * scale, color: "#c6c4bd", opacity: enter(29, 39)}}>Ide tumbuh dari rasa penasaran.</div>
      <div style={{position: "absolute", inset: 0, background: "#14171a", clipPath: `polygon(0 0,100% 0,100% ${interpolate(frame, [67, 83], [100, -20], {...clamp, easing: Easing.inOut(Easing.cubic)})}%,0 ${interpolate(frame, [67, 83], [100, 24], {...clamp, easing: Easing.inOut(Easing.cubic)})}%)`, opacity: outro}} />
    </div>
  );
};

export const MyComposition = () => <Composition id="ProfileIntro" component={ProfileIntro} durationInFrames={84} fps={30} width={1440} height={960} />;
