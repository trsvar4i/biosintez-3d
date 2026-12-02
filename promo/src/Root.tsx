import React, { useEffect, useState } from 'react';
import { AbsoluteFill, Audio, Composition, Sequence, continueRender, delayRender, staticFile } from 'remotion';
import { FPS, W, H, C } from './theme';
import { Hud, SceneFade } from './ui';
import { Transcription } from './Transcription';
import { Translation } from './Translation';
import { Hook, Essence, Product, Cta } from './Scenes2d';

/* раскладка по секундам: ориентир для будущей озвучки */
const SC = [
  { id: 'hook', from: 0, dur: 200, C: Hook },
  { id: 'essence', from: 200, dur: 290, C: Essence },
  { id: 'tx', from: 490, dur: 700, C: Transcription },
  { id: 'tl', from: 1190, dur: 860, C: Translation },
  { id: 'product', from: 2050, dur: 330, C: Product },
  { id: 'cta', from: 2380, dur: 200, C: Cta }
] as const;
/* голос диктора: файл и кадр начала */
const VO = [
  ['hook', 15], ['essence', 220], ['tx1', 505], ['tx2', 825], ['tl1', 1205], ['tl2', 1440], ['tl3', 1670], ['tl4', 1880], ['product', 2065], ['cta', 2392]
] as const;
export const TOTAL = 2580;

const Promo: React.FC = () => {
  const [ready, setReady] = useState(false);
  const [h] = useState(() => delayRender('fonts'));
  useEffect(() => {
    const css = document.createElement('style');
    fetch(staticFile('fonts.css')).then((r) => r.text()).then((t) => {
      css.textContent = t.replace(/url\('fonts\//g, `url('${staticFile('fonts/')}`); document.head.appendChild(css);
      return Promise.all(['400 20px "Golos Text"', '500 20px "Golos Text"', '600 20px "Golos Text"', '500 20px "IBM Plex Mono"', '600 20px "IBM Plex Mono"'].map((s) => document.fonts.load(s, 'АБВабв0AB')));
    }).then(() => { setReady(true); continueRender(h); });
  }, [h]);
  if (!ready) return <AbsoluteFill style={{ background: C.bg }} />;
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      {SC.map((s) => (
        <Sequence key={s.id} from={s.from} durationInFrames={s.dur} name={s.id}>
          <SceneFade dur={s.dur}><s.C dur={s.dur} /></SceneFade>
        </Sequence>
      ))}
      {VO.map(([id, at]) => (<Sequence key={id} from={at}><Audio src={staticFile(`vo/${id}.mp3`)} /></Sequence>))}
      <Hud total={TOTAL} />
    </AbsoluteFill>
  );
};

export const Root: React.FC = () => <Composition id="Promo" component={Promo} durationInFrames={TOTAL} fps={FPS} width={W} height={H} />;
