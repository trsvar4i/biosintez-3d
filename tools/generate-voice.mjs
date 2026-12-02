#!/usr/bin/env node
/* Генерация озвучки через ElevenLabs.
 *
 *   ELEVENLABS_API_KEY=ключ VOICE_ID=идентификатор_голоса node tools/generate-voice.mjs
 *   node tools/generate-voice.mjs --dry-run      только посчитать фразы и символы, ничего не отправляя
 *   node tools/generate-voice.mjs --limit 5      сделать только первые 5 новых фраз (проба голоса)
 *   node tools/generate-voice.mjs --force        перегенерировать и уже готовые файлы
 *
 * Читает tools/phrases.json, пишет audio/<хэш>.mp3 и audio/manifest.js.
 * Уже готовые файлы пропускаются, поэтому скрипт можно запускать повторно.
 * Нужен Node.js 18 или новее. */
import { readFile, writeFile, readdir, mkdir, access } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const DRY = args.includes('--dry-run'), FORCE = args.includes('--force');
const limitAt = args.indexOf('--limit'); const LIMIT = limitAt >= 0 ? +args[limitAt+1] : Infinity;
const KEY = process.env.ELEVENLABS_API_KEY, VOICE = process.env.VOICE_ID;
const MODEL = process.env.MODEL_ID || 'eleven_v4_turbo';

/* тот же алгоритм, что voiceHash() в biosintez-3d.html */
function voiceHash(str){
  let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
  for (let i=0;i<str.length;i++){ const c = str.charCodeAt(i); h1 = Math.imul(h1^c, 2654435761); h2 = Math.imul(h2^c, 1597334677); }
  h1 = Math.imul(h1^(h1>>>16), 2246822507) ^ Math.imul(h2^(h2>>>13), 3266489909);
  h2 = Math.imul(h2^(h2>>>16), 2246822507) ^ Math.imul(h1^(h1>>>13), 3266489909);
  return (4294967296*(2097151&h2)+(h1>>>0)).toString(16).padStart(14,'0');
}

const phrases = JSON.parse(await readFile(join(root,'tools/phrases.json'),'utf8'));
const pron = JSON.parse(await readFile(join(root,'tools/pronounce.json'),'utf8'));
function forVoice(text){
  let t = text;
  for (const [a,b] of pron.rules) t = t.split(a).join(b);
  t = t.replace(/(^|[^А-Яа-яЁё])([АУГЦТ]{2,4})(?![А-Яа-яЁё])/g, (m,p,w)=>p+[...w].map(c=>pron.letters[c]).join('-'));
  return t.replace(/\s+/g,' ').replace(/\s+([.,!?;:])/g,'$1').trim();
}

await mkdir(join(root,'audio'),{recursive:true});
const exists = async f => access(f).then(()=>true,()=>false);
const todo = [];
for (const p of phrases){ const h = voiceHash(p); if (FORCE || !(await exists(join(root,'audio',h+'.mp3')))) todo.push({p,h}); }
const chars = todo.reduce((s,x)=>s+forVoice(x.p).length,0);
console.log(`Фраз всего: ${phrases.length}, нужно сгенерировать: ${todo.length}, символов: ${chars}`);
if (DRY){ todo.slice(0,5).forEach(x=>console.log(' •', forVoice(x.p).slice(0,140))); process.exit(0); }
if (!KEY || !VOICE){ console.error('Задай ELEVENLABS_API_KEY и VOICE_ID (см. README).'); process.exit(1); }

const sleep = ms => new Promise(r=>setTimeout(r,ms));
let done = 0;
for (const {p,h} of todo.slice(0, LIMIT)){
  const text = forVoice(p);
  for (let attempt=1; ; attempt++){
    const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${VOICE}?output_format=mp3_44100_128`, {
      method:'POST', headers:{'xi-api-key':KEY,'Content-Type':'application/json'},
      body: JSON.stringify({text, model_id:MODEL, language_code:'ru', ...(/^eleven_v[34]/.test(MODEL) ? {} : {voice_settings:{stability:.55, similarity_boost:.75, style:0, use_speaker_boost:true}})})
    });
    if (r.ok){ await writeFile(join(root,'audio',h+'.mp3'), Buffer.from(await r.arrayBuffer())); done++; console.log(`[${done}/${Math.min(todo.length,LIMIT)}] ${h}  ${text.slice(0,60)}`); break; }
    if ((r.status===429 || r.status>=500) && attempt<6){ await sleep(2000*attempt); continue; }
    console.error('Ошибка', r.status, await r.text()); process.exit(1);
  }
}

const have = (await readdir(join(root,'audio'))).filter(f=>f.endsWith('.mp3')).map(f=>f.slice(0,-4)).sort();
await writeFile(join(root,'audio/manifest.js'), 'window.VOICE_MANIFEST = '+JSON.stringify(have)+';\n');
console.log(`Готово. В manifest.js файлов: ${have.length}`);
