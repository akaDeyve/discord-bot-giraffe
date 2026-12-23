<p align="center">
  <img src="public/logo.svg" width="120" alt="Giraffe logo">
</p>

<h1 align="center">Giraffe Discord Bot</h1>

## Tech stack

![Node.js 22.13+](https://img.shields.io/badge/Node.js-22.13%2B-339933?logo=nodedotjs&logoColor=white)
![discord.js 14](https://img.shields.io/badge/discord.js-14-5865F2?logo=discord&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-003B57?logo=sqlite&logoColor=white)
![OpenRouter](https://img.shields.io/badge/OpenRouter-SDK-6467F2)
![Docker](https://img.shields.io/badge/Docker-2496ED?logo=docker&logoColor=white)

## Version

**0.1.0**

## Description

A small Discord bot for AI answers (`/ai`, `/websearch`), polls (`/poll`) and birthdays
(`/birthday`). It gives new members a role and counts messages and voice time per channel,
without user IDs. A web dashboard shows status, activity and birthdays and sends messages.

> **Warning:** set your own `DASH_USER` and `DASH_PASS`. The dashboard uses Basic Auth over
> plain HTTP, so keep it on localhost or behind a TLS reverse proxy.

License: [MIT](LICENSE)

## Screenshots

<p align="center">
  <img src="docs/screenshot.png" width="640" alt="Giraffe web dashboard with status, statistics and birthdays">
  <br><sub>Web dashboard with demo data</sub>
</p>

## Quick start

You need Node.js **22.13+**, the **Server Members Intent** enabled in the
[Discord Developer Portal](https://discord.com/developers/applications), and the bot's role placed
above the roles it should assign.

1. Run `npm install`.
2. Copy `.env.example` to `.env` and set `DISCORD_TOKEN`, `OPENROUTER_API_KEY`, `DASH_USER` and `DASH_PASS`.
3. Run `npm start` and open the dashboard at `http://localhost:3000`.

With Docker: `docker compose up -d`, dashboard at `http://localhost:8081`.

## Options

Set in `.env`:

| Variable | Purpose |
| --- | --- |
| `DISCORD_TOKEN` | Bot token (required) |
| `OPENROUTER_API_KEY` | OpenRouter key (required) |
| `DASH_USER` / `DASH_PASS` | Dashboard login, always set both |
| `DASH_PORT` | Dashboard port (default `3000`) |
| `MODEL` / `FALLBACK_MODEL` | AI model and fallback if it is overloaded |
| `GUILD_ID` | Register slash commands instantly in one server |
| `BIRTHDAY_ROLE_ID` / `BIRTHDAY_CHANNEL_ID` | Birthday role and channel |
| `AUTO_ROLE_ID` | Role for new members |
| `DB_PATH` | SQLite file (default `giraffe.db`) |

## Code structure

```mermaid
flowchart LR
    index["index.js<br/>entry point"] --> commands["commands/<br/>ai · websearch · poll · birthday · ping"]
    index --> features["features/<br/>activity · autorole · birthdays"]
    index --> dashboard["dashboard.js<br/>web server + JSON API"]
    commands --> ai["ai.js<br/>OpenRouter"]
    commands --> db[("database.js<br/>SQLite")]
    features --> db
    dashboard --> db
    dashboard --> public["public/<br/>dashboard page"]
```

`config.js` reads the settings from `.env`.
