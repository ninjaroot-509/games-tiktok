// Sumo's existing points, retained for this browser tab and room across rounds
// and refreshes. These are game points, never money or a wallet balance.
export class SumoScorebook {
  constructor({ room = '__default__', storage = null } = {}) {
    this.storage = storage;
    this.key = `sumo-live-points-v1:${room}`;
    this.records = new Map();
    this.lastSaved = '';
    try {
      const saved = JSON.parse(storage?.getItem(this.key) || '[]');
      if (Array.isArray(saved)) for (const record of saved.slice(0, 1000)) this.remember(record, false);
    } catch { /* Storage is optional; live ranking still works in memory. */ }
  }

  remember(player, save = true) {
    if (typeof player?.uniqueId !== 'string' || !player.uniqueId || player.uniqueId.length > 100) return;
    const number = (value, max) => Number.isSafeInteger(value) && value >= 0 ? Math.min(value, max) : 0;
    this.records.set(player.uniqueId, {
      uniqueId: player.uniqueId,
      nickname: String(player.nickname || player.uniqueId).slice(0, 80),
      score: number(player.score, 1000000000), wins: number(player.wins, 1000000), kills: number(player.kills, 1000000),
    });
    if (save) this.save();
  }

  get(uniqueId) { return this.records.get(uniqueId) || { score: 0, wins: 0, kills: 0 }; }

  update(players) {
    for (const player of players.values()) this.remember(player, false);
    this.save();
  }

  top(limit = 5) {
    return [...this.records.values()].sort((a, b) => b.score - a.score || b.wins - a.wins || b.kills - a.kills || a.uniqueId.localeCompare(b.uniqueId)).slice(0, limit);
  }

  save() {
    if (this.records.size > 1000) this.records = new Map(this.top(1000).map(record => [record.uniqueId, record]));
    const serialized = JSON.stringify([...this.records.values()]);
    if (serialized === this.lastSaved) return;
    try { this.storage?.setItem(this.key, serialized); this.lastSaved = serialized; } catch {}
  }
}
