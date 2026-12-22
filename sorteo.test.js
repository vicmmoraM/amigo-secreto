import assert from "node:assert";
import { test } from "node:test";
import { codificar, decodificar, sortear } from "./src/sorteo.js";

const gente = ["Andrea", "Victor", "José", "Ken", "Nicole", "Armando", "Yuris", "Anthony", "Gabriel", "Jimmy"];

test("respeta las parejas fijas y nadie se regala a sí mismo", () => {
  for (let i = 0; i < 2000; i++) {
    const r = sortear(gente, { Armando: "Ken", Nicole: "Jimmy" });
    assert.equal(r.Armando, "Ken");
    assert.equal(r.Nicole, "Jimmy");
    assert.ok(Object.entries(r).every(([de, para]) => de !== para));
    assert.deepEqual(Object.values(r).sort(), [...gente].sort());
  }
});

test("el link se codifica y decodifica con tildes", () => {
  assert.deepEqual(decodificar(codificar("José", "Andrea")), { de: "José", para: "Andrea" });
  assert.equal(decodificar("basura"), null);
});
