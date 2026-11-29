'use strict';

/* ============================================================
   Čistá logika hry Reversi – beží aj v Node (na testy).
   ============================================================ */

const ReversiCore = (function () {
  const SIZE = 8;
  const EMPTY = 0;
  const BLACK = 1;
  const WHITE = 2;

  const DIRS = [
    [-1, -1], [-1, 0], [-1, 1],
    [0, -1],           [0, 1],
    [1, -1],  [1, 0],  [1, 1]
  ];

  const WEIGHTS = [
    [120, -20, 20,  5,  5, 20, -20, 120],
    [-20, -40, -5, -5, -5, -5, -40, -20],
    [ 20,  -5, 15,  3,  3, 15,  -5,  20],
    [  5,  -5,  3,  3,  3,  3,  -5,   5],
    [  5,  -5,  3,  3,  3,  3,  -5,   5],
    [ 20,  -5, 15,  3,  3, 15,  -5,  20],
    [-20, -40, -5, -5, -5, -5, -40, -20],
    [120, -20, 20,  5,  5, 20, -20, 120]
  ];

  function opponent(player) {
    return player === BLACK ? WHITE : BLACK;
  }

  function inBounds(r, c) {
    return r >= 0 && r < SIZE && c >= 0 && c < SIZE;
  }

  function createBoard() {
    const board = Array.from({ length: SIZE }, () => new Array(SIZE).fill(EMPTY));
    board[3][3] = WHITE;
    board[4][4] = WHITE;
    board[3][4] = BLACK;
    board[4][3] = BLACK;
    return board;
  }

  function cloneBoard(board) {
    return board.map((row) => row.slice());
  }

  function getFlips(board, r, c, player) {
    if (!inBounds(r, c) || board[r][c] !== EMPTY) return [];
    const opp = opponent(player);
    const flips = [];
    for (const [dr, dc] of DIRS) {
      const line = [];
      let rr = r + dr;
      let cc = c + dc;
      while (inBounds(rr, cc) && board[rr][cc] === opp) {
        line.push([rr, cc]);
        rr += dr;
        cc += dc;
      }
      if (line.length > 0 && inBounds(rr, cc) && board[rr][cc] === player) {
        for (const cell of line) flips.push(cell);
      }
    }
    return flips;
  }

  function validMoves(board, player) {
    const moves = [];
    for (let r = 0; r < SIZE; r++) {
      for (let c = 0; c < SIZE; c++) {
        const flips = getFlips(board, r, c, player);
        if (flips.length > 0) moves.push({ r, c, flips });
      }
    }
    return moves;
  }

  function applyMove(board, player, r, c) {
    const flips = getFlips(board, r, c, player);
    if (flips.length === 0) return null;
    const next = cloneBoard(board);
    next[r][c] = player;
    for (const [fr, fc] of flips) next[fr][fc] = player;
    return next;
  }

  function countStones(board) {
    let black = 0;
    let white = 0;
    for (const row of board) {
      for (const v of row) {
        if (v === BLACK) black++;
        else if (v === WHITE) white++;
      }
    }
    return { black, white };
  }

  function isGameOver(board) {
    return validMoves(board, BLACK).length === 0 && validMoves(board, WHITE).length === 0;
  }

  // Kto ide ďalší po ťahu hráča `current`: súper, ak má ťah; ak súper nemá ťah,
  // ide znovu `current` (preskočenie ťahu); null = koniec hry.
  function nextPlayer(board, current) {
    const dalsi = opponent(current);
    if (validMoves(board, dalsi).length > 0) return dalsi;
    if (validMoves(board, current).length > 0) return current;
    return null;
  }

  function evaluate(board, player) {
    if (isGameOver(board)) {
      const { black, white } = countStones(board);
      const diff = player === BLACK ? black - white : white - black;
      if (diff > 0) return 100000 + diff;
      if (diff < 0) return -100000 + diff;
      return 0;
    }
    const opp = opponent(player);
    let score = 0;
    for (let r = 0; r < SIZE; r++) {
      for (let c = 0; c < SIZE; c++) {
        const v = board[r][c];
        if (v === player) score += WEIGHTS[r][c];
        else if (v === opp) score -= WEIGHTS[r][c];
      }
    }
    score += 10 * (validMoves(board, player).length - validMoves(board, opp).length);
    return score;
  }

  function minimax(board, depth, alpha, beta, player, current) {
    if (isGameOver(board)) return evaluate(board, player);
    if (depth === 0) return evaluate(board, player);
    const moves = validMoves(board, current);
    if (moves.length === 0) {
      return minimax(board, depth - 1, alpha, beta, player, opponent(current));
    }
    if (current === player) {
      let best = -Infinity;
      for (const m of moves) {
        const next = applyMove(board, current, m.r, m.c);
        best = Math.max(best, minimax(next, depth - 1, alpha, beta, player, opponent(current)));
        alpha = Math.max(alpha, best);
        if (beta <= alpha) break;
      }
      return best;
    }
    let best = Infinity;
    for (const m of moves) {
      const next = applyMove(board, current, m.r, m.c);
      best = Math.min(best, minimax(next, depth - 1, alpha, beta, player, opponent(current)));
      beta = Math.min(beta, best);
      if (beta <= alpha) break;
    }
    return best;
  }

  function chooseMove(board, player, difficulty, rng) {
    const rand = rng || Math.random;
    const moves = validMoves(board, player);
    if (moves.length === 0) return null;

    if (difficulty === 'lahka') {
      return moves[Math.floor(rand() * moves.length)];
    }

    if (difficulty === 'stredna') {
      let bestScore = -Infinity;
      let best = [];
      for (const m of moves) {
        const next = applyMove(board, player, m.r, m.c);
        let score = WEIGHTS[m.r][m.c] * 2 + m.flips.length * 4;
        score += 8 * (validMoves(next, player).length - validMoves(next, opponent(player)).length);
        if (bestScore < score) {
          bestScore = score;
          best = [m];
        } else if (bestScore === score) {
          best.push(m);
        }
      }
      return best[Math.floor(rand() * best.length)];
    }

    // tazka – minimax s alfa-beta orezávaním, hĺbka podľa počtu ťahov
    const depth = moves.length <= 4 ? 8 : moves.length <= 10 ? 6 : 5;
    let bestScore = -Infinity;
    let best = [];
    for (const m of moves) {
      const next = applyMove(board, player, m.r, m.c);
      const score = minimax(next, depth - 1, -Infinity, Infinity, player, opponent(player));
      if (score > bestScore) {
        bestScore = score;
        best = [m];
      } else if (score === bestScore) {
        best.push(m);
      }
    }
    return best[Math.floor(rand() * best.length)];
  }

  return {
    SIZE, EMPTY, BLACK, WHITE,
    DIRS, WEIGHTS,
    opponent, inBounds,
    createBoard, cloneBoard,
    getFlips, validMoves, applyMove,
    countStones, isGameOver, nextPlayer,
    evaluate, minimax, chooseMove
  };
})();

