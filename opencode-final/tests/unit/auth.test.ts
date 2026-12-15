import test from "node:test";
import assert from "node:assert/strict";

process.env.AUTH_SECRET = "test-secret";

test("firma y verifica sesión", async () => {
  const auth = await import("../../src/lib/auth.ts");
  const token = auth.firmarSession({ centroId: 1, usuarioId: 2, exp: Math.floor(Date.now()/1000) + 3600 });
  const parsed = auth.verificarSessionToken(token);
  assert.equal(parsed?.centroId, 1);
  assert.equal(parsed?.usuarioId, 2);
});

test("rechaza token manipulado", async () => {
  const auth = await import("../../src/lib/auth.ts");
  const token = auth.firmarSession({ centroId: 1, usuarioId: 2, exp: Math.floor(Date.now()/1000) + 3600 });
  const bad = token.replace(/.$/, (c) => c === "a" ? "b" : "a");
  assert.equal(auth.verificarSessionToken(bad), null);
});

test("hash y verificación de PIN", async () => {
  const pass = await import("../../src/lib/password.ts");
  const hash = pass.hashPin("1234");
  assert.equal(pass.verifyPin("1234", hash), true);
  assert.equal(pass.verifyPin("9999", hash), false);
});
