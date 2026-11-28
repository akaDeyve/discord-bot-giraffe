// 🦒 Giraffe – Startpunkt des Bots
// Starten mit: npm start

import { Client, GatewayIntentBits, MessageFlags } from 'discord.js';
import { config } from './config.js';

// Commands (jede Datei im Ordner "commands" ist ein Slash-Command)
import * as aiCommand from './commands/ai.js';
import * as websearchCommand from './commands/websearch.js';
import * as pollCommand from './commands/poll.js';
import * as birthdayCommand from './commands/birthday.js';
import * as pingCommand from './commands/ping.js';

// Features (laufen im Hintergrund)
import { setupActivityTracking } from './features/activity.js';
import { setupAutoRole } from './features/autorole.js';
import { setupBirthdays } from './features/birthdays.js';
import { startDashboard } from './dashboard.js';

const commands = [aiCommand, websearchCommand, pollCommand, birthdayCommand, pingCommand];

// Der Bot sagt Discord, welche Ereignisse er empfangen möchte ("Intents").
const bot = new Client({
  intents: [
    GatewayIntentBits.Guilds,           // Server und Kanäle
    GatewayIntentBits.GuildMessages,    // Nachrichten (zum Zählen)
    GatewayIntentBits.GuildMembers,     // Mitglieder (für Rollen) – im Developer Portal aktivieren!
    GatewayIntentBits.GuildVoiceStates, // Voice-Chat (zum Zeit-Messen)
  ],
});

// Wenn der Bot bereit ist: Slash-Commands bei Discord anmelden.
bot.once('clientReady', async () => {
  console.log(`🦒 ${bot.user.tag} is online`);

  const commandData = commands.map(command => command.data.toJSON());

  if (config.guildId) {
    // Nur auf einem Server → erscheint sofort
    const guild = bot.guilds.cache.get(config.guildId);
    await guild.commands.set(commandData);
  } else {
    // Auf allen Servern → kann ein paar Minuten dauern
    await bot.application.commands.set(commandData);
  }

  console.log(`Registered ${commandData.length} commands`);
});

// Wenn jemand einen Slash-Command benutzt:
bot.on('interactionCreate', async interaction => {
  if (!interaction.isChatInputCommand()) return;

  // Passenden Command anhand des Namens finden
  const command = commands.find(c => c.data.name === interaction.commandName);
  if (!command) return;

  try {
    await command.execute(interaction);
  } catch (error) {
    // Nur die Meldung ausgeben – das ganze Fehler-Objekt könnte geheime Daten enthalten.
    console.error(`/${interaction.commandName} failed:`, error.message);
    const text = '❌ Something went wrong: ' + error.message.slice(0, 300);

    // Hat der Bot schon geantwortet? Dann die Antwort ändern, sonst neu antworten.
    // .catch(console.error) verhindert, dass der Bot abstürzt, falls auch das fehlschlägt.
    if (interaction.deferred || interaction.replied) {
      await interaction.editReply(text).catch(console.error);
    } else {
      await interaction.reply({ content: text, flags: MessageFlags.Ephemeral }).catch(console.error);
    }
  }
});

// Hintergrund-Features einschalten
setupActivityTracking(bot);
setupAutoRole(bot);
setupBirthdays(bot);
startDashboard(bot);

// Los geht's!
bot.login(config.discordToken);
