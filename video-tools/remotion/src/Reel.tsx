import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';

export type Scene = {text: string; start: number; dur: number};
export type ReelProps = {kicker: string; scenes: Scene[]; total: number};

const Grid: React.FC = () => (
  <svg width={1080} height={1920} style={{position: 'absolute', opacity: 0.12}}>
    {Array.from({length: 14}, (_, i) => (
      <line key={`v${i}`} x1={i * 80} y1={0} x2={i * 80} y2={1920} stroke="#7ea6ff" strokeWidth={1} />
    ))}
    {Array.from({length: 24}, (_, i) => (
      <line key={`h${i}`} x1={0} y1={i * 80} x2={1080} y2={i * 80} stroke="#7ea6ff" strokeWidth={1} />
    ))}
  </svg>
);

const SceneCard: React.FC<{scene: Scene; index: number; fps: number; count: number}> = ({scene, index, fps, count}) => {
  const frame = useCurrentFrame();
  const t = frame / fps;
  const local = t - scene.start;
  if (local < -0.05 || local > scene.dur + 0.05) return null;
  const enter = spring({frame: Math.max(0, local * fps), fps, config: {damping: 12, mass: 0.6}});
  const out = interpolate(local, [scene.dur - 0.28, scene.dur], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const words = scene.text.split(' ');
  return (
    <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', padding: 90}}>
      <div style={{transform: `translateY(${(1 - enter) * 60}px) scale(${0.92 + enter * 0.08})`, opacity: enter * out}}>
        <div style={{background: 'rgba(9,14,32,0.86)', border: '2px solid rgba(126,166,255,0.35)', borderRadius: 34, padding: '44px 52px', boxShadow: '0 0 90px rgba(126,166,255,0.18)'}}>
          <div style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0 18px'}}>
            {words.map((w, i) => {
              const wIn = spring({frame: Math.max(0, (local - 0.06 * i) * fps), fps, config: {damping: 14}});
              return (
                <span key={i} style={{fontFamily: 'system-ui, sans-serif', fontSize: 96, fontWeight: 800, color: '#fff', lineHeight: 1.12, opacity: wIn, transform: `translateY(${(1 - wIn) * 24}px)`}}>
                  {w}
                </span>
              );
            })}
          </div>
        </div>
      </div>
      <div style={{position: 'absolute', bottom: 150, fontFamily: 'system-ui, sans-serif', fontSize: 30, letterSpacing: 8, color: '#7ea6ff', opacity: 0.9 * out}}>{index + 1} / {count}</div>
    </AbsoluteFill>
  );
};

export const Reel: React.FC<ReelProps> = ({kicker, scenes}) => {
  const {fps} = useVideoConfig();
  const frame = useCurrentFrame();
  const t = frame / fps;
  const total = scenes[scenes.length - 1].start + scenes[scenes.length - 1].dur;
  return (
    <AbsoluteFill style={{background: 'radial-gradient(120% 80% at 50% 12%, #16224a 0%, #070b18 62%, #04060f 100%)'}}>
      <Grid />
      <div style={{position: 'absolute', top: 130, left: 0, right: 0, textAlign: 'center', fontFamily: 'system-ui, sans-serif', fontSize: 30, letterSpacing: 10, color: '#e8c268'}}>{kicker}</div>
      {scenes.map((s, i) => <SceneCard key={i} scene={s} index={i} fps={fps} count={scenes.length} />)}
      <div style={{position: 'absolute', bottom: 0, left: 0, height: 10, width: `${(t / total) * 100}%`, background: 'linear-gradient(90deg,#7ea6ff,#e8c268)'}} />
    </AbsoluteFill>
  );
};
