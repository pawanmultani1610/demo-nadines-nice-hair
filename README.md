# Nadine's Nice Hair – Demo-Website

Unverbindlicher **Demo-Entwurf** einer einseitigen Website für Nadine's Nice Hair (Friseursalon) in Neulußheim. **Keine** offizielle Website des Betriebs.

**Live-Vorschau:** https://pawanmultani1610.github.io/demo-nadines-nice-hair/

## Design
Boutique-Salon in Tiefgrün und Messing: Playfair Display + DM Sans, Bogenfenster-Bildrahmen, grüner Duoton-Hero.

- Cinematic Hero mit Ken-Burns-Zoom, Letterbox-Intro, Filmkorn und Vignette
- Preloader, Split-Text-Headlines, Scroll-Reveals und Parallax (GSAP + ScrollTrigger), Smooth Scroll (Lenis)
- Animierter Bewertungszähler, Marquee-Band
- Wochenplan mit Hervorhebung des heutigen Tages und Live-Status (Europe/Berlin)
- Mobile Anruf-Leiste; `prefers-reduced-motion` wird respektiert (keine Animationen, alle Inhalte sichtbar)
- Sprachumschalter DE / EN / IT / TR (clientseitig, ohne Übersetzungs-API)
- Preisliste aus `SITE_CONFIG` („Preis auf Anfrage“ als Platzhalter)
- Google-Bewertungen: echte Note + Anzahl, „Bewertung schreiben“ & „Alle Bewertungen auf Google“
- Schwebender WhatsApp-Button – **Platzhalter**, da nur Festnetznummer bekannt
- Termin-Demo in 3 Schritten (Leistung → Tag → Uhrzeit) mit Übergabe an WhatsApp/Telefon, Platz für Calendly/Planity-Widget
- Gutschein-Bereich (Platzhalter)
- Link zur echten Online-Buchung bei Planity
- Foto-Slots für echte Bilder des Betriebs

## Fakten (öffentlich recherchiert)
- Adresse: Altlußheimer Straße 19, 68809 Neulußheim
- Telefon: 06205 33727
- Google-Bewertung: 4,7 (15 Bewertungen, Stand Dezember 2026)
- Öffnungszeiten: laut Google-Profil
- Quellen: Google-Maps-Eintrag, Planity, Verzeichniseinträge

Keine erfundenen Preise, Bewertungen oder Teamnamen. Mit „Platzhalter“ markierte Inhalte (Impressum, Datenschutz, ggf. Leistungen/Preise) müssen vom Inhaber ergänzt werden.

## Bildnachweise (IMAGE-LICENSES)
Alle Fotos sind **gemeinfreie Symbolbilder** unter [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/deed.de) – gefunden über [Openverse](https://openverse.org) (Filter: CC0 / Public Domain) bzw. [Wikimedia Commons](https://commons.wikimedia.org). Sie liegen lokal in `assets/` (kein Hotlinking). Es sind **keine Aufnahmen des Betriebs**; die Quellbilder sind teils nur ~1000 px breit und wurden für den Hero hochskaliert.

| Datei | Titel | Urheber | Lizenz | Quelle |
|---|---|---|---|---|
| `assets/hero.jpg` | ohne Titel | unbekannt (rawpixel, gemeinfrei) | CC0 1.0 (Public Domain Dedication) | https://www.rawpixel.com/image/5945436/free-public-domain-cc0-photo |
| `assets/g1.jpg` | Hair Curls | Markus Spiske | CC0 1.0 (Public Domain Dedication) | https://stocksnap.io/photo/hair-curls-R6CKAMVOMZ |
| `assets/g2.jpg` | Woman Girl | Alex Suprun | CC0 1.0 (Public Domain Dedication) | https://stocksnap.io/photo/woman-girl-4BG0M37XLV |
| `assets/g3.jpg` | Hair Cut | Candace McDaniel | CC0 1.0 (Public Domain Dedication) | https://stocksnap.io/photo/hair-cut-ASMG0XOU6M |

## Anpassen
Am Anfang der `index.html` steht ein `SITE_CONFIG`-Block (WhatsApp-Nummer, E-Mail, Google-Place-ID, Buchungs-Widget, Instagram-Posts, Fotos, Preisliste). Übersetzungen (EN/IT/TR) liegen in `assets/i18n.js`.

## SEO & Recht
- `noindex,nofollow` auf allen Seiten und `robots.txt` mit `Disallow: /` – solange es ein Demo ist (Anleitung zum Freischalten in `robots.txt`).
- Title/Description, Open Graph, `LocalBusiness`-JSON-LD (Name, Adresse, Telefon, Koordinaten, Öffnungszeiten), `sitemap.xml`.
- `impressum.html` und `datenschutz.html` sind **Vorlagen, keine Rechtsberatung** – Felder in [eckigen Klammern] ausfüllen und prüfen lassen.

## Technik
Statisches HTML/CSS/JS, keine Build-Schritte. Externe Ressourcen: Google Fonts, GSAP 3.12.5 + ScrollTrigger und Lenis über jsDelivr, OpenStreetMap-Karte.
