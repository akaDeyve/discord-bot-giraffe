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

Start: copy `.env.example` to `.env`, fill it in, then run `npm install` and `npm start`
(or `docker compose up -d`).

> **Warning:** set your own `DASH_USER` and `DASH_PASS`. The dashboard uses Basic Auth over
> plain HTTP, so keep it on localhost or behind a TLS reverse proxy.

License: [MIT](LICENSE)

## Screenshots

<p align="center">
  <img src="docs/screenshot.png" width="640" alt="Giraffe web dashboard with status, statistics and birthdays">
  <br><sub>Web dashboard with demo data</sub>
</p>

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
