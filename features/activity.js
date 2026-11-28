// Zählt Nachrichten und Voice-Zeit pro Kanal.
// Anonym: In der Datenbank landen nur Kanal-IDs und Zahlen, keine User-IDs.

import { countMessage, addVoiceSeconds } from '../database.js';

// Wer sitzt gerade im Voice-Chat? Wird nur im Arbeitsspeicher gehalten.
// Beispiel: { "123456": { channelId: "987", joinedAt: 1764320000000 } }
const voiceSessions = {};

function startVoiceSession(userId, channelId) {
  voiceSessions[userId] = { channelId: channelId, joinedAt: Date.now() };
}

// Rechnet aus, wie lange jemand im Kanal war, und speichert die Sekunden.
function endVoiceSession(userId) {
  const session = voiceSessions[userId];
  if (!session) return;

  const seconds = Math.round((Date.now() - session.joinedAt) / 1000);
  addVoiceSeconds(session.channelId, seconds);
  delete voiceSessions[userId];
}

// Speichert alle laufenden Sitzungen und startet sie direkt neu.
// So geht bei einem Absturz höchstens ein paar Minuten Voice-Zeit verloren.
function saveAllVoiceSessions() {
  for (const userId in voiceSessions) {
    const channelId = voiceSessions[userId].channelId;
    endVoiceSession(userId);
    startVoiceSession(userId, channelId);
  }
}

export function setupActivityTracking(bot) {
  // Neue Nachricht → +1 für den Kanal
  bot.on('messageCreate', message => {
    if (message.author.bot) return;  // Bots nicht mitzählen
    if (!message.guild) return;      // Privatnachrichten nicht mitzählen
    countMessage(message.channelId);
  });

  // Jemand betritt, verlässt oder wechselt einen Voice-Kanal
  bot.on('voiceStateUpdate', (oldState, newState) => {
    if (newState.member && newState.member.user.bot) return;

    // Kanal gleich geblieben (z.B. nur stummgeschaltet) → nichts tun
    if (oldState.channelId === newState.channelId) return;

    const userId = newState.id;
    endVoiceSession(userId); // alten Kanal beenden (falls vorhanden)

    if (newState.channelId) {
      startVoiceSession(userId, newState.channelId); // neuen Kanal starten
    }
  });

  // Beim Start: Leute, die schon im Voice-Chat sitzen, ab jetzt mitzählen
  bot.once('clientReady', () => {
    for (const guild of bot.guilds.cache.values()) {
      for (const voiceState of guild.voiceStates.cache.values()) {
        const isBot = voiceState.member && voiceState.member.user.bot;
        if (voiceState.channelId && !isBot) {
          startVoiceSession(voiceState.id, voiceState.channelId);
        }
      }
    }
  });

  // Alle 10 Minuten zwischenspeichern
  setInterval(saveAllVoiceSessions, 10 * 60 * 1000);

  // Beim Beenden (Strg+C) alles speichern
  process.on('SIGINT', () => {
    saveAllVoiceSessions();
    process.exit();
  });
  process.on('SIGTERM', () => {
    saveAllVoiceSessions();
    process.exit();
  });
}
