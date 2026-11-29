# Reversi – Hravá hlava

Samostatná offline HTML hra Reversi (Othello) pre deti, v štýle hornej lišty podľa `AGENTS.md`. Hráč hrá čiernymi kameňmi proti počítaču (biele), jedna herná plocha 8 × 8 je v strede obrazovky na čiernom pozadí so žltou plochou podobne ako referenčná hra.

## Spustenie

Stačí otvoriť `index.html` v prehliadači – hra nepotrebuje žiadny server ani pripojenie (logo je vložené priamo do HTML podľa AGENTS.md).

## Súbory

- `index.html` – rozloženie: horná lišta (Návod vľavo, logo + názov, zvuk a celá obrazovka vpravo), stavový riadok s pastelovými kapsulami, plocha v strede, Nová hra a Pauza pod plochou, pätička, modálne okná Návod a Koniec hry.
- `style.css` – štýly podľa `AGENTS.md`: Trebuchet MS 900 názov v `#192751`, logo 68/55/45 px podľa obrazovky, kruhové 44 × 44 px tlačidlá, pevné šírky prepínača obtiažnosti, pastelové kapsuly počítadiel, kontrast textu ≥ 4,5 : 1.
- `game.js` – čistá logika (pravidlá, preklápanie, skóre, koniec hry, AI s troma obtiažnosťami: Ľahká = náhoda, Stredná = vážené greedy, Ťažká = minimax s alfa-beta orezávaním) + UI časť spustená iba v prehliadači.
- `test/logic.test.js` – testy čistej logiky pre Node.
- `AGENTS.md` – grafický štýl Hravá hlava.

## Funkcie

- kompletné pravidlá reversi, zvýraznené platné ťahy, automatický prechod ťahu, koniec hry s výsledkom,
- počítadlá kapsuly (Biely : Čierny) zo skutočného stavu, červený „Ste na ťahu“, časovač `mm : ss`,
- obtiažnosť počítača (pevné šírky tlačidiel), pauza, nová hra (kruhová šípka pod plochou), návod (zatvárateľné okno, hra pokračuje), zvukové efekty s prepínačom, celá obrazovka,
- responzívne rozloženie overené pre 1366 × 768, 1024 × 600 a 768 × 1024 (lišta ani pätička neprekrývajú plochu).

## Testy

```bash
node --check game.js
node test/logic.test.js
```
