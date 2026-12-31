# Das Duell: Quelle zum Einbauen
Nur für den Bau, gehört nicht auf die Seite. Vor dem Zusammenführen in `main` diesen Ordner weglassen.

- `zusatz/98_duell*.js` nach `v518/zusatz/`, `aenderungen/89w_duell.txt` nach `v518/aenderungen/`, `neu644_en.json` nach `v518/`, `tests/duell.js` nach `tests/`
- Change-Log 6.44 in `81_inhalt.txt`: die zwei letzten Sätze aus `neu644_en.json`, beide `wohin: 'spielen'`
- Test: `npm i peer` in einem Ordner, dann `PEER=<Ordner> ./dran.sh node tests/duell.js arbeit/x.html` (34 Prüfungen, etwa 27 s)
- Stellschrauben: `DU` in `98_duell.js` (Zeiten, Münzen, Stärke der letzten Wellen)

## 6.45
- Neu: `zusatz/98_weg.js` (Arena-Screen als Weg), `neu645_en.json`, `tests/weg.js`, Change-Log 6.45 in `aenderungen/81_inhalt.txt`
- Duell: Wellen aus besiegten Gegnern statt Münzen, +30 % XP, Level 20 und eigene Ultra-Form, eigener Boden der Waffenschmiede, Build in der Lobby. `DU.v` ist 2, alte und neue Fassung spielen nicht zusammen
- Tests öffnen Figuren und Team jetzt über `t.aufklappen` und `t.offen` oder `team: true` (`tests/_lib.js`)