if (typeof module !== 'undefined' && module.exports) {
  module.exports = ReversiCore;
}

/* ============================================================
   UI časť – spustí sa iba v prehliadači.
   ============================================================ */

if (typeof window !== 'undefined' && typeof document !== 'undefined') {
  (function () {
    const {
      SIZE, EMPTY, BLACK, WHITE,
      createBoard, getFlips, validMoves, applyMove,
      countStones, isGameOver, nextPlayer, chooseMove, opponent
    } = ReversiCore;

    const HRAC = BLACK;
    const POCITAC = WHITE;

    let board = createBoard();
    let naTahu = HRAC;
    let obtiaznost = 'stredna';
    let pauza = false;
    let koniec = false;
    let zvukZapnuty = true;
    let sekundy = 0;
    let poslednyTah = null;

    const $ = (id) => document.getElementById(id);
    const stavEl = $('stav-tahu');
    const casEl = $('cas');

    /* ---------- zvuk (WebAudio) ---------- */

    let audioCtx = null;

    function audio() {
      if (!audioCtx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        audioCtx = new AC();
      }
      if (audioCtx.state === 'suspended') audioCtx.resume();
      return audioCtx;
    }

    function ton(frekvencia, trvanie, typ, hlasitost, zaciatok) {
      if (!zvukZapnuty) return;
      const a = audio();
      if (!a) return;
      try {
        const o = a.createOscillator();
        const g = a.createGain();
        o.type = typ || 'square';
        o.frequency.value = frekvencia;
        const t = a.currentTime + (zaciatok || 0);
        g.gain.setValueAtTime(hlasitost || 0.08, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + trvanie);
        o.connect(g);
        g.connect(a.destination);
        o.start(t);
        o.stop(t + trvanie + 0.03);
      } catch (e) { /* zvuk nie je kritický */ }
    }

    function zvukTah() {
      ton(240, 0.09, 'square', 0.08);
      ton(480, 0.07, 'sine', 0.06, 0.05);
    }

    function zvukZlyTah() {
      ton(130, 0.18, 'sawtooth', 0.07);
    }

    function zvukVyhra() {
      [523, 659, 784, 1047].forEach((f, i) => ton(f, 0.16, 'sine', 0.09, i * 0.12));
    }

    function zvukPrehra() {
      [392, 330, 262, 196].forEach((f, i) => ton(f, 0.18, 'triangle', 0.09, i * 0.14));
    }

    /* ---------- stavový riadok ---------- */

    function zobrazStav(text, trieda) {
      stavEl.textContent = text;
      stavEl.className = 'stav-tahu' + (trieda ? ' ' + trieda : '');
    }

    function zobrazCas() {
      const mm = String(Math.floor(sekundy / 60)).padStart(2, '0');
      const ss = String(sekundy % 60).padStart(2, '0');
      casEl.textContent = mm + ' : ' + ss;
    }

    /* ---------- vykreslenie plochy ---------- */

    function render() {
      const plocha = $('plocha');
      plocha.innerHTML = '';
      const tahy = (!koniec && !pauza && naTahu === HRAC) ? validMoves(board, HRAC) : [];
      const tahMap = new Map(tahy.map((m) => [m.r + ',' + m.c, true]));

      for (let r = 0; r < SIZE; r++) {
        for (let c = 0; c < SIZE; c++) {
          const bunka = document.createElement('button');
          bunka.type = 'button';
          bunka.className = 'bunka';
          bunka.setAttribute('role', 'gridcell');
          const v = board[r][c];
          if (v !== EMPTY) {
            const kamen = document.createElement('span');
            kamen.className = 'kamen ' + (v === BLACK ? 'c' : 'b');
            if (poslednyTah) {
              if (poslednyTah.r === r && poslednyTah.c === c) {
                kamen.classList.add('novy');
                bunka.classList.add('posledny');
              } else if (poslednyTah.flips.some((f) => f[0] === r && f[1] === c)) {
                kamen.classList.add('prehodeny');
              }
            }
            bunka.appendChild(kamen);
            bunka.setAttribute('aria-label',
              'Riadok ' + (r + 1) + ', stĺpec ' + (c + 1) + ', ' + (v === BLACK ? 'čierny' : 'biely') + ' kameň');
          } else if (tahMap.has(r + ',' + c)) {
            bunka.classList.add('hint');
            bunka.setAttribute('aria-label', 'Riadok ' + (r + 1) + ', stĺpec ' + (c + 1) + ', platný ťah');
          } else {
            bunka.setAttribute('aria-label', 'Riadok ' + (r + 1) + ', stĺpec ' + (c + 1) + ', prázdne pole');
          }
          bunka.addEventListener('click', () => klik(r, c));
          plocha.appendChild(bunka);
        }
      }

      const s = countStones(board);
      $('skore-b').textContent = s.white;
      $('skore-c').textContent = s.black;
      $('skore-pomer').textContent = s.white + ' : ' + s.black;
    }

    /* ---------- priebeh hry ---------- */

    function klik(r, c) {
      if (koniec || pauza || naTahu !== HRAC) return;
      const flips = getFlips(board, r, c, HRAC);
      if (flips.length === 0) {
        zvukZlyTah();
        return;
      }
      board = applyMove(board, HRAC, r, c);
      poslednyTah = { r, c, flips };
      zvukTah();
      render();
      const dalsi = nextPlayer(board, HRAC);
      if (dalsi === null) { ukonciHru(); return; }
      naTahu = dalsi;
      if (dalsi === POCITAC) {
        zobrazStav('Počítač hrá…', '');
        setTimeout(tahPocitaca, 450);
      } else {
        zobrazStav('Počítač nemá kam ťahať – ste na ťahu', 'cervena');
      }
    }

    function tahPocitaca() {
      if (koniec) return;
      if (pauza) {
        setTimeout(tahPocitaca, 300);
        return;
      }
      const tah = chooseMove(board, POCITAC, obtiaznost);
      if (!tah) {
        const dalsi = nextPlayer(board, POCITAC);
        if (dalsi === null) { ukonciHru(); return; }
        naTahu = dalsi;
        zobrazStav('Počítač nemá kam ťahať – ste na ťahu', 'cervena');
        render();
        return;
      }
      board = applyMove(board, POCITAC, tah.r, tah.c);
      poslednyTah = { r: tah.r, c: tah.c, flips: tah.flips };
      zvukTah();
      render();
      const dalsi = nextPlayer(board, POCITAC);
      if (dalsi === null) { ukonciHru(); return; }
      naTahu = dalsi;
      if (dalsi === HRAC) {
        zobrazStav('Ste na ťahu', 'cervena');
      } else {
        zobrazStav('Nemáte kam ťahať – hrá počítač', '');
        setTimeout(tahPocitaca, 800);
      }
    }

    function ukonciHru() {
      koniec = true;
      naTahu = EMPTY;
      const s = countStones(board);
      zobrazStav('Koniec hry', '');
      const vysledok = $('vysledok-text');
      if (s.black > s.white) {
        vysledok.textContent = 'Vyhrali ste!';
        zvukVyhra();
      } else if (s.white > s.black) {
        vysledok.textContent = 'Vyhral počítač!';
        zvukPrehra();
      } else {
        vysledok.textContent = 'Remíza!';
        zvukTah();
      }
      $('vysledok-skore').textContent = 'Biely ' + s.white + ' : ' + s.black + ' Čierny';
      $('modal-koniec').hidden = false;
      render();
    }

    function novaHra() {
      board = createBoard();
      naTahu = HRAC;
      pauza = false;
      koniec = false;
      sekundy = 0;
      poslednyTah = null;
      $('btn-pauza').textContent = 'Pauza';
      $('modal-koniec').hidden = true;
      zobrazCas();
      zobrazStav('Ste na ťahu', 'cervena');
      render();
    }

    /* ---------- ovládacie prvky ---------- */

    $('plocha').addEventListener('click', function () { audio(); });

    $('btn-nova-hra').addEventListener('click', novaHra);
    $('btn-koniec-nova-hra').addEventListener('click', novaHra);

    $('btn-pauza').addEventListener('click', function () {
      if (koniec) return;
      pauza = !pauza;
      this.textContent = pauza ? 'Pokračovať' : 'Pauza';
      if (pauza) {
        zobrazStav('Pauza', '');
      } else if (naTahu === HRAC) {
        zobrazStav('Ste na ťahu', 'cervena');
      } else {
        zobrazStav('Počítač hrá…', '');
      }
      render();
    });

    document.querySelectorAll('.prepinac-volba').forEach((btn) => {
      btn.addEventListener('click', function () {
        obtiaznost = this.dataset.obtiaznost;
        document.querySelectorAll('.prepinac-volba').forEach((b) => {
          b.classList.toggle('aktivna', b === this);
        });
      });
    });

    $('btn-zvuk').addEventListener('click', function () {
      zvukZapnuty = !zvukZapnuty;
      this.setAttribute('aria-pressed', String(zvukZapnuty));
      this.querySelector('.ikona-zvuk-on').hidden = !zvukZapnuty;
      this.querySelector('.ikona-zvuk-off').hidden = zvukZapnuty;
      if (zvukZapnuty) zvukTah();
    });

    $('btn-cela-obrazovka').addEventListener('click', function () {
      if (document.fullscreenElement) {
        document.exitFullscreen();
      } else if (document.documentElement.requestFullscreen) {
        document.documentElement.requestFullscreen();
      }
    });

    document.addEventListener('fullscreenchange', function () {
      const fs = !!document.fullscreenElement;
      $('btn-cela-obrazovka').querySelector('.ikona-fs-on').hidden = fs;
      $('btn-cela-obrazovka').querySelector('.ikona-fs-off').hidden = !fs;
    });

    $('btn-navod').addEventListener('click', function () {
      $('modal-navod').hidden = false;
    });

    $('btn-zavriet-navod').addEventListener('click', function () {
      $('modal-navod').hidden = true;
    });

    $('modal-navod').addEventListener('click', function (e) {
      if (e.target === this) this.hidden = true;
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        $('modal-navod').hidden = true;
      }
    });

    /* ---------- časovač ---------- */

    setInterval(function () {
      if (!pauza && !koniec) {
        sekundy++;
        zobrazCas();
      }
    }, 1000);

    /* ---------- štart ---------- */

    zobrazCas();
    zobrazStav('Ste na ťahu', 'cervena');
    render();
  })();
}
