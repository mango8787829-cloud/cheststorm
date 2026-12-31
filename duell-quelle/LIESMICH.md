# Das Duell: Quelle zum Einbauen
Nur für den Bau, gehört nicht auf die Seite. Vor dem Zusammenführen in `main` diesen Ordner weglassen.

- `zusatz/98_duell*.js` nach `v518/zusatz/`, `aenderungen/89w_duell.txt` nach `v518/aenderungen/`, `neu644_en.json` nach `v518/`, `tests/duell.js` nach `tests/`
- Change-Log 6.44 in `81_inhalt.txt`: die zwei letzten Sätze aus `neu644_en.json`, beide `wohin: 'spielen'`
- Test: `npm i peer` in einem Ordner, dann `PEER=<Ordner> ./dran.sh node tests/duell.js arbeit/x.html` (34 Prüfungen, etwa 27 s)
- Stellschrauben: `DU` in `98_duell.js` (Zeiten, Münzen, Stärke der letzten Wellen)
