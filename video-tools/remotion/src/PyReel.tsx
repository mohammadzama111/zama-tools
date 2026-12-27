import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';

export type PyWord = {t: string; c?: 'red' | 'green' | 'ink'};
export type PyScene = {words: PyWord[]; start: number; dur: number};
export type PyProps = {
  topic: string;          // top-left label, e.g. "PYTHON • DATA TYPES"
  sticker: 'python' | 'code' | 'list' | 'loop' | 'bolt';
  scenes: PyScene[];
  total: number;
};

const RED = '#D7263D';
const GREEN = '#1B998B';
const INK = '#141414';
const PAPER = '#FBF3C4';

const Sticker: React.FC<{kind: PyProps['sticker']; t: number}> = ({kind, t}) => {
  const bob = Math.sin(t * 2.2) * 10;
  const spin = Math.sin(t * 1.1) * 6;
  const common = {stroke: INK, strokeWidth: 10, fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
  return (
    <svg width={260} height={260} viewBox="0 0 100 100" style={{position: 'absolute', right: 90, top: 90, transform: `translateY(${bob}px) rotate(${spin}deg)`}}>
      {kind === 'python' && (<>
        <rect x="14" y="22" width="72" height="56" rx="12" {...common} />
        <path d="M28 40l10 10-10 10" {...common} />
        <path d="M46 40l10 10-10 10" {...common} />
        <path d="M62 60h14" {...common} />
      </>)}
      {kind === 'code' && (<>
        <path d="M36 30L16 50l20 20" {...common} />
        <path d="M64 30l20 20-20 20" {...common} />
        <path d="M56 24L44 76" {...common} />
      </>)}
      {kind === 'list' && (<>
        <rect x="20" y="18" width="60" height="64" rx="12" {...common} />
        <path d="M32 36h36M32 50h36M32 64h22" {...common} />
      </>)}
      {kind === 'loop' && (<>
        <path d="M28 44a22 22 0 0 1 38-12" {...common} />
        <path d="M72 56a22 22 0 0 1-38 12" {...common} />
        <path d="M62 26l6 8-9 5" {...common} />
        <path d="M38 74l-6-8 9-5" {...common} />
      </>)}
      {kind === 'bolt' && (<>
        <path d="M56 14L30 56h18l-4 30 26-42H52z" {...common} />
      </>)}
    </svg>
  );
};

export const PyReel: React.FC<PyProps> = ({topic, sticker, scenes}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const total = scenes.length ? scenes[scenes.length - 1].start + scenes[scenes.length - 1].dur : 1;
  const current = scenes.find((s) => t >= s.start - 0.05 && t <= s.start + s.dur + 0.1);
  const enter = current ? spring({frame: Math.max(0, (t - current.start) * fps), fps, config: {damping: 14, mass: 0.7}}) : 0;
  const out = current ? interpolate(t, [current.start + current.dur - 0.22, current.start + current.dur], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 0;
  return (
    <AbsoluteFill style={{backgroundColor: PAPER, fontFamily: '"DejaVu Sans", system-ui, sans-serif'}}>
      <div style={{position: 'absolute', left: 90, top: 78, fontSize: 30, letterSpacing: 6, fontWeight: 800, color: RED, opacity: 0.9}}>{topic}</div>
      <Sticker kind={sticker} t={t} />
      <AbsoluteFill style={{justifyContent: 'center', alignItems: 'flex-start', paddingLeft: 90, paddingRight: 420}}>
        <div style={{opacity: enter * out, transform: `translateY(${(1 - enter) * 40}px)`}}>
          <div style={{display: 'flex', flexWrap: 'wrap', gap: '0 26px'}}>
            {(current?.words || []).map((w, i) => {
              const wIn = spring({frame: Math.max(0, (t - current!.start - 0.05 * i) * fps), fps, config: {damping: 15, mass: 0.5}});
              return (
                <span key={i} style={{
                  fontSize: 118, fontWeight: 900, letterSpacing: -1, lineHeight: 1.06,
                  textTransform: 'uppercase',
                  color: w.c === 'red' ? RED : w.c === 'green' ? GREEN : INK,
                  opacity: wIn, transform: `translateY(${(1 - wIn) * 30}px)`, display: 'inline-block',
                }}>{w.t}</span>
              );
            })}
          </div>
        </div>
      </AbsoluteFill>
      <div style={{position: 'absolute', left: 90, bottom: 70, display: 'flex', gap: 14}}>
        {scenes.map((s, i) => {
          const active = current === s;
          return <div key={i} style={{width: active ? 64 : 28, height: 12, borderRadius: 6, background: active ? RED : 'rgba(20,20,20,0.22)'}} />;
        })}
      </div>
      <div style={{position: 'absolute', right: 90, bottom: 70, fontSize: 26, fontWeight: 800, letterSpacing: 3, color: INK, opacity: 0.55}}>
        {String(Math.min(scenes.length, Math.max(1, scenes.indexOf(current as PyScene) + 1))).padStart(2, '0')} / {String(scenes.length).padStart(2, '0')}
      </div>
      <div style={{position: 'absolute', left: 0, bottom: 0, height: 14, width: `${(t / total) * 100}%`, background: `linear-gradient(90deg, ${GREEN}, ${RED})`}} />
    </AbsoluteFill>
  );
};
