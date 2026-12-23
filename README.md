# Die Fallkartei · Website

Produktwebsite der iPhone-App „Die Fallkartei“ (privates, nicht-kommerzielles Fanprojekt), zugleich Support-, Datenschutz- und Impressumsseite der App.

- `index.html` – Produktseite mit Support-Bereich (`#support`)
- `datenschutz.html`, `impressum.html` – Rechtstexte (URLs unverändert)
- `style.css` – gemeinsames Stylesheet, statisch und ohne externe Ressourcen
- `assets/` – App-Icon, Blacky-Grafik (`blacky.svg`), optimierte App-Ansichten und Hintergrund (WebP), Vorschaubild für soziale Netze, App-Store-Badge
- `sitemap.xml` – die drei kanonischen Seiten für die Google Search Console
- `google2511f2463d007632.html` – Google-Verifizierungsdatei, unverändert lassen und nicht in die Sitemap aufnehmen

Kein Build-Prozess, kein JavaScript, keine externen Schriften, kein Tracking. Alle Pfade sind relativ und funktionieren unter `/fallkartei-info/`.

## Rechtstexte pflegen

Datenschutzerklärung und Impressum werden im iOS-Projekt mit `scripts/build-website.py` erzeugt. Dieser Generator schreibt dort in einen eigenen `website`-Ordner. Bei Änderungen an den Rechtstexten nur die betroffenen Inhalte abgleichen und hier in `datenschutz.html` bzw. `impressum.html` übernehmen. Den erzeugten Ordner nicht pauschal über diese Produktwebsite kopieren, sonst gehen Gestaltung, Navigation und die Sprungmarken verloren.
