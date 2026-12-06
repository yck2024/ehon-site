// Writes the app names, App Store links and release status from data/apps.json into the
// landing pages, between the marker comments in public/index.html and public/zh-hant/index.html:
//   <!--app-name:ID-->…<!--/app-name-->      the app's name
//   <!--app-status:ID-->…<!--/app-status-->  "App Storeで配信中" or "近日公開"
//   <!--app-store:ID-->…<!--/app-store-->     the App Store badge, or the 近日公開 note with no link
// Run `node scripts/apply-apps.mjs` after editing the data; `--check` only reports whether the
// pages are up to date (exit code 1 if not). The script stops with an error, writing nothing,
// when an opening marker has no close comment of its own before the next opening marker: the
// rewrite would otherwise replace everything between them. No dependencies.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const data = JSON.parse(readFileSync(join(root, 'data/apps.json'), 'utf8'));
const pages = ['public/index.html', 'public/zh-hant/index.html'];
const check = process.argv.includes('--check');
const opening = '<!--app-';

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function app(id) {
  const a = data.apps[id];
  if (!a) throw new Error(`data/apps.json has no app "${id}"`);
  if (a.status !== 'live' && a.status !== 'soon') throw new Error(`app "${id}": status must be "live" or "soon"`);
  if (a.status === 'live' && !a.url) throw new Error(`app "${id}" is live but has no url`);
  if (a.status === 'soon' && a.url) throw new Error(`app "${id}" is "soon" but has a url; set status to "live"`);
  return { ...a, labels: data.labels[id.endsWith('-zh') ? 'zh' : 'ja'] };
}

const render = {
  'app-name': (a) => esc(a.name),
  'app-status': (a) => esc(a.labels[a.status]),
  'app-store': (a) =>
    a.status === 'live'
      ? `<a class="store" href="${esc(a.url)}"><img src="${esc(a.badge)}" alt="${esc(a.labels.badgeAlt)}" width="131" height="48"></a>`
      : `<span class="soon">${esc(a.labels.soon)}</span><span class="soon-note">${esc(a.labels.soonNote)}</span>`,
};

let stale = false;
for (const page of pages) {
  const file = join(root, page);
  const before = readFileSync(file, 'utf8');
  let count = 0;
  const after = before.replace(/<!--(app-name|app-status|app-store):([a-z-]+)-->[\s\S]*?<!--\/\1-->/g, (match, kind, id, offset) => {
    const open = `<!--${kind}:${id}-->`;
    if (match.slice(open.length, match.length - `<!--/${kind}-->`.length).includes(opening)) {
      const line = before.slice(0, offset).split('\n').length;
      throw new Error(
        `${page}:${line}: the <!--${kind}:${id}--> marker is closed by a later <!--/${kind}-->, swallowing page content; add its own <!--/${kind}--> before the next marker`,
      );
    }
    count++;
    return `<!--${kind}:${id}-->${render[kind](app(id))}<!--/${kind}-->`;
  });
  if (!count) throw new Error(`${page}: no app markers found`);
  if (before !== after) {
    stale = true;
    if (check) console.error(`${page} is out of date with data/apps.json; run node scripts/apply-apps.mjs`);
    else writeFileSync(file, after);
  }
  if (!check) console.log(`${page}: ${count} markers${before === after ? ', unchanged' : ', updated'}`);
}
if (check && stale) process.exit(1);
if (check) console.log('landing pages match data/apps.json');
