// Renders the fictional sample letters as "phone photos" into public/samples/.
// Run: node scripts/build-samples.mjs   (needs Google Chrome installed)
import { writeFileSync, mkdirSync, mkdtempSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SAMPLE_DOCS, LETTER_TEXTS } from '../src/data.js';

const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const out = fileURLToPath(new URL('../public/samples/', import.meta.url));
mkdirSync(out, { recursive: true });
const tmp = mkdtempSync(join(tmpdir(), 'sidekick-samples-'));

const letters = [
  { id: 'immigration', text: LETTER_TEXTS.immigration, accent: '#2b4a7a', tilt: -2.2, desk: '#c9b79c' },
  { id: 'liability', text: SAMPLE_DOCS.find((d) => d.id === 'liability').text, accent: '#8a2a1c', tilt: 1.6, desk: '#b9a88e' },
  { id: 'rundfunk', text: SAMPLE_DOCS.find((d) => d.id === 'rundfunk').text, accent: '#1f5f4a', tilt: -1.2, desk: '#c4b295' },
];

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

for (const l of letters) {
  const [head, ...rest] = l.text.split('\n');
  // Bold the subject line: the first line after the date/reference block that is not a salutation.
  const body = esc(rest.join('\n')).replace(/\n\n([^\n]{12,90})\n\n(Sehr|Sie sind)/, '\n\n<b>$1</b>\n\n$2');
  const html = `<!doctype html><html><head><meta charset="utf-8"><style>
    html,body{margin:0;width:900px;height:1200px;overflow:hidden}
    body{background:radial-gradient(circle at 30% 20%, ${l.desk}, #8f7d63);display:grid;place-items:center;font-family:Arial,Helvetica,sans-serif}
    .paper{width:700px;min-height:990px;background:#fbfaf6;padding:56px 60px;box-sizing:border-box;transform:rotate(${l.tilt}deg);
      box-shadow:0 30px 60px rgba(0,0,0,.35),0 2px 6px rgba(0,0,0,.2);position:relative;
      background-image:linear-gradient(180deg,rgba(0,0,0,0) 48%,rgba(0,0,0,.035) 50%,rgba(0,0,0,0) 52%)}
    .logo{display:flex;align-items:center;gap:10px;color:${l.accent};font-weight:700;font-size:15px;border-bottom:2px solid ${l.accent};padding-bottom:10px;margin-bottom:26px}
    .logo i{width:26px;height:26px;border-radius:50%;background:${l.accent};display:inline-block}
    pre{white-space:pre-wrap;font-family:inherit;font-size:14.5px;line-height:1.5;color:#222;margin:0}
    b{font-size:16px}
    .shade{position:absolute;inset:0;background:linear-gradient(120deg,rgba(255,255,255,.18),rgba(0,0,0,.06));pointer-events:none}
  </style></head><body><div class="paper"><div class="logo"><i></i>${esc(head)}</div><pre>${body}</pre><div class="shade"></div></div></body></html>`;
  const file = join(tmp, l.id + '.html');
  writeFileSync(file, html);
  execFileSync(CHROME, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--window-size=900,1200',
    `--screenshot=${join(out, 'letter-' + l.id + '.png')}`, 'file:///' + file.replace(/\\/g, '/')], { stdio: 'ignore' });
  console.log('wrote letter-' + l.id + '.png');
}
