// 🦒 Web Components für das Dashboard
//
// Eine Web Component ist ein eigener HTML-Tag, z.B. <bot-status>.
// So funktioniert es:
//   1. Wir schreiben eine Klasse, die von HTMLElement erbt.
//   2. connectedCallback() wird automatisch aufgerufen, sobald der Tag auf der Seite ist.
//   3. customElements.define('bot-status', BotStatus) verbindet Tag und Klasse.

// ---------- Hilfsfunktionen ----------

// Holt JSON-Daten vom Server, z.B. getJson('/api/status')
async function getJson(url) {
  const response = await fetch(url);
  return response.json();
}

// Macht Text sicher für HTML (z.B. wenn ein Kanalname "<" enthält)
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = String(text);
  return div.innerHTML;
}

// 3725 Sekunden → "1h 2m"
function formatDuration(seconds) {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  return `${hours}h ${minutes}m`;
}

// Baut eine Tabelle: headers = ['A', 'B'], rows = [['1', '2'], ['3', '4']]
function makeTable(headers, rows) {
  let html = '<table><tr>';
  for (const header of headers) {
    html += `<th>${header}</th>`;
  }
  html += '</tr>';

  for (const row of rows) {
    html += '<tr>';
    for (const cell of row) {
      html += `<td>${escapeHtml(cell)}</td>`;
    }
    html += '</tr>';
  }

  return html + '</table>';
}

// ---------- <bot-status> ----------

class BotStatus extends HTMLElement {
  connectedCallback() {
    this.load();
    setInterval(() => this.load(), 10000); // alle 10 Sekunden aktualisieren
  }

  async load() {
    const status = await getJson('/api/status');

    this.innerHTML = `
      <h2>Status</h2>
      ${makeTable(
        ['Bot', 'Ping', 'Uptime', 'Servers', 'Model'],
        [[status.name, status.ping + ' ms', formatDuration(status.uptimeSeconds), status.servers, status.model]],
      )}
    `;
  }
}

// ---------- <bot-activity> ----------

class BotActivity extends HTMLElement {
  async connectedCallback() {
    const activity = await getJson('/api/activity');
    const totalMessages = activity.totals.messages || 0;
    const totalVoice = activity.totals.voiceSeconds || 0;

    const rows = activity.rows.map(row => [
      row.day,
      row.channel,
      row.messages,
      formatDuration(row.voiceSeconds),
    ]);

    this.innerHTML = `
      <h2>Statistics (last 14 days)</h2>
      <p>All-time: ${totalMessages} messages · ${formatDuration(totalVoice)} voice</p>
      ${makeTable(['Day', 'Channel', 'Messages', 'Voice'], rows)}
    `;
  }
}

// ---------- <bot-birthdays> ----------

class BotBirthdays extends HTMLElement {
  async connectedCallback() {
    const birthdays = await getJson('/api/birthdays');

    const rows = birthdays.map(birthday => [
      birthday.user,
      `${birthday.day}.${birthday.month}.`,
    ]);

    this.innerHTML = `
      <h2>Birthdays</h2>
      ${makeTable(['User', 'Date'], rows)}
    `;
  }
}

// ---------- <bot-send-message> ----------

class BotSendMessage extends HTMLElement {
  async connectedCallback() {
    const channels = await getJson('/api/channels');

    let options = '';
    for (const channel of channels) {
      options += `<option value="${channel.id}">${escapeHtml(channel.name)}</option>`;
    }

    this.innerHTML = `
      <h2>Send message as bot</h2>
      <form>
        <select name="channel">${options}</select>
        <textarea name="text" rows="4" maxlength="2000" required></textarea>
        <button>Send</button>
        <p class="result"></p>
      </form>
    `;

    const form = this.querySelector('form');
    form.addEventListener('submit', event => this.send(event));
  }

  async send(event) {
    event.preventDefault(); // Seite nicht neu laden

    const channelSelect = this.querySelector('select');
    const textField = this.querySelector('textarea');
    const resultText = this.querySelector('.result');

    const response = await fetch('/api/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        channelId: channelSelect.value,
        text: textField.value,
      }),
    });
    const result = await response.json();

    if (result.ok) {
      resultText.textContent = '✅ ' + result.message;
      textField.value = ''; // Textfeld leeren
    } else {
      resultText.textContent = '❌ ' + result.message;
    }
  }
}

// ---------- Tags registrieren ----------

customElements.define('bot-status', BotStatus);
customElements.define('bot-activity', BotActivity);
customElements.define('bot-birthdays', BotBirthdays);
customElements.define('bot-send-message', BotSendMessage);
