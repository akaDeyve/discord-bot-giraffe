// Gibt neuen Mitgliedern automatisch eine Rolle (AUTO_ROLE_ID in der .env).

import { config } from '../config.js';

export function setupAutoRole(bot) {
  if (!config.autoRoleId) {
    console.log('Auto-role off (set AUTO_ROLE_ID)');
    return;
  }

  bot.on('guildMemberAdd', async member => {
    if (member.user.bot) return;

    try {
      await member.roles.add(config.autoRoleId);
    } catch (error) {
      console.error('Could not give auto-role:', error.message);
    }
  });
}
