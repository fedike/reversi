'use strict';

const assert = require('assert');
const C = require('../game.js');

// 1. Počiatočná plocha: 4 kamene, čierny má 4 platné ťahy
let b = C.createBoard();
assert.deepStrictEqual(C.countStones(b), { black: 2, white: 2 });
const uvodne = C.validMoves(b, C.BLACK).map((m) => m.r + ',' + m.c).sort();
assert.deepStrictEqual(uvodne, ['2,3', '3,2', '4,5', '5,4']);

// 2. Položenie ťahu preklopí správne kamene
const nb = C.applyMove(b, C.BLACK, 2, 3);
assert(nb, 'platný ťah musí vrátiť novú plochu');
assert.strictEqual(nb[2][3], C.BLACK);
assert.strictEqual(nb[3][3], C.BLACK, 'kameň na 3,3 sa musí preklopiť');
assert.deepStrictEqual(C.countStones(nb), { black: 4, white: 1 });
assert.strictEqual(C.validMoves(nb, C.WHITE).length, 3);

// 3. Neplatný ťah vráti null
assert.strictEqual(C.applyMove(b, C.BLACK, 0, 0), null);
assert.strictEqual(C.applyMove(b, C.BLACK, 3, 3), null, 'obsadené pole nie je ťah');

// 4. Detekcia konca hry na plnej ploche
const plna = Array.from({ length: 8 }, () => new Array(8).fill(C.BLACK));
assert.strictEqual(C.isGameOver(plna), true);
assert.strictEqual(C.isGameOver(b), false);

// 5. Prechod ťahu: biely nemá ťah, čierny áno
const prechod = Array.from({ length: 8 }, () => new Array(8).fill(C.EMPTY));
prechod[0][0] = C.BLACK;
prechod[0][1] = C.WHITE;
assert.strictEqual(C.validMoves(prechod, C.WHITE).length, 0);
assert(C.validMoves(prechod, C.BLACK).length > 0);
assert.strictEqual(C.isGameOver(prechod), false);

// 6. AI vráti platný ťah pre každú obtiažnosť
for (const obt of ['lahka', 'stredna', 'tazka']) {
  const m = C.chooseMove(b, C.BLACK, obt);
  assert(m, 'AI musí nájsť ťah: ' + obt);
  assert(C.getFlips(b, m.r, m.c, C.BLACK).length > 0, 'ťah AI musí niečo preklopiť: ' + obt);
}
assert.strictEqual(C.chooseMove(prechod, C.WHITE, 'tazka'), null, 'bez ťahov vráti null');

// 7. Ťažká obtiažnosť musí stihnúť rozmýšľať v rozumnom čase
const t0 = Date.now();
C.chooseMove(b, C.BLACK, 'tazka');
const trvanie = Date.now() - t0;
assert(trvanie < 5000, 'minimax na úvode nesmie trvať dlho (' + trvanie + ' ms)');

// 8. Kompletná náhodná partia sa ukončí korektne
let partia = C.createBoard();
let hrac = C.BLACK;
let ochrana = 0;
while (!C.isGameOver(partia) && ochrana++ < 200) {
  const tahy = C.validMoves(partia, hrac);
  if (tahy.length === 0) {
    hrac = C.opponent(hrac);
    continue;
  }
  const m = C.chooseMove(partia, hrac, 'stredna');
  partia = C.applyMove(partia, hrac, m.r, m.c);
  hrac = C.opponent(hrac);
}
assert(C.isGameOver(partia), 'partia musí skončiť');
const s = C.countStones(partia);
assert(s.black + s.white > 0 && s.black + s.white <= 64);

// 9. evaluate dá kladné skóre vedúcemu hráčovi
const e = C.evaluate(nb, C.BLACK);
assert(e > C.evaluate(nb, C.WHITE), 'vedúci hráč má lepšie skóre');

// 10. nextPlayer – ťahy sa striedajú, pri nemožnosti ťahu súper preskočí
assert.strictEqual(C.nextPlayer(b, C.BLACK), C.WHITE, 'po čiernom ide biely');
assert.strictEqual(C.nextPlayer(nb, C.BLACK), C.WHITE, 'aj po prvom ťahu ide biely');
assert.strictEqual(C.nextPlayer(nb, C.WHITE), C.BLACK, 'po bielom ide čierny');
assert.strictEqual(C.nextPlayer(prechod, C.BLACK), C.BLACK, 'biely nemá ťah → preskočí, ide znovu čierny');
assert.strictEqual(C.nextPlayer(plna, C.BLACK), null, 'žiadne ťahy → koniec hry (null)');

console.log('Všetky testy prešli ✔  (ťažká AI na úvode: ' + trvanie + ' ms)');
