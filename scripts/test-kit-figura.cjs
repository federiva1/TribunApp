// node --test scripts/test-kit-figura.cjs
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { kits } = require('../data/campanas/kits.json');
const { modelos } = require('../js/campanas-camisetas.js');

// Las palabras de las mangas y el pecho se dibujan con los contornos que carga la web.
const contexto = vm.createContext({window:{}});
for (const nombre of ['kit-letras-racing', 'kit-figura']) {
  vm.runInContext(fs.readFileSync(require.resolve('../js/' + nombre + '.js'), 'utf8'), contexto);
}
const { kitFiguraSVG } = contexto.window;

test('La colección conserva los 90 frentes y cada dibujo resuelve sus propios recortes y estampas', () => {
  const vistos = new Set(), frentes = new Map();
  for (const [id, modelo] of Object.entries(modelos)) {
    for (const solo of [false, true]) {
      const svg = kitFiguraSVG(kits[id], { solo, ancho:128 });
      const propios = new Set();
      assert.doesNotMatch(svg, /NaN|undefined|Infinity/, id);
      for (const [, clave] of svg.matchAll(/\bid="([^"]+)"/g)) {
        assert.ok(!vistos.has(clave), id + ' repite ' + clave);
        vistos.add(clave);
        propios.add(clave);
      }
      for (const [, clave] of svg.matchAll(/(?:url\(#|href="#)([^)"]+)/g)) {
        assert.ok(propios.has(clave), id + ' referencia ' + clave);
      }
      if (solo) {
        assert.match(svg, /viewBox="0 0 64 52" width="128" height="104"/, id);
        assert.doesNotMatch(svg, /id="kf\d+s"|M17\.5,62/, id);
        const frente = svg.replace(/\bkf\d+/g, 'kf');
        if (frentes.has(frente)) assert.equal(frentes.get(frente), modelo.id, id);
        frentes.set(frente, modelo.id);
      } else {
        assert.match(svg, /viewBox="0 0 64 84" width="128" height="168"/, id);
        assert.match(svg, /M17\.5,62/, id);
      }
    }
  }
  assert.equal(Object.keys(modelos).length, 95);
  assert.equal(frentes.size, 90);
});

test('Una camiseta bloqueada es una silueta independiente del modelo y sin recursos externos', () => {
  const bloqueada = { bloqueada:true, titulo:'A & B "pendiente"' };
  const svg = kitFiguraSVG(null, bloqueada);
  assert.equal(kitFiguraSVG(kits['racing-2001-titular'], bloqueada), svg);
  assert.match(svg, /aria-label="A &amp; B &quot;pendiente&quot;"/);
  assert.match(svg, /fill="currentColor"/);
  assert.doesNotMatch(svg, /<image|<use|<text|<defs|href=/);
});

test('La vista de camiseta sola permite reutilizar el mismo dibujo y omite los elementos del pantalón', () => {
  const kit = kits['argentinosjuniors-2001'];
  const svg = kitFiguraSVG(kit, { solo:true, grupo:'bicho' });
  const otra = kitFiguraSVG(kit, { solo:true, referencia:'bicho' });
  assert.match(svg, /<g id="bicho">/);
  assert.match(otra, /viewBox="0 0 64 52".*<use href="#bicho"/);
  assert.equal((svg.match(/<image /g) || []).length, 1);
  assert.doesNotMatch(otra, /<image|<path|<defs/);
});
