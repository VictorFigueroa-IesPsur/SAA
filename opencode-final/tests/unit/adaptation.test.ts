import test from "node:test";
import assert from "node:assert/strict";

import { simplifyText, textToGlosses } from "../../src/lib/lexi.ts";

test("simplifyText no trunca contenido largo", () => {
  const input = Array.from({ length: 12 }, (_, i) => `Esta es la frase número ${i + 1} con contenido educativo importante`).join(". ") + ".";
  const out = simplifyText(input);
  assert.ok(out.texto.length > 100);
  assert.ok(out.pasos.length >= 6);
  assert.ok(out.palabrasOriginales > 20);
});

test("simplifyText devuelve vacío para texto vacío", () => {
  const out = simplifyText("   ");
  assert.equal(out.texto, "");
  assert.deepEqual(out.ideasClave, []);
});

test("textToGlosses detecta palabras conocidas", () => {
  const signos = [
    { id: 1, centro_id: null, palabra_clave: "hola", glosa_lse: "HOLA", categoria: "saludo", configuracion_manual: "", ubicacion_espacial: "", movimiento: "", expresion_facial: "", url_foto: "", url_video: "" },
    { id: 2, centro_id: null, palabra_clave: "gracias", glosa_lse: "GRACIAS", categoria: "saludo", configuracion_manual: "", ubicacion_espacial: "", movimiento: "", expresion_facial: "", url_foto: "", url_video: "" },
  ] as any;
  const out = textToGlosses("hola", signos);
  assert.deepEqual(out.map((x) => x.glosa), ["HOLA"]);
  const out2 = textToGlosses("gracias", signos);
  assert.deepEqual(out2.map((x) => x.glosa), ["GRACIAS"]);
});
