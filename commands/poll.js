// /poll <question> <options> [multiselect] – erstellt eine Discord-Umfrage (24 Stunden)

import { SlashCommandBuilder, MessageFlags } from 'discord.js';

export const data = new SlashCommandBuilder()
  .setName('poll')
  .setDescription('Create a poll (24 h)')
  .addStringOption(option =>
    option.setName('question').setDescription('The question').setRequired(true).setMaxLength(300))
  .addStringOption(option =>
    option.setName('options').setDescription('2–10 options, comma-separated').setRequired(true))
  .addBooleanOption(option =>
    option.setName('multiselect').setDescription('Allow multiple answers'));

export async function execute(interaction) {
  const question = interaction.options.getString('question');
  const optionsText = interaction.options.getString('options');
  const multiselect = interaction.options.getBoolean('multiselect') === true;

  // "Pizza, Pasta, Salat" → ["Pizza", "Pasta", "Salat"]
  const options = [];
  for (const part of optionsText.split(',')) {
    const option = part.trim();
    if (option !== '') options.push(option);
  }

  if (options.length < 2 || options.length > 10) {
    // MessageFlags.Ephemeral = nur der User selbst sieht die Nachricht
    await interaction.reply({ content: 'Please give 2–10 options.', flags: MessageFlags.Ephemeral });
    return;
  }

  // Discord erlaubt max. 55 Zeichen pro Antwort
  const answers = options.map(option => ({ text: option.slice(0, 55) }));

  await interaction.reply({
    poll: {
      question: { text: question },
      answers: answers,
      duration: 24, // in Stunden
      allowMultiselect: multiselect,
    },
  });
}
