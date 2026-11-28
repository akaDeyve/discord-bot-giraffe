// Alle Einstellungen an einem Ort.
// Die Werte kommen aus der Datei ".env" (Vorlage: ".env.example").

// Liest die .env-Datei ein. Wenn es keine gibt, ist das auch okay.
try {
  process.loadEnvFile();
} catch {
  console.log('Hinweis: Keine .env-Datei gefunden.');
}

export const config = {
  // Pflicht
  discordToken: process.env.DISCORD_TOKEN,
  openRouterKey: process.env.OPENROUTER_API_KEY,

  // KI-Modell (kostenlos)
  model: process.env.MODEL || 'nvidia/nemotron-3.5-super-vl:free',
  // Ersatz, falls das Modell überlastet ist (wählt automatisch ein anderes freies Modell)
  fallbackModel: process.env.FALLBACK_MODEL || 'openrouter/free',

  // Optional: Server-ID, damit Slash-Commands sofort erscheinen
  guildId: process.env.GUILD_ID,

  // Optional: Rollen und Kanäle
  birthdayRoleId: process.env.BIRTHDAY_ROLE_ID,
  birthdayChannelId: process.env.BIRTHDAY_CHANNEL_ID,
  autoRoleId: process.env.AUTO_ROLE_ID,

  // Dashboard-Login
  dashboardPort: process.env.DASH_PORT || 3000,
  dashboardUser: process.env.DASH_USER || 'giraffe',
  dashboardPassword: process.env.DASH_PASS || '2490',

  // Datenbank-Datei
  databaseFile: process.env.DB_PATH || 'giraffe.db',
};
