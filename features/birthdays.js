// Geburtstags-Check: einmal täglich ab 12:00 Uhr.
// - Geburtstagskinder bekommen die Rolle BIRTHDAY_ROLE_ID
// - Alle anderen verlieren sie wieder (also am Tag danach)
// - Optional: Glückwunsch im Kanal BIRTHDAY_CHANNEL_ID

import { config } from '../config.js';
import { getBirthdayUserIds, getSetting, setSetting, today } from '../database.js';

// Wird jede Minute aufgerufen, macht aber nur einmal am Tag wirklich etwas.
// War der Bot um 12 Uhr offline, wird der Check beim nächsten Start nachgeholt.
async function checkBirthdays(bot) {
  const now = new Date();

  // Noch vor 12 Uhr? → später nochmal
  if (now.getHours() < 12) return;

  // Heute schon erledigt? → nichts tun
  if (getSetting('lastBirthdayCheck') === today()) return;
  setSetting('lastBirthdayCheck', today());

  const birthdayUserIds = getBirthdayUserIds(now.getDate(), now.getMonth() + 1);

  for (const guild of bot.guilds.cache.values()) {
    await checkGuild(guild, birthdayUserIds);
  }
}

async function checkGuild(guild, birthdayUserIds) {
  // Alle Mitglieder des Servers laden
  let members;
  try {
    members = await guild.members.fetch();
  } catch (error) {
    console.error(`Could not load members of ${guild.name}:`, error.message);
    return;
  }

  // 1. Rollen verteilen
  const role = guild.roles.cache.get(config.birthdayRoleId);
  if (role) {
    for (const member of members.values()) {
      const hasBirthday = birthdayUserIds.includes(member.id);
      const hasRole = member.roles.cache.has(role.id);

      try {
        if (hasBirthday && !hasRole) await member.roles.add(role);
        if (!hasBirthday && hasRole) await member.roles.remove(role);
      } catch (error) {
        console.error('Could not change birthday role:', error.message);
      }
    }
  }

  // 2. Glückwunsch posten
  const channel = guild.channels.cache.get(config.birthdayChannelId);
  const birthdayKids = birthdayUserIds.filter(userId => members.has(userId));

  if (channel && birthdayKids.length > 0) {
    const mentions = birthdayKids.map(userId => `<@${userId}>`).join(', ');
    try {
      await channel.send(`🎉🦒 Happy Birthday ${mentions}!`);
    } catch (error) {
      console.error('Could not send birthday message:', error.message);
    }
  }
}

export function setupBirthdays(bot) {
  bot.once('clientReady', () => {
    checkBirthdays(bot);                                // direkt beim Start
    setInterval(() => checkBirthdays(bot), 60 * 1000);  // danach jede Minute
  });
}
