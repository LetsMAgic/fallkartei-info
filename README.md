# Die Fallkartei · Website

Produktwebsite der iPhone-App „Die Fallkartei“ (privates, nicht-kommerzielles Fanprojekt), zugleich Support-, Datenschutz- und Impressumsseite der App.

- `index.html` – Produktseite mit Support-Bereich (`#support`)
- `datenschutz.html`, `impressum.html` – Rechtstexte (URLs unverändert)
- `style.css` – gemeinsames Stylesheet, statisch und ohne externe Ressourcen
- `assets/` – App-Icon, Blacky-Grafik (`blacky.svg`), optimierte App-Ansichten und Hintergrund (WebP), Vorschaubild für soziale Netze, App-Store-Badge
- `sitemap.xml` – die kanonischen Seiten für die Google Search Console
- `google2511f2463d007632.html` – Google-Verifizierungsdatei, unverändert lassen und nicht in die Sitemap aufnehmen

Kein Build-Prozess, keine externen Schriften, kein Tracking. Alle Pfade sind relativ und funktionieren unter `/fallkartei-info/` und unter `https://fallkartei.de/`.

## Rechtstexte pflegen

Datenschutzerklärung und Impressum werden im iOS-Projekt mit `scripts/build-website.py` erzeugt. Dieser Generator schreibt dort in einen eigenen `website`-Ordner. Bei Änderungen an den Rechtstexten nur die betroffenen Inhalte abgleichen und hier in `datenschutz.html` bzw. `impressum.html` übernehmen. Den erzeugten Ordner nicht pauschal über diese Produktwebsite kopieren, sonst gehen Gestaltung, Navigation und die Sprungmarken verloren.

## Neuigkeiten pflegen

- Für jede Veröffentlichung einen stabilen Ordner in `neuigkeiten/` mit eigener index.html anlegen. Überschrift, Datum, Seitentitel, Beschreibung, Canonical, Open Graph und Twitter aktualisieren. Nur tatsächlich verfügbare Funktionen als veröffentlicht kennzeichnen.
- Eintrag oben in der Übersicht ergänzen. Kategorien sind Updates, Ankündigungen, Hinter den Kulissen und Saisonales. Für Updates Plattform und Versionsnummer angeben. Die zwei jüngsten Meldungen auf der Startseite unter #neuigkeiten mit kurzen eigenen Texten zeigen. Die Navigation führt zum Abschnitt, „Alle Neuigkeiten“ zum vollständigen Archiv.
- Unter `neuigkeiten/feed.xml` ein neues item oben ergänzen. GUID und Link sind dauerhaft die vollständige Beitragsadresse. Datum nur mit belegter Uhrzeit als RFC 822 pubDate. Bestehende GUIDs nicht ändern. Der Feed benötigt keine Anmeldung.
- Beitragsadresse zur Sitemap hinzufügen. Keine Entwürfe oder Feed-URL in die Sitemap. WhatsApp bleibt ein gewöhnlicher externer Link auf der Startseite und im Archiv. Keine externen Einbettungen oder automatischen Abrufe. Für größere Meldungen im Kanal ein eigenes Titelbild im Stil des Startmotivs und einen kurzen, auch ohne Bild verständlichen Text verwenden.

## Spurensuche und Zufallsakte

Die Hauptnavigation führt zu den Startseitenabschnitten `#spurensuche` und `#empfehlungen`. Dort öffnen sich die Werkzeuge in aufklappbaren Karten. Erst beim Öffnen werden die jeweiligen Skripte und im Fall der Suche der Katalog geladen. Die eigenständigen Seiten `spurensuche.html` und `zufallsfolge.html` bleiben für direkte Links, Suchmaschinen und die Fußzeile erhalten. Nach Änderungen an den Karten die Einbettungen über das Redaktionswerkzeug synchronisieren. Die Werkzeuge verwenden lokale Skripte in `assets/mitmachen`. Hinweise werden weder versendet noch dauerhaft gespeichert. Ohne JavaScript bleiben drei Hörtipps und der Hinweis auf die App sichtbar.

Die Spurensuche verwendet einen statischen Katalog. Bei neuen Folgen den Index über die lokalen Redaktionswerkzeuge neu erzeugen, die Vorschläge und Rückfragen gegen die Swift-Referenz prüfen und nur die generierten Suchdaten übernehmen. Keine Profile, privaten Handlungshinweise, Originalbeschreibungen, Cover, Tondateien oder Testergebnisse in die Website kopieren.

Die Zufallsakte enthält im HTML die verfügbaren Hauptfolgen mit bestätigter Laufzeit. Vor einem Update Nummern, Titel, Laufzeiten, Quellen und Verfügbarkeit im lokalen iOS-Katalog abgleichen. Das Werkzeug in der Redaktion aktualisiert ausschließlich die Zahl und die drei Datenfelder. Keine künftigen oder lediglich angekündigten Folgen aufnehmen.
