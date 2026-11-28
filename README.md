# 🦒 Giraffe Discord Bot

Ein kleiner Discord-Bot mit KI (OpenRouter), Umfragen, Geburtstagen, Statistiken und Web-Dashboard.

## Starten

```
npm install
copy .env.example .env     (Mac/Linux: cp .env.example .env)
```
Dann `.env` ausfüllen (mindestens `DISCORD_TOKEN` und `OPENROUTER_API_KEY`) und:
```
npm start
```

**Voraussetzungen**
- Node.js **22.13 oder neuer**
- Im [Discord Developer Portal](https://discord.com/developers/applications) unter *Bot* den **Server Members Intent** einschalten
- Die Rolle des Bots muss in der Rollenliste **über** den Rollen stehen, die er vergeben soll

## Wo finde ich was?

```
index.js              Startpunkt: verbindet alles und startet den Bot
config.js             Liest die Einstellungen aus der .env
database.js           Alle Datenbank-Funktionen (SQLite)
ai.js                 Fragt die KI über OpenRouter

commands/             Ein Slash-Command pro Datei
  ai.js               /ai <prompt>
  websearch.js        /websearch <question>
  poll.js             /poll <question> <options> [multiselect]
  birthday.js         /birthday set | show | delete
  ping.js             /ping

features/             Läuft im Hintergrund
  activity.js         Zählt Nachrichten + Voice-Zeit pro Kanal (anonym)
  autorole.js         Rolle für neue Mitglieder
  birthdays.js        Täglicher Geburtstags-Check um 12:00

dashboard.js          Webserver fürs Dashboard (JSON-API)
public/               Die Dashboard-Webseite
  index.html          Die Seite selbst
  components.js       Web Components: <bot-status>, <bot-activity>, ...
  style.css           Aussehen
  logo.svg            Das Giraffen-Logo
```

## Einen neuen Command hinzufügen

1. Kopiere `commands/ping.js` zu z.B. `commands/hello.js` und ändere Name + Antwort.
2. In `index.js` oben importieren: `import * as helloCommand from './commands/hello.js';`
3. In die Liste `commands` aufnehmen.
4. Bot neu starten.

## Dashboard

Öffne `http://localhost:3000` und melde dich an:

- Benutzer: `giraffe`
- Passwort: `2490`

Ändern kannst du beides in der `.env` mit `DASH_USER` und `DASH_PASS`.

## Mit Docker starten

```
docker compose up -d
```
Das Dashboard ist dann unter `http://localhost:8081` erreichbar. Logs ansehen: `docker compose logs -f`
