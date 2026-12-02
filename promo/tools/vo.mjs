/* Озвучка ролика: node tools/vo.mjs  (ELEVENLABS_API_KEY и VOICE_ID в окружении) */
import { readFile, writeFile, access } from 'node:fs/promises';
const KEY = process.env.ELEVENLABS_API_KEY, VOICE = process.env.VOICE_ID, MODEL = process.env.MODEL_ID || 'eleven_v4_turbo';
const lines = JSON.parse(await readFile('voiceover.json', 'utf8'));
const pron = JSON.parse(await readFile('../tools/pronounce.json', 'utf8'));
const fix = (t) => { for (const [a, b] of pron.rules) t = t.split(a).join(b); return t; };
if (process.argv.includes('--dry-run')) { console.log(lines.reduce((s, l) => s + fix(l.text).length, 0), 'символов'); process.exit(0); }
for (const l of lines) {
  const out = `public/vo/${l.id}.mp3`;
  if (!process.argv.includes('--force') && await access(out).then(() => true, () => false)) { console.log('есть', l.id); continue; }
  const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${VOICE}?output_format=mp3_44100_128`, {
    method: 'POST', headers: { 'xi-api-key': KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({ text: fix(l.text), model_id: MODEL, language_code: 'ru' })
  });
  if (!r.ok) { console.error(l.id, r.status, await r.text()); process.exit(1); }
  await writeFile(out, Buffer.from(await r.arrayBuffer())); console.log('готово', l.id);
}
