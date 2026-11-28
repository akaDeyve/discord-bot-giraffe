// /ai <prompt> – stellt der KI eine Frage

import { SlashCommandBuilder } from 'discord.js';
import { askAI } from '../ai.js';

export const data = new SlashCommandBuilder()
  .setName('ai')
  .setDescription('Ask the AI')
  .addStringOption(option =>
    option.setName('prompt').setDescription('Your question').setRequired(true));

export async function execute(interaction) {
  // Die KI braucht länger als 3 Sekunden → Discord sagen: "Bot denkt nach…"
  await interaction.deferReply();

  const prompt = interaction.options.getString('prompt');
  const embed = await askAI(prompt, false);

  await interaction.editReply({ embeds: [embed] });
}
