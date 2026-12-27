import {Composition} from 'remotion';
import {Reel, ReelProps} from './Reel';
import {PyReel, PyProps} from './PyReel';

const sample: ReelProps = {
  kicker: 'ZAMA REEL KIT',
  scenes: [
    {text: 'Phone se reel banao', start: 0, dur: 1.8},
    {text: 'Bina kisi paid app ke', start: 1.8, dur: 1.8},
    {text: 'Code se animation', start: 3.6, dur: 1.8},
    {text: 'Apni awaaz, apne captions', start: 5.4, dur: 1.8},
    {text: 'Ek command, poori reel', start: 7.2, dur: 2.0},
  ],
  total: 9.2,
};

const pySample: PyProps = {
  topic: 'PYTHON • DATA TYPES',
  sticker: 'python',
  scenes: [
    {words: [{t: 'Python', c: 'ink'}, {t: 'me', c: 'ink'}, {t: 'har', c: 'ink'}, {t: 'cheez', c: 'ink'}, {t: 'ka', c: 'ink'}, {t: 'type', c: 'red'}, {t: 'hota', c: 'ink'}, {t: 'hai', c: 'ink'}], start: 0, dur: 2.2},
    {words: [{t: 'int', c: 'red'}, {t: '=', c: 'ink'}, {t: 'pura', c: 'ink'}, {t: 'number', c: 'green'}], start: 2.2, dur: 2.0},
    {words: [{t: 'str', c: 'red'}, {t: '=', c: 'ink'}, {t: 'text', c: 'green'}], start: 4.2, dur: 1.9},
    {words: [{t: 'type()', c: 'red'}, {t: 'se', c: 'ink'}, {t: 'pata', c: 'ink'}, {t: 'karo', c: 'ink'}], start: 6.1, dur: 2.0},
  ],
  total: 8.1,
};

export const RemotionRoot: React.FC = () => (
  <>
  <Composition
    id="PyReel"
    component={PyReel}
    calculateMetadata={({props}) => ({
      durationInFrames: Math.max(30, Math.round((props.total || pySample.total) * 30)),
    })}
    fps={30}
    width={1920}
    height={1080}
    defaultProps={pySample}
  />
  <Composition
    id="Reel"
    component={Reel}
    calculateMetadata={({props}) => ({
      durationInFrames: Math.max(30, Math.round((props.total || sample.total) * 30)),
    })}
    fps={30}
    width={1080}
    height={1920}
    defaultProps={sample}
  />
  </>
);
