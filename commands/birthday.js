// /birthday set | show | delete – den eigenen Geburtstag verwalten

import { SlashCommandBuilder, MessageFlags } from 'discord.js';
import { saveBirthday, getBirthday, deleteBirthday } from '../database.js';

export const data = new SlashCommandBuilder()
  .setName('birthday')
  .setDescription('Manage your birthday')
  .addSubcommand(sub => sub
    .setName('set')
    .setDescription('Set your birthday')
    .addIntegerOption(option =>
      option.setName('day').setDescription('Day (1–31)').setRequired(true).setMinValue(1).setMaxValue(31))
    .addIntegerOption(option =>
      option.setName('month').setDescription('Month (1–12)').setRequired(true).setMinValue(1).setMaxValue(12)))
  .addSubcommand(sub => sub
    .setName('show')
    .setDescription('Show your birthday'))
  .addSubcommand(sub => sub
    .setName('delete')
    .setDescription('Delete your birthday'));

export async function execute(interaction) {
  const subcommand = interaction.options.getSubcommand();
  const userId = interaction.user.id;

  if (subcommand === 'set') {
    const day = interaction.options.getInteger('day');
    const month = interaction.options.getInteger('month');

    if (!isValidDate(day, month)) {
      await reply(interaction, 'That date does not exist.');
      return;
    }

    saveBirthday(userId, day, month);
    await reply(interaction, `🎂 Saved: ${day}.${month}.`);
  }

  if (subcommand === 'show') {
    const birthday = getBirthday(userId);
    if (birthday) {
      await reply(interaction, `🎂 Your birthday: ${birthday.day}.${birthday.month}.`);
    } else {
      await reply(interaction, 'Not set yet. Use `/birthday set`.');
    }
  }

  if (subcommand === 'delete') {
    deleteBirthday(userId);
    await reply(interaction, '🗑️ Deleted.');
  }
}

// Gibt es den Tag in diesem Monat? (z.B. 31.4. gibt es nicht)
// Wir nehmen das Schaltjahr 2024, damit der 29.2. erlaubt ist.
function isValidDate(day, month) {
  const daysInMonth = new Date(2024, month, 0).getDate();
  return day <= daysInMonth;
}

// Antwort, die nur der User selbst sieht
async function reply(interaction, text) {
  await interaction.reply({ content: text, flags: MessageFlags.Ephemeral });
}
