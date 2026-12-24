// Checks the outcome data embedded in both pages. No dependencies: `node --test tests/data.test.mjs`
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import vm from "node:vm";

const read = name => readFile(new URL(`../${name}`, import.meta.url), "utf8");
const html = { steps: await read("index.html"), grid: await read("curriculum.html") };
const data = page => JSON.parse(page.match(/<script id="data"[^>]*>([\s\S]*?)<\/script>/)[1]);
const S = data(html.steps), G = data(html.grid);
const gridOutcomes = new Map(G.outcomes.map(o => [o.id, o]));

test("page scripts parse", () => {
  for (const [name, page] of Object.entries(html))
    for (const [, attrs, code] of page.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g))
      if (!/type="application\/json"|src=/.test(attrs)) new vm.Script(code, { filename: name });
});

test("outcome ids are unique, and both pages publish the same outcomes", () => {
  assert.equal(gridOutcomes.size, G.outcomes.length, "duplicate outcome id");
  assert.deepEqual(Object.keys(S.outcomes).sort(), [...gridOutcomes.keys()].sort());
  for (const [id, o] of Object.entries(S.outcomes)) {
    assert.equal(o.text, gridOutcomes.get(id).text, `${id}: wording differs between pages`);
    assert.equal(o.ncf, gridOutcomes.get(id).ncf, `${id}: NCF code differs between pages`);
  }
});

test("every reference points at something that exists", () => {
  for (const e of G.edges) for (const id of [e.s, e.t]) assert.ok(gridOutcomes.has(id), `edge uses unknown ${id}`);
  for (const [id, s] of Object.entries(S.steps)) {
    for (const o of s.outcomes) assert.ok(S.outcomes[o], `${id} uses unknown outcome ${o}`);
    for (const n of [s.prev, s.next]) assert.ok(n === null || S.steps[n], `${id} links to unknown step ${n}`);
    assert.ok(S.ages.includes(s.age), `${id}: unknown age ${s.age}`);
  }
  for (const [name, d] of [["index", S], ["curriculum", G]])
    for (const l of d.lessons) for (const t of l.targets)
      assert.ok(gridOutcomes.has(t), `${name} lesson ${l.id} targets unknown ${t}`);
});

test("prerequisites never loop", () => {
  const next = new Map();
  for (const { s, t } of G.edges) next.set(s, [...(next.get(s) ?? []), t]);
  const done = new Set(), path = [];
  const visit = id => {
    assert.ok(!path.includes(id), `loop: ${[...path, id].join(" > ")}`);
    if (done.has(id)) return;
    path.push(id); (next.get(id) ?? []).forEach(visit); path.pop(); done.add(id);
  };
  [...next.keys()].forEach(visit);
});

test("no outcome depends on one from an older age band", () => {
  const age = id => G.ages.indexOf(gridOutcomes.get(id).age);
  for (const { s, t } of G.edges) assert.ok(age(s) <= age(t), `${s} is taught after ${t}, which needs it`);
});
