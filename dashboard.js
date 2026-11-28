// 🦒 Dashboard-Server
// - liefert die Webseite aus dem Ordner "public" aus
// - stellt Daten als JSON bereit (/api/...), die die Webseite dann anzeigt
// Login im Browser: Benutzer und Passwort stehen in config.js (änderbar über die .env)

import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { ChannelType } from 'discord.js';
import { config } from './config.js';
import { getRecentActivity, getActivityTotals, getAllBirthdays } from './database.js';

// Welche Dateien aus "public" gibt es, und welcher Typ sind sie?
const publicFiles = {
  '/': { file: 'index.html', type: 'text/html' },
  '/components.js': { file: 'components.js', type: 'text/javascript' },
  '/style.css': { file: 'style.css', type: 'text/css' },
  '/logo.svg': { file: 'logo.svg', type: 'image/svg+xml' },
};

export function startDashboard(bot) {
  const server = createServer(async (request, response) => {
    // 1. Passwort prüfen
    if (!isLoggedIn(request)) {
      response.writeHead(401, { 'WWW-Authenticate': 'Basic realm="Giraffe Dashboard"' });
      response.end('Please log in');
      return;
    }

    try {
      // 2. Ist es eine Datei aus "public"?
      const publicFile = publicFiles[request.url];
      if (publicFile) {
        const content = await readFile(new URL('./public/' + publicFile.file, import.meta.url));
        response.writeHead(200, { 'Content-Type': publicFile.type + '; charset=utf-8' });
        response.end(content);
        return;
      }

      // 3. Ist es eine API-Anfrage?
      if (request.method === 'GET' && request.url === '/api/status') {
        return sendJson(response, getStatus(bot));
      }
      if (request.method === 'GET' && request.url === '/api/activity') {
        return sendJson(response, getActivity(bot));
      }
      if (request.method === 'GET' && request.url === '/api/birthdays') {
        return sendJson(response, getBirthdays(bot));
      }
      if (request.method === 'GET' && request.url === '/api/channels') {
        return sendJson(response, getTextChannels(bot));
      }
      if (request.method === 'POST' && request.url === '/api/send') {
        const body = await readJson(request);
        return sendJson(response, await sendMessage(bot, body.channelId, body.text));
      }

      // 4. Nichts gefunden
      response.writeHead(404);
      response.end('Not found');
    } catch (error) {
      console.error("Dashboard error:", error.message);
      sendJson(response, { error: error.message }, 500);
    }
  });

  server.listen(config.dashboardPort, () => {
    console.log(`Dashboard: http://localhost:${config.dashboardPort}`);
  });
}

// ---------- Daten für die API ----------

function getStatus(bot) {
  return {
    name: bot.user ? bot.user.tag : 'starting…',
    ping: bot.ws.ping,
    uptimeSeconds: Math.round(process.uptime()),
    servers: bot.guilds.cache.size,
    model: config.model,
  };
}

function getActivity(bot) {
  const rows = getRecentActivity().map(row => ({
    day: row.day,
    channel: getChannelName(bot, row.channel_id),
    messages: row.messages,
    voiceSeconds: row.voice_seconds,
  }));
  return { totals: getActivityTotals(), rows: rows };
}

function getBirthdays(bot) {
  return getAllBirthdays().map(row => {
    const user = bot.users.cache.get(row.user_id);
    return {
      user: user ? user.username : row.user_id,
      day: row.day,
      month: row.month,
    };
  });
}

function getTextChannels(bot) {
  const channels = [];
  for (const guild of bot.guilds.cache.values()) {
    for (const channel of guild.channels.cache.values()) {
      if (channel.type === ChannelType.GuildText) {
        channels.push({ id: channel.id, name: `${guild.name} / #${channel.name}` });
      }
    }
  }
  return channels;
}

async function sendMessage(bot, channelId, text) {
  const channel = bot.channels.cache.get(channelId);
  if (!channel || !text || text.trim() === '') {
    return { ok: false, message: 'Please choose a channel and write a message.' };
  }

  try {
    await channel.send(text.slice(0, 2000)); // Discord-Limit: 2000 Zeichen
    return { ok: true, message: 'Message sent!' };
  } catch (error) {
    return { ok: false, message: error.message };
  }
}

// ---------- Hilfsfunktionen ----------

function getChannelName(bot, channelId) {
  const channel = bot.channels.cache.get(channelId);
  return channel ? '#' + channel.name : channelId;
}

// Prüft Benutzername und Passwort (HTTP "Basic Auth").
function isLoggedIn(request) {
  const login = config.dashboardUser + ':' + config.dashboardPassword;
  const expected = 'Basic ' + Buffer.from(login).toString('base64');
  return request.headers.authorization === expected;
}

function sendJson(response, data, status = 200) {
  response.writeHead(status, { 'Content-Type': 'application/json' });
  response.end(JSON.stringify(data));
}

async function readJson(request) {
  let body = '';
  for await (const chunk of request) {
    body += chunk;
  }
  return JSON.parse(body || '{}');
}
