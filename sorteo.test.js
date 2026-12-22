import assert from "node:assert";
import { test } from "node:test";
import { codificar, decodificar, sortear } from "./src/sorteo.js";

const gente = Array.from({ length: 10 }, (_, i) => `Persona ${i + 1}`);

test("respeta las parejas fijas y nadie se regala a sí mismo", () => {
  for (let i = 0; i < 2000; i++) {
    const r = sortear(gente, { "Persona 1": "Persona 2", "Persona 3": "Persona 4" });
    assert.equal(r["Persona 1"], "Persona 2");
    assert.equal(r["Persona 3"], "Persona 4");
    assert.ok(Object.entries(r).every(([de, para]) => de !== para));
    assert.deepEqual(Object.values(r).sort(), [...gente].sort());
  }
});

test("el link se codifica y decodifica con tildes", () => {
  assert.deepEqual(decodificar(codificar("Ñandú", "Zoë")), { de: "Ñandú", para: "Zoë" });
  assert.equal(decodificar("basura"), null);
});
