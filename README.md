# Vertriebsverwaltung

Eine einfache, responsive Web-App auf Basis von **HTML, CSS und JavaScript**. Sie kann direkt als GitHub-Repository veröffentlicht und mit GitHub Pages gehostet werden.

## Starten

1. Alle Dateien in ein neues GitHub-Repository hochladen.
2. In GitHub unter **Settings → Pages** als Quelle `Deploy from a branch` wählen.
3. Branch `main`, Ordner `/ (root)` auswählen und speichern.
4. Nach dem Deployment die angezeigte GitHub-Pages-Adresse öffnen.

Alternativ `index.html` lokal im Browser öffnen.

## Funktionen

- Vertriebler anlegen, bearbeiten und löschen
- Anwerber zuordnen und Anwerbungsdatum erfassen
- Mentorstatus und Onboarding-Stufe automatisch berechnen; Mentoren werden ausdrücklich gekennzeichnet
- Mentorstruktur nach Anwerber anzeigen
- Provisionswerte zentral ändern
- Provisionspositionen und Zahlungsstatus verwalten
- Abrechnung drucken bzw. als PDF speichern
- JSON-Backup exportieren und wieder einspielen

## Aus der Excel-Datei übernommene Regeln

Die Web-App bildet die erkennbaren Formeln der Datei `Vertriebsoftware Excel.xlsm` nach:

- Mentor: Person wird ausdrücklich als Mentor in der App geführt; das bildet den Spaltenkopf in der Excel-Tabelle `Mentorübersicht` nach.
- Mentorstatus: Der Anwerber ist Mentor.
- Anwerbungen: Anzahl der Personen, die diese Person angeworben hat.
- Stufe Onboarding: Stufe 2 ab mindestens zwei Anwerbungen, sonst Stufe 1.
- Onboarding: Ja ab zwei Anwerbungen.
- Wenn die angeworbene Person Mentor ist, werden die Werte aus der Excel-Tabelle `Variable Werte` angesetzt: 600 € Differenzprovision und 400 € Provision für den zukünftigen Vertriebler.
- 500 € eigene Provision, wenn `Anwerbung für Mentor selbst` markiert ist und der Anwerber Mentor ist.

**Bitte vor produktiver Abrechnung prüfen:** Die Excel-Formeln und Spaltenbezeichnungen sind teilweise nicht ganz eindeutig. Insbesondere die tatsächliche Empfängerlogik der 600-€- und 400-€-Positionen sollte fachlich bestätigt werden. Die Web-App zeigt die Empfänger transparent an und ist als erste funktionsfähige Umsetzung gedacht.

## Datenspeicherung / wichtige Grenze

Diese erste Version speichert die Daten im `localStorage` des jeweiligen Browsers. Das bedeutet:
- Daten bleiben auf demselben Gerät und im selben Browser erhalten.
- Es gibt **keine automatische Synchronisierung** zwischen PC und Smartphone.
- Browserdaten löschen kann lokale Daten entfernen. Deshalb regelmäßig JSON-Backups erstellen.

Für mehrere Benutzer oder geräteübergreifende Synchronisierung muss eine Datenbank wie Supabase ergänzt werden. GitHub Pages selbst ist nur Hosting und keine Datenbank.

## Sicherheit

Dies ist ein Prototyp ohne Benutzerverwaltung, Rollen, Login oder Serverzugriffsschutz. Keine sensiblen personenbezogenen Daten oder echten Abrechnungen öffentlich in einer GitHub-Pages-Instanz speichern. Für den produktiven Einsatz ist ein geschütztes Backend mit Authentifizierung und Datenbank erforderlich.
