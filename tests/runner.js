/**
 * Mini ejecutor de tests para el navegador (sin dependencias).
 * Uso: test("nombre", () => { assert.equal(a, b); });  — admite funciones async.
 */
(function (global) {
  "use strict";
  const tests = [];
  let currentGroup = "";

  function describe(name, fn) { currentGroup = name; fn(); currentGroup = ""; }
  function test(name, fn) { tests.push({ name: currentGroup ? `${currentGroup} › ${name}` : name, fn }); }

  const fmt = v => (typeof v === "string" ? JSON.stringify(v) : String(v));
  const assert = {
    ok(value, msg) { if (!value) throw new Error(msg || `Se esperaba un valor verdadero y llegó ${fmt(value)}`); },
    equal(actual, expected, msg) {
      if (actual !== expected) throw new Error(msg || `Esperado ${fmt(expected)}, obtenido ${fmt(actual)}`);
    },
    deepEqual(actual, expected, msg) {
      const a = JSON.stringify(actual), b = JSON.stringify(expected);
      if (a !== b) throw new Error(msg || `Esperado ${b}, obtenido ${a}`);
    },
    match(text, regex, msg) { if (!regex.test(text)) throw new Error(msg || `${fmt(text)} no coincide con ${regex}`); },
    throws(fn, msg) {
      try { fn(); } catch (e) { return; }
      throw new Error(msg || "Se esperaba un error");
    }
  };

  async function run() {
    const out = document.getElementById("results");
    let passed = 0;
    const rows = [];
    for (const t of tests) {
      try {
        await t.fn();
        passed++;
        rows.push(`<li class="pass">✔ ${t.name}</li>`);
      } catch (e) {
        rows.push(`<li class="fail">✘ ${t.name}<pre>${String(e.message).replace(/</g, "&lt;")}</pre></li>`);
        console.error(`✘ ${t.name}\n  ${e.message}`);
      }
    }
    const failed = tests.length - passed;
    const summary = failed ? `FALLARON ${failed} de ${tests.length}` : `OK ${passed}/${tests.length}`;
    document.title = summary;
    out.innerHTML = `<p class="summary ${failed ? "fail" : "pass"}" data-summary="${summary}">${summary}</p><ul>${rows.join("")}</ul>`;
  }

  global.describe = describe;
  global.test = test;
  global.assert = assert;
  global.runTests = run;
})(window);
