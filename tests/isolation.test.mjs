import test from "node:test";
import assert from "node:assert/strict";

const base = process.env.TEST_URL || "http://localhost:3000";
const url = base + "/api/items";

async function session() {
  const response = await fetch(url);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), []);
  const header = response.headers.get("set-cookie");
  assert.match(header, /HttpOnly/i);
  return header.split(";")[0];
}

function post(cookie, body) {
  return fetch(url, { method: "POST", headers: { cookie, "Content-Type": "application/json" }, body: JSON.stringify(body) });
}

test("requires a browser session and validates input", async () => {
  assert.equal((await post("", {})).status, 403);
  assert.equal((await post(await session(), {})).status, 400);
});

test("saves records, isolates workspaces and enforces domain rules", async () => {
  const owner = await session();
  const other = await session();
  const payload = { url: "https://example.org/#test", html: '<title>Test</title><meta name="robots" content="noindex"><h1>Hello</h1>' };
  const response = await post(owner, payload);
  assert.equal(response.status, 200);
  const [record] = await response.json();
  assert.ok(record.id);
  assert.equal(record.owner, undefined);
  assert.deepEqual(await (await fetch(url, { headers: { cookie: other } })).json(), []);
  assert.equal((await (await fetch(url, { headers: { cookie: owner } })).json())[0].id, record.id);
  assert.equal(record.results.length, 7);
  assert.equal(record.url, "https://example.org/");
  assert.equal(record.html, undefined);
  assert.equal(record.results.find(item => item.check === "robots").status, "issue");
  const history = await (await post(owner, { ...payload, html: "<title>Test</title>" })).json();
  assert.equal(history.length, 2);
  assert.equal(history[0].results.find(item => item.check === "robots").status, "pass");
  assert.equal((await post(owner, { ...payload, html: "x".repeat(160001) })).status, 400);
});
