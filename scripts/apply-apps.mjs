// Writes the app names, App Store links and release status from data/apps.json into the
// landing pages, between the marker comments in public/index.html and public/zh-hant/index.html:
//   <!--app-name:ID-->…<!--/app-name-->      the app's name
//   <!--app-status:ID-->…<!--/app-status-->  "App Storeで配信中" or "近日公開"
//   <!--app-store:ID-->…<!--/app-store-->     the App Store badge, or the 近日公開 note with no link
// Run `node scripts/apply-apps.mjs` after editing the data; `--check` only reports whether the
// pages are up to date (exit code 1 if not). Every page is validated before any page is written:
// the script stops, writing nothing, when a marker has no close comment of its own, and when an
// app marker is left that the script cannot write. No dependencies.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const data = JSON.parse(readFileSync(join(root, 'data/apps.json'), 'utf8'));
const pages = ['public/index.html', 'public/zh-hant/index.html'];
const check = process.argv.includes('--check');
const marker = /<!--(app-name|app-status|app-store):([a-z-]+)-->[\s\S]*?<!--\/\1-->/g;
const anyMarker = /<!--\/?app-[^>]*-->/g;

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

const rendered = pages.map((page) => {
  const file = join(root, page);
  const before = readFileSync(file, 'utf8');
  let count = 0;
  const after = before.replace(marker, (match, kind, id, offset) => {
    const open = `<!--${kind}:${id}-->`;
    const body = match.slice(open.length, match.length - `<!--/${kind}-->`.length);
    if (/<!--\/?app-/.test(body)) {
      const line = before.slice(0, offset).split('\n').length;
      throw new Error(
        `${page}:${line}: the <!--${kind}:${id}--> marker runs past its own content into another app marker; close it with <!--/${kind}--> first`,
      );
    }
    count++;
    return `${open}${render[kind](app(id))}<!--/${kind}-->`;
  });
  if (!count) throw new Error(`${page}: no app markers found`);
  const unhandled = after.replace(marker, '').match(anyMarker);
  if (unhandled) {
    throw new Error(
      `${page}: ${unhandled.join(' ')} cannot be written: use one of app-name, app-status or app-store, a lowercase id, and a matching close comment`,
    );
  }
  return { page, file, before, after, count };
});

let stale = false;
for (const { page, file, before, after, count } of rendered) {
  if (before === after) {
    if (!check) console.log(`${page}: ${count} markers, unchanged`);
    continue;
  }
  stale = true;
  if (check) console.error(`${page} is out of date with data/apps.json; run node scripts/apply-apps.mjs`);
  else {
    writeFileSync(file, after);
    console.log(`${page}: ${count} markers, updated`);
  }
}
if (check && stale) process.exit(1);
if (check) console.log('landing pages match data/apps.json');
