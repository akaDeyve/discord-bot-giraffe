// /ping – zeigt, wie schnell der Bot mit Discord verbunden ist

import { SlashCommandBuilder } from 'discord.js';

export const data = new SlashCommandBuilder()
  .setName('ping')
  .setDescription('Latency check');

export async function execute(interaction) {
  const ping = interaction.client.ws.ping;
  await interaction.reply(`🏓 Pong! ${ping} ms`);
}
