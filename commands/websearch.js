// /websearch <question> – KI-Antwort mit Live-Websuche und Quellen

import { SlashCommandBuilder } from 'discord.js';
import { askAI } from '../ai.js';

export const data = new SlashCommandBuilder()
  .setName('websearch')
  .setDescription('Answer with live web search')
  .addStringOption(option =>
    option.setName('question').setDescription('Your question').setRequired(true));

export async function execute(interaction) {
  await interaction.deferReply();

  const question = interaction.options.getString('question');
  const embed = await askAI(question, true);

  await interaction.editReply({ embeds: [embed] });
}
