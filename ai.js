// Fragt die KI über OpenRouter und baut daraus eine Discord-Nachricht (Embed).

import { OpenRouter } from '@openrouter/sdk';
import { EmbedBuilder } from 'discord.js';
import { config } from './config.js';

const openRouter = new OpenRouter({ apiKey: config.openRouterKey });

// prompt        = die Frage
// useWebSearch  = true, wenn die KI im Internet suchen darf
export async function askAI(prompt, useWebSearch) {
  const request = {
    // Erst das Wunschmodell probieren. Ist es überlastet, springt OpenRouter
    // automatisch zum nächsten Modell in der Liste (beide kostenlos).
    models: [config.model, config.fallbackModel],
    messages: [{ role: 'user', content: prompt }],
    maxTokens: 1500,
  };

  if (useWebSearch) {
    request.plugins = [{ id: 'web', maxResults: 5 }];
  }

  let response;
  try {
    response = await openRouter.chat.send({ chatRequest: request });
  } catch (error) {
    throw new Error(explainError(error));
  }

  const message = response.choices[0].message;

  // Antworttext (Discord erlaubt max. 4096 Zeichen)
  let answer = message.content || '–';
  answer = answer.slice(0, 4096);

  // Kosten und Tokens für die Fußzeile
  let cost = 0;
  let tokens = '?';
  if (response.usage) {
    cost = response.usage.cost || 0;
    tokens = response.usage.totalTokens;
  }

  const embed = new EmbedBuilder()
    .setColor(0xf4b942)
    .setDescription(answer)
    // response.model = das Modell, das wirklich geantwortet hat
    .setFooter({ text: `${response.model} · ${tokens} tokens · $${cost.toFixed(6)}` });

  // Quellen hinzufügen (nur bei Websuche vorhanden)
  const sources = getSources(message);
  if (sources.length > 0) {
    embed.addFields({ name: 'Sources', value: sources.join('\n').slice(0, 1024) });
  }

  return embed;
}

// Sucht die Links aus der Antwort heraus, z.B. "1. [Wikipedia](https://...)"
function getSources(message) {
  const lines = [];
  const seenUrls = [];

  for (const annotation of message.annotations || []) {
    if (annotation.type !== 'url_citation') continue;

    const url = annotation.urlCitation.url;
    const title = annotation.urlCitation.title || url;

    if (seenUrls.includes(url)) continue; // doppelte Links überspringen
    seenUrls.push(url);

    lines.push(`${lines.length + 1}. [${title.slice(0, 80)}](${url})`);
    if (lines.length === 8) break; // höchstens 8 Quellen
  }

  return lines;
}

// Macht aus einem OpenRouter-Fehler eine verständliche Meldung.
// Wichtig: Wir geben NICHT das ganze Fehler-Objekt aus, denn darin steckt der API-Key!
function explainError(error) {
  if (error.statusCode === 429) {
    return 'The free AI models are busy right now. Please try again in a minute.';
  }
  if (error.statusCode === 401) {
    return 'The OpenRouter API key is wrong. Check OPENROUTER_API_KEY in the .env file.';
  }
  if (error.statusCode === 402) {
    return 'Your OpenRouter account has no credits left.';
  }

  // Genauere Fehlerbeschreibung vom Anbieter, falls vorhanden
  if (error.error && error.error.metadata && error.error.metadata.raw) {
    return error.error.metadata.raw;
  }
  return error.message;
}
