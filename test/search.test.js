import { test } from "node:test";
import assert from "node:assert/strict";
import { normalizeGeorgian as normalize, createSearchIndex } from "../src/index.js";
const docs = [
  { id: "1", title: "ქართული ენა", summary: "ანბანი და ისტორია", category: "language" },
  { id: "2", title: "საქართველოს ისტორია", summary: "ქართული ენა და კულტურა", category: "history" },
  { id: "3", title: "დავით აღმაშენებელი", keywords: "1121 დიდგორი", category: "history" },
  { id: "4", title: "ქართული ლიტერატურა", summary: "ენა და პოეზია", category: "language" }
];
const index = createSearchIndex(docs);
const ids = (query, options) => index.search(query, options).map(r => r.document.id);
test("Mtavruli and Mkhedruli normalize equally", () => assert.equal(normalize("ᲥᲐᲠᲗᲣᲚᲘ"), "ქართული"));
test("All assigned Mtavruli codepoints map to Mkhedruli", () => {
  for (let cp = 0x1c90; cp <= 0x1cbf; cp++) {
    if (cp === 0x1cbb || cp === 0x1cbc) continue;
    assert.equal(normalize(String.fromCodePoint(cp)), String.fromCodePoint(cp - 0xbc0));
  }
});
test("Whitespace and mixed-script case", () => assert.equal(normalize("  ᲔᲜᲐ\t ABC\n  "), "ენა abc"));
test("Unicode compatibility normalization", () => assert.equal(normalize("ＡＢＣ  ﬁ"), "abc fi"));
test("Normalization idempotence on Georgian sample", () => assert.equal(normalize(normalize("  ᲔᲜᲐ ")), "ენა"));
test("Blank queries do not return every document", () => assert.deepEqual(ids(" \n "), []));
test("Case-independent title match", () => assert.deepEqual(ids("ᲥᲐᲠᲗᲣᲚᲘ ᲔᲜᲐ"), ["1", "4", "2"]));
test("Title phrase ranks ahead of summary", () => assert.equal(ids("ქართული ენა")[0], "1"));
test("All tokens must match", () => assert.deepEqual(ids("დავით 1121"), ["3"]));
test("Substring matches partial Georgian terms", () => assert.deepEqual(ids("აღმაშენებ"), ["3"]));
test("No matching document", () => assert.deepEqual(ids("zzz"), []));
test("Category filters", () => assert.deepEqual(ids("ქართული", { category: "history" }), ["2"]));
test("Limit", () => assert.deepEqual(ids("ქართული", { limit: 1 }), ["1"]));
test("Zero limit", () => assert.deepEqual(ids("ქართული", { limit: 0 }), []));
test("Duplicate tokens don't inflate scores", () => assert.equal(index.search("1121")[0].score, index.search("1121 1121")[0].score));
test("Deterministic ties preserve input order", () => {
  const tied = createSearchIndex([{ id: "b", title: "ტესტი" }, { id: "a", title: "ტესტი" }]);
  assert.deepEqual(tied.search("ტესტი").map(r => r.document.id), ["b", "a"]);
});
test("Index snapshots input", () => {
  const input = [{ id: "a", title: "სიტყვა" }];
  const snapshot = createSearchIndex(input);
  input[0].title = "სხვა";
  input.push({ id: "b", title: "სიტყვა" });
  assert.equal(snapshot.size, 1);
  assert.equal(snapshot.search("სიტყვა")[0].document.title, "სიტყვა");
});
test("Results cannot mutate the stored document", () => {
  assert.throws(() => { index.search("ენა")[0].document.title = "სხვა"; }, TypeError);
});
test("Duplicate ids fail", () => assert.throws(() => createSearchIndex([docs[0], docs[0]]), /Duplicate/));
test("Malformed documents fail", () => {
  assert.throws(() => createSearchIndex([null]), TypeError);
  assert.throws(() => createSearchIndex([{id:"",title:"x"}]), TypeError);
  assert.throws(() => createSearchIndex([{id:"x",title:"x",keywords:[] }]), TypeError);
});
test("Invalid inputs fail explicitly", () => {
  assert.throws(() => normalize(null), TypeError);
  assert.throws(() => index.search(1), TypeError);
  assert.throws(() => index.search("ენა", {limit:-1}), RangeError);
  assert.throws(() => index.search("ენა", {category:1}), TypeError);
});
test("Long queries are bounded to 160 code points", () => {
  const long = "😀".repeat(160);
  const local = createSearchIndex([{id:"long",title:long}]);
  assert.equal(local.search(long+"x").length, 1);
});
