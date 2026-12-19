# GasBuddy

Kraftstoffpreise pro Tankstelle in den USA und Kanada über GasBuddy

## Installation

1. Öffnen Sie in Gladys **Integrationen** und dann den Store für externe Integrationen.
2. Suchen Sie **GasBuddy** und klicken Sie auf **Installieren**.
3. Warten Sie, bis der Container gestartet ist: Die Integration erscheint in der Liste.

## Konfiguration

Die Integration liest die öffentliche GasBuddy-Website (Cloud, ohne Konto und ohne API-Schlüssel). Sie funktioniert nur für Tankstellen in den **USA** und in **Kanada**.

- **Tankstellen-IDs**: die GasBuddy-IDs der zu verfolgenden Tankstellen, durch Kommas getrennt (höchstens 10). Um eine ID zu finden, geben Sie in der Aktion **Tankstellen finden** eine Postleitzahl oder eine Stadt ein: Die IDs erscheinen unter der Schaltfläche. Die ID ist auch die Zahl am Ende der Adresse einer Tankstellenseite auf gasbuddy.com.
- **Aktualisierungsintervall**: wie oft die Preise gelesen werden, in Sekunden (mindestens 15 Minuten).

Die Schaltfläche **Preise jetzt aktualisieren** liest sofort alle Tankstellen.

## Verwendung

Öffnen Sie den Tab **Erkennung** und fügen Sie die Tankstellen hinzu: Jede wird zu einem Gerät mit vier schreibgeschützten Preisen (Normal, Mittelklasse, Super Plus, Diesel). Ein Kraftstoff, den die Tankstelle nicht führt, bleibt leer. Die Preise sind in Dollar (USD oder CAD), pro US-Gallone in den USA und pro Liter in Kanada; der Verlauf wird gespeichert.

## Szenen und Dashboards

- **Auslöser** _Kraftstoffpreis geändert_: wird ausgelöst, wenn ein Preis vom vorherigen Wert abweicht. Filter nach Tankstelle und Kraftstoff; die Szene erhält Tankstellenname, Kraftstoff, neuen und vorherigen Preis.
- **Aktion** _Kraftstoffpreise aktualisieren_: liest sofort alle Tankstellen (liefert die Anzahl aktualisierter Tankstellen).
- **Aktion** _Günstigste Tankstelle finden_: liefert für einen Kraftstoff, ob eine Tankstelle gefunden wurde, ihren Namen und ihren Preis.
- **Widget** _Kraftstoffpreise_: die verfolgten Tankstellen für einen Kraftstoff (in den Widget-Einstellungen wählbar), günstigste zuerst, mit Aktualisierungsschaltfläche.

Die Aktualisierungsaktion und die Widget-Schaltfläche lösen _Kraftstoffpreis geändert_ nicht aus: nur das regelmäßige Lesen tut das.

## Hilfe

Fragen oder Probleme? Fragen Sie im [Gladys-Community-Forum](https://community.gladysassistant.com) oder eröffnen Sie ein Issue im [GitHub-Repository](https://github.com/gboulvin/gladys-gasbuddy/issues). GasBuddy hat keine öffentliche API: Ändert sich die Website, kann das Lesen bis zu einem Update der Integration aussetzen.
