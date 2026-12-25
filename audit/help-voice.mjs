/* The voice of the help videos: every caption a scene says is also spoken, by one
   fixed ElevenLabs voice. The speech is kept as one file per sentence in
   help-voice/lines/, named by a hash of the voice and the words, so a caption
   that did not change is never generated again and help-videos.mjs needs no
   network: it only looks a caption's file up.

   Nothing here calls ElevenLabs. A scene's missing sentences are written out as
   one script, the script is spoken once (in the ElevenLabs app or through its
   connector, voice VOICE_ID, model eleven_v4) and saved as help-voice/takes/<id>.mp3,
   and `split` cuts that take back into its sentences.

     node help-voice.mjs lines [--only=feeding,harvest]   what is missing → help-voice/scripts/<id>.txt
     node help-voice.mjs split <id> 4.1 9.6 …             cuts takes/<id>.mp3 near those seconds
     node help-voice.mjs status                            spoken / missing, per scene
     node help-voice.mjs book                              everything the videos say, as Markdown on stdout

   A cut is given roughly (the pause between two sentences of the script); it is
   moved to the middle of the nearest silence, and refused when there is none.
   help-voice/lines/ is what the videos are made from; takes/ and scripts/ are
   working files. */
import { createHash } from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(HERE, 'help-voice');
const LINES = path.join(ROOT, 'lines');
const SCRIPTS = path.join(ROOT, 'scripts');
const TAKES = path.join(ROOT, 'takes');

/** "Hartley - Curious British Explainer", from the ElevenLabs voice library (owner's choice, 2026-12-24). */
export const VOICE_ID = 'mwQAr9Sf3hyS0e4rIpYV';

/** A caption as it is said: the quotes and the "+" of a button's label are for the eye. */
export const spoken = (caption) => caption.replace(/["“”]/g, '').replace(/\+\s*/g, '').replace(/\s+/g, ' ').trim();

const hash = (words) => createHash('sha1').update(`${VOICE_ID}\n${words}`).digest('hex').slice(0, 16);

/** The file a caption is spoken from, or null when it has not been spoken yet. */
export function voiceFile(words) {
  const file = path.join(LINES, `${hash(words)}.mp3`);
  return existsSync(file) ? file : null;
}

export function seconds(file) {
  return Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file]).toString());
}

/** Everything a scene says, in order, without opening a browser: the scene runs against a director that does nothing. */
export async function sceneLines(scene) {
  const said = [];
  const nothing = new Proxy(function () {}, {
    get: (_, key) => (key === 'then' ? undefined : key === Symbol.toPrimitive ? () => 0 : nothing),
    apply: () => nothing,
  });
  const v = new Proxy({}, {
    get: (_, key) => (key === 'then' ? undefined : key === 'say' ? async (text, _ms, opts = {}) => { const w = opts.voice ?? spoken(text ?? ''); if (w) said.push(w); } : nothing),
  });
  await scene.run(v);
  return [...new Set(said)];
}

async function main() {
  const [command, ...rest] = process.argv.slice(2);
  const { SCENES } = await import('./help-video-scenes.mjs');
  const flag = (name) => rest.find((a) => a.startsWith(`--${name}=`))?.split('=')[1];
  const only = flag('only')?.split(',');
  const scenes = Object.entries(SCENES).filter(([id]) => !only || only.includes(id));
  for (const dir of [LINES, SCRIPTS, TAKES]) mkdirSync(dir, { recursive: true });

  if (command === 'status' || command === 'lines') {
    // A sentence two scenes share (the filter, Export) is asked for once, in the first of them.
    const asked = new Set();
    for (const [id, scene] of scenes) {
      const lines = await sceneLines(scene);
      const missing = lines.filter((l) => !voiceFile(l));
      const mine = missing.filter((l) => !asked.has(l));
      mine.forEach((l) => asked.add(l));
      console.log(`${id}: ${lines.length - missing.length}/${lines.length} spoken${missing.length ? `, ${missing.join(' ').length} characters missing` : ''}`);
      if (command === 'lines' && mine.length) {
        writeFileSync(path.join(SCRIPTS, `${id}.json`), JSON.stringify(mine, null, 2));
        writeFileSync(path.join(SCRIPTS, `${id}.txt`), mine.join('\n\n') + '\n');
      }
    }
    return;
  }

  if (command === 'split') {
    const [id, ...given] = rest.filter((a) => !a.startsWith('--'));
    const lines = JSON.parse(readFileSync(path.join(SCRIPTS, `${id}.json`), 'utf8'));
    const take = path.join(TAKES, `${id}.mp3`);
    const rough = given.map(Number);
    if (rough.length !== lines.length - 1) throw new Error(`${id}: ${lines.length} sentences need ${lines.length - 1} cuts, got ${rough.length}`);
    const heard = spawnSync('ffmpeg', ['-v', 'info', '-i', take, '-af', 'silencedetect=noise=-38dB:d=0.12', '-f', 'null', '-'], { encoding: 'utf8' }).stderr;
    const starts = [...heard.matchAll(/silence_start: ([\d.]+)/g)].map((m) => Number(m[1]));
    const ends = [...heard.matchAll(/silence_end: ([\d.]+)/g)].map((m) => Number(m[1]));
    const silences = ends.map((end, i) => ({ start: starts[i], end }));
    const cuts = rough.map((t) => {
      // The pause the time falls in, or else the closest one: never the longest nearby, which after a short
      // first sentence ("Save.") is the wrong one.
      const away = (s) => (t < s.start ? s.start - t : t > s.end ? t - s.end : 0);
      const near = silences.filter((s) => away(s) < 0.4).sort((a, b) => away(a) - away(b))[0];
      if (!near) throw new Error(`${id}: no pause near ${t} s`);
      return (near.start + near.end) / 2;
    });
    const edges = [0, ...cuts, seconds(take)];
    lines.forEach((words, i) => {
      const out = path.join(LINES, `${hash(words)}.mp3`);
      // A sentence keeps a breath of silence on each side, never the neighbour's first sound.
      const from = Math.max(edges[i], i ? edges[i] : 0);
      const length = edges[i + 1] - from;
      execFileSync('ffmpeg', ['-y', '-v', 'error', '-ss', from.toFixed(3), '-t', length.toFixed(3), '-i', take,
        '-af', `silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.05,areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.12,areverse,afade=t=in:d=0.02`,
        '-ac', '1', '-ar', '44100', '-c:a', 'libmp3lame', '-b:a', '80k', out]);
      console.log(`  ${seconds(out).toFixed(1).padStart(5)} s  ${words}`);
    });
    return;
  }

  if (command === 'book') {
    // Everything the videos say, as one Markdown document: for reading and discussing, not for the recorder.
    const out = [];
    for (const [id, scene] of scenes) {
      const film = path.join(HERE, '..', 'src', 'assets', 'help', `${id}.mp4`);
      const lines = await sceneLines(scene);
      out.push(`## ${id}`, '', `- File: \`src/assets/help/${id}.mp4\`${existsSync(film) ? `, ${Math.round(seconds(film))} s` : ' (not recorded)'}`, `- Starts on: \`${scene.path}\``, '',
        '| # | Says | Seconds |', '|---|---|---|',
        ...lines.map((l, i) => `| ${i + 1} | ${l} | ${voiceFile(l) ? seconds(voiceFile(l)).toFixed(1) : 'no voice'} |`), '');
    }
    process.stdout.write(out.join('\n'));
    return;
  }

  console.log('usage: node help-voice.mjs lines|status [--only=a,b]  |  split <id> <seconds…>  |  book');
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main();
