// Alles, was mit der Datenbank zu tun hat.
// Wir nutzen SQLite, das in Node.js schon eingebaut ist (kein Extra-Paket nötig).

import { DatabaseSync } from 'node:sqlite';
import { config } from './config.js';

const db = new DatabaseSync(config.databaseFile);

// Tabellen anlegen (nur beim ersten Start, danach existieren sie schon).
db.exec(`
  CREATE TABLE IF NOT EXISTS activity (
    day           TEXT,
    channel_id    TEXT,
    messages      INTEGER DEFAULT 0,
    voice_seconds INTEGER DEFAULT 0,
    PRIMARY KEY (day, channel_id)
  );

  CREATE TABLE IF NOT EXISTS birthdays (
    user_id TEXT PRIMARY KEY,
    day     INTEGER,
    month   INTEGER
  );

  CREATE TABLE IF NOT EXISTS settings (
    key   TEXT PRIMARY KEY,
    value TEXT
  );
`);

// Heutiges Datum als Text, z.B. "2026-11-28".
export function today() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

// ---------- Aktivität (anonym: nur Kanal-IDs, keine User-IDs) ----------

// Sorgt dafür, dass es für heute + diesen Kanal eine Zeile gibt.
function ensureActivityRow(channelId) {
  db.prepare('INSERT OR IGNORE INTO activity (day, channel_id) VALUES (?, ?)').run(today(), channelId);
}

export function countMessage(channelId) {
  ensureActivityRow(channelId);
  db.prepare('UPDATE activity SET messages = messages + 1 WHERE day = ? AND channel_id = ?').run(today(), channelId);
}

export function addVoiceSeconds(channelId, seconds) {
  ensureActivityRow(channelId);
  db.prepare('UPDATE activity SET voice_seconds = voice_seconds + ? WHERE day = ? AND channel_id = ?').run(seconds, today(), channelId);
}

// Aktivität der letzten 14 Tage
export function getRecentActivity() {
  return db.prepare(`
    SELECT * FROM activity
    WHERE day >= date('now', '-14 days')
    ORDER BY day DESC, messages DESC
  `).all();
}

// Summe aller Zeiten
export function getActivityTotals() {
  return db.prepare('SELECT SUM(messages) AS messages, SUM(voice_seconds) AS voiceSeconds FROM activity').get();
}

// ---------- Geburtstage ----------

export function saveBirthday(userId, day, month) {
  db.prepare('INSERT OR REPLACE INTO birthdays (user_id, day, month) VALUES (?, ?, ?)').run(userId, day, month);
}

export function getBirthday(userId) {
  return db.prepare('SELECT * FROM birthdays WHERE user_id = ?').get(userId);
}

export function deleteBirthday(userId) {
  db.prepare('DELETE FROM birthdays WHERE user_id = ?').run(userId);
}

export function getAllBirthdays() {
  return db.prepare('SELECT * FROM birthdays ORDER BY month, day').all();
}

// Gibt eine Liste von User-IDs zurück, die an diesem Tag Geburtstag haben.
export function getBirthdayUserIds(day, month) {
  const rows = db.prepare('SELECT user_id FROM birthdays WHERE day = ? AND month = ?').all(day, month);
  return rows.map(row => row.user_id);
}

// ---------- Einstellungen (kleiner Notizzettel für den Bot) ----------

export function getSetting(key) {
  const row = db.prepare('SELECT value FROM settings WHERE key = ?').get(key);
  if (row) return row.value;
  return null;
}

export function setSetting(key, value) {
  db.prepare('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)').run(key, value);
}
