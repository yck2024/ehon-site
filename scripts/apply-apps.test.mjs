// Run with `node --test scripts/apply-apps.test.mjs`.
//
// Drives the real script interface (the CLI that the documented workflow uses) against
// a disposable copy of the tree, and asserts what it does: exit codes, the error it
// reports, and whether it wrote the pages.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const pages = ['public/index.html', 'public/zh-hant/index.html'];

// A throwaway copy of the pages, data and script, so a test never touches the real tree.
function fixture() {
  const dir = mkdtempSync(join(tmpdir(), 'apply-apps-'));
  for (const part of ['public', 'data', 'scripts/apply-apps.mjs']) cpSync(join(root, part), join(dir, part), { recursive: true });
  return { dir, done: () => rmSync(dir, { recursive: true, force: true }) };
}

function run(dir, ...args) {
  return spawnSync(process.execPath, ['scripts/apply-apps.mjs', ...args], { cwd: dir, encoding: 'utf8' });
}

const snapshot = (dir) => pages.map((page) => readFileSync(join(dir, page), 'utf8'));

// Rename the unreleased Japan app the way the README workflow instructs, so the pages are stale.
function renameApp(dir, name) {
  const file = join(dir, 'data/apps.json');
  const data = JSON.parse(readFileSync(file, 'utf8'));
  data.apps['europe-ja'].name = name;
  writeFileSync(file, `${JSON.stringify(data, null, 2)}\n`);
}

// Hand-written marker with the same intent as <!--app-name:europe-ja-->, misspelled.
function injectTypo(dir) {
  const file = join(dir, 'public/index.html');
  const html = readFileSync(file, 'utf8');
  const anchor = '<!--app-name:japan-ja-->';
  assert.ok(html.includes(anchor), 'fixture anchor marker is present');
  writeFileSync(
    file,
    html.replace(anchor, `<!--appname:europe-ja-->OLD HAND TYPED NAME<!--/appname-->\n        ${anchor}`),
  );
}

test('the pages are in sync with data/apps.json to begin with', () => {
  const { dir, done } = fixture();
  try {
    const result = run(dir, '--check');
    assert.equal(result.status, 0, result.stderr);
  } finally {
    done();
  }
});

test('a near-miss marker spelling aborts the run, names it, and writes neither page', () => {
  const { dir, done } = fixture();
  try {
    injectTypo(dir);
    renameApp(dir, 'せかいの むかしばなし');
    const before = snapshot(dir);

    for (const args of [[], ['--check']]) {
      const result = run(dir, ...args);
      assert.equal(result.status, 1, `node scripts/apply-apps.mjs ${args.join(' ')} must fail`);
      // Names the page and line, and quotes the marker it cannot write.
      assert.match(result.stderr, /public\/index\.html:\d+:/);
      assert.match(result.stderr, /<!--appname:europe-ja-->/);
      // The hand-typed body never becomes published copy.
      assert.deepEqual(snapshot(dir), before, 'a rejected run must not write any page');
    }
  } finally {
    done();
  }
});
