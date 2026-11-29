# Grafický štýl Hravá hlava

Zrušnosť graficky-styl-hrava-hlava upravuje vzhľad existujúcich HTML hier podľa schválenej hornej lišty hry Prvé písmeno N T K V D. Je určená pre slovenské vzdelávacie hry pre deti vo veku 6–8 rokov.

| Prvok | Čo predpisuje |
|---|---|
| Logo | Originálne SVG logo vľavo od názvu. Zachováva jeho farby a proporcie. Veľkosť je približne 68 px na počítači, 55 px na tablete a 45 px na malej obrazovke. |
| Názov hry | Písmo Trebuchet MS, výrazný rez 900, tmavomodrá #192751, veľkosť 25–35 px. Pod názvom môže byť menší doplnkový text, napríklad N T K V D. |
| Počítadlá | Existujúce počítadlá sa zobrazujú ako jemné pastelové kapsuly. Údaje sa preberajú zo skutočného stavu hry. |
| Prepínače | Existujúce nastavenia sa presúvajú doprava. Prepínače veľké/malé a tlačidlo/písané majú pevné šírky, aby pri prepnutí neposúvali susedné prvky. |
| Zvuk a celá obrazovka | Okrúhle tlačidlá približne 44 × 44 px s kreslenými SVG ikonami. Zvukové tlačidlo patrí do hier, ktoré už majú zvuk. |
| Návod | Tlačidlo je hneď vľavo od celej obrazovky. Otvára zatvárateľné okno s cieľom, pravidlami a ovládaním konkrétnej hry. Rozhranie hra pri tom pokračuje. |
| Nová hra | Tlačidlo s ikonou kruhovej šípky je na stred pod hernou plochou. Používa existujúcu funkciu reštartu. |
| Farby tlačidiel | Ladia s pozadím konkrétnej hry a menia sa spolu s jej existujúcimi farebnými témami. Text má mať kontrast aspoň 4,5 : 1. |

Zrušnosť vymedzuje zároveň rozsah na hornú lištu, názov, logo, návod a tlačidlo Nová hra. Herná plocha, pozadie, obrázky, databáza, pravidlá, animácie, odmeny a nápoveď sa zachovávajú.

Podklady uvedené v zrušnosti
- assets/logo-hrava-hlava-vektor.svg – originálne logo
- assets/horna-lista-a-paticka.html – schválené rozloženie a ikony
- assets/horna-lista-a-paticka.css – presné štýly a pravidlá pre rôzne obrazovky
- assets/ikony-ovladanie.js – vzor ovládania zvuku a celej obrazovky

Pri samostatnej offline hre sa logo vkladá priamo do HTML. Po úprave sa overuje funkčnosť ovládania a pri dostupnom prehliadači aj rozloženie pri rozmeroch 1366 × 768, 1024 × 600 a 768 × 1024, aby lišta ani pätička neprekrývali hernú plochu.
