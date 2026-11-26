import { randomUUID } from 'node:crypto';
import { DEFAULT_CONFIG, BOOST_STEPS, RULES, validateConfig, validateAudioSettings } from './config.js';
import { parseSelection } from './parser.js';
import { createFunDraw } from './draw.js';
import { settleVirtualTicket, NUMBER_PRIZES, MIN_MATCHES } from './payout.js';

export class LuckyLiveRoundController {
  constructor({ room, mode = 'live', now = Date.now, emit = () => {}, draw = createFunDraw, config = {} }) {
    this.room = room; this.mode = mode; this.now = now; this.emit = emit; this.draw = draw;
    this.config = validateConfig(config); this.roundNumber = 0; this.revision = 0;
    this.phase = 'WAITING'; this.paused = false; this.seen = new Map(); this.leaders = new Map();
    this.users = new Map(); this.history = []; this.announcement = ''; this.error = null;
    this.audioSettings = null;
    this.previousResult = null;
    this.startRound();
  }

  startRound(immediate = false) {
    this.roundId = randomUUID(); this.roundNumber++; this.tickets = new Map(); this.lockedTickets = [];
    this.feed = []; this.result = null; this.drawData = null; this.revealedCount = 0;
    this.bettingClosesAt = null; this.roundTiming = null;
    this.renderFinished = false;
    this.roundStartedAt = this.transitionAnchor ?? this.now(); this.error = null;
    if (immediate) this.openBetting();
    else this.transition('WAITING', this.config.waitingDuration);
    this.publish('next-round', { roundId: this.roundId });
  }

  openBetting() {
    this.roundTiming = { bettingDuration: this.config.bettingDuration, boostDuration: this.config.boostDuration };
    this.bettingClosesAt = (this.transitionAnchor ?? this.now()) + this.roundTiming.bettingDuration * 1000;
    this.transition('BETTING', this.roundTiming.bettingDuration - this.roundTiming.boostDuration);
  }

  previousResultView() {
    if (!this.previousResult) return null;
    const remainingMs = Math.max(0, this.previousResult.expiresAt - (this.paused ? this.pausedAt : this.now()));
    return remainingMs > 0 ? { ...this.previousResult, remainingMs } : null;
  }

  publish(event, payload = {}) {
    this.revision++;
    this.emit(`lucky:${event}`, { roundId: this.roundId, room: this.room, mode: this.mode, revision: this.revision, ...payload });
  }

  transition(phase, seconds) {
    this.phase = phase; this.phaseStartedAt = this.transitionAnchor ?? this.now(); this.deadline = seconds == null ? null : this.phaseStartedAt + seconds * 1000;
    this.publish('round-state', { snapshot: this.snapshot() });
  }

  tick() {
    if (this.paused || this.error) return;
    const time = this.now();
    if (this.phase === 'DRAWING') {
      const first = this.config.revealSpeed * 2 * 1000;
      const interval = (this.config.revealSpeed * 4 + this.config.delaySpeed) * 1000;
      const count = Math.min(RULES.drawCount, Math.max(0, Math.floor((time - this.phaseStartedAt - first) / interval) + 1));
      while (this.revealedCount < count) {
        const index = this.revealedCount++;
        this.publish('draw-event', { index, number: this.drawData.numbers[index], bonus: this.drawData.bonus.includes(this.drawData.numbers[index]) });
      }
      if (time - this.phaseStartedAt >= this.drawDurationMs) this.finishDraw();
    }
    this.syncBoundary();
    this.publish('countdown', { phase: this.phase, paused: false, remainingMs: this.remainingMs(), revealedCount: this.revealedCount, previousResultRemainingMs: this.previousResultView()?.remainingMs ?? 0 });
  }

  advance(at = null) {
    if (this.paused || this.error) return;
    this.transitionAnchor = at;
    try { switch (this.phase) {
      case 'WAITING': this.openBetting(); break;
      case 'BETTING': this.transition('BOOST', this.roundTiming.boostDuration); break;
      case 'BOOST': this.lock(); break;
      case 'LOCKED': this.beginDraw(); break;
      case 'DRAWING': this.finishDraw(); break;
      case 'RESULT': this.transition('NEXT_ROUND', this.config.nextRoundDelay); break;
      case 'NEXT_ROUND': this.startRound(); break;
    } } finally { this.transitionAnchor = null; }
  }

  syncBoundary() {
    // Expired rounds cannot accept events just because the interval callback ran late.
    let transitions = 0;
    while (!this.paused && !this.error && this.deadline != null && this.now() >= this.deadline && transitions++ < 100) this.advance(this.deadline);
  }

  remainingMs() {
    if (this.phase === 'DRAWING') return 0; // Drawing follows animation completion, not a visible countdown.
    const deadline = ['BETTING', 'BOOST'].includes(this.phase) ? this.bettingClosesAt : this.deadline;
    return deadline == null ? 0 : Math.max(0, deadline - (this.paused ? this.pausedAt : this.now()));
  }

  identity(event) {
    if (!event || typeof event.userId !== 'string' || !event.userId || event.userId.length > 100) return null;
    const username = String(event.username || '').replace(/^@/, '').slice(0, 64);
    if (!username) return null;
    return { userId: event.userId, username, nickname: String(event.nickname || username).slice(0, 80), source: event.source === 'host-demo' ? 'host-demo' : 'tiktok', linkedPlayerId: null };
  }

  isFresh(event) {
    if (event.roundId && event.roundId !== this.roundId) return false;
    if (Number.isFinite(event.eventAt) && event.eventAt < this.roundStartedAt) return false;
    return true;
  }

  duplicate(event, kind) {
    if (!event.eventId) return false;
    const key = `${kind}:${event.eventId}`;
    const duplicate = this.seen.has(key);
    this.seen.set(key, this.now());
    // Bounded deduplication survives round transitions and Socket.IO reconnects.
    for (const [id, time] of this.seen) {
      if (this.seen.size <= 10000 && time >= this.now() - 1800000) break;
      this.seen.delete(id);
    }
    return duplicate;
  }

  reject(identity, code, message) {
    const payload = { userId: identity?.userId, username: identity?.username, code, message };
    this.publish('ticket-rejected', payload);
    return { ok: false, ...payload };
  }

  comment(event) {
    const roundAtReceipt = this.roundId;
    this.syncBoundary();
    const user = this.identity(event);
    if (!user) return { ok: false, code: 'MISSING_IDENTITY' };
    const parsed = parseSelection(event.comment);
    if (parsed.ignored) return parsed;
    if (!this.isFresh(event) || this.roundId !== roundAtReceipt) return this.reject(user, 'STALE_ROUND', 'Kòmantè sa a soti nan yon lòt manch.');
    if (this.duplicate(event, 'comment')) return { ok: false, code: 'DUPLICATE_EVENT' };
    if (this.paused) return this.reject(user, 'ROUND_PAUSED', 'Jwèt la sou poz. Tann li rekòmanse.');
    if (!['BETTING', 'BOOST'].includes(this.phase) || (this.phase === 'BOOST' && !this.config.selectionsDuringBoost)) return this.reject(user, 'BETTING_CLOSED', 'PARI FÈMEN · Tann pwochen manch lan.');
    if (!parsed.ok) return this.reject(user, parsed.code, parsed.message);
    const current = this.tickets.get(user.userId);
    if (!current && this.tickets.size >= 500) return this.reject(user, 'ROUND_FULL', 'Manch sa a plen. Tann pwochen an.');
    this.users.set(user.userId, user);
    const baseStakeCents = current?.baseStakeCents ?? Math.round(this.config.defaultStake * 100);
    const ticket = {
      ...user, id: current?.id || randomUUID(), roundId: this.roundId,
      numbers: parsed.numbers, baseStakeCents, multiplier: current?.multiplier || 1,
      likes: current?.likes || 0, createdAt: current?.createdAt || this.now(), updatedAt: this.now(),
      mode: 'virtual', walletMode: 'none',
    };
    ticket.stakeCents = ticket.baseStakeCents * ticket.multiplier;
    this.tickets.set(user.userId, ticket);
    this.addFeed({ type: current ? 'updated' : 'created', username: user.username, numbers: ticket.numbers });
    this.publish(current ? 'ticket-updated' : 'ticket-created', { ticket: this.publicTicket(ticket), hotBalls: this.hotBalls() });
    return { ok: true, ticket: this.publicTicket(ticket) };
  }

  boost(event, manualMultiplier = null) {
    const roundAtReceipt = this.roundId;
    this.syncBoundary();
    const user = this.identity(event);
    if (!user || !this.isFresh(event) || this.roundId !== roundAtReceipt) return { ok: false, code: 'STALE_ROUND' };
    if (this.paused || !['BETTING', 'BOOST'].includes(this.phase) || !this.config.boostsEnabled) return { ok: false, code: 'BOOST_CLOSED' };
    if (manualMultiplier == null && (!event.eventId || !Number.isSafeInteger(event.likeCount) || event.likeCount <= 0 || !event.attributed)) return { ok: false, code: 'UNATTRIBUTED_LIKES' };
    if (this.duplicate(event, 'like')) return { ok: false, code: 'DUPLICATE_EVENT' };
    const ticket = this.tickets.get(user.userId);
    if (!ticket) return { ok: false, code: 'NO_TICKET' };
    const previous = ticket.multiplier;
    if (manualMultiplier != null) {
      if (!BOOST_STEPS.some(step => step.multiplier === manualMultiplier)) return { ok: false, code: 'INVALID_MULTIPLIER' };
      ticket.multiplier = Math.max(previous, manualMultiplier);
    } else {
      ticket.likes = Math.min(1000000, ticket.likes + event.likeCount);
      ticket.multiplier = Math.max(previous, BOOST_STEPS.filter(step => ticket.likes >= step.likes).at(-1).multiplier);
    }
    ticket.stakeCents = ticket.baseStakeCents * ticket.multiplier;
    ticket.updatedAt = this.now();
    if (ticket.multiplier !== previous) {
      this.addFeed({ type: 'boost', username: ticket.username, multiplier: ticket.multiplier });
      this.publish('boost-changed', { ticket: this.publicTicket(ticket) });
    }
    return { ok: true, ticket: this.publicTicket(ticket) };
  }

  lock() {
    this.lockedTickets = [...this.tickets.values()].map(ticket => Object.freeze({ ...ticket, numbers: Object.freeze([...ticket.numbers]) }));
    this.transition('LOCKED', this.config.lockedDuration);
    this.publish('betting-locked', { tickets: this.lockedTickets.map(ticket => this.publicTicket(ticket)) });
  }

  beginDraw() {
    try {
      const data = this.draw(); // No ticket, stake, boost or popularity is passed to the draw.
      if (data.numbers.length !== RULES.drawCount || new Set(data.numbers).size !== RULES.drawCount || data.numbers.some(n => !Number.isInteger(n) || n < RULES.firstBall || n > RULES.lastBall) || data.bonus.length !== RULES.bonusCount || new Set(data.bonus).size !== RULES.bonusCount || data.bonus.some(n => !data.numbers.includes(n))) throw new Error('Rezilta tiraj la pa valab.');
      this.drawData = { numbers: [...data.numbers], bonus: [...data.bonus] };
      this.revealedCount = 0;
      this.renderFinished = false;
      this.drawDurationMs = RULES.drawCount * (this.config.revealSpeed * 4 + this.config.delaySpeed) * 1000;
      // The server owns the full animation timeline, including its final ball.
      // No open tab or animation acknowledgement is needed to settle the round.
      this.transition('DRAWING', this.drawDurationMs / 1000);
      this.publish('draw-started', { draw: this.drawData, startedAt: this.phaseStartedAt, revealSpeed: this.config.revealSpeed, delaySpeed: this.config.delaySpeed });
    } catch {
      this.error = 'Tiraj la pa disponib. Sèvi ak pwochen manch pou rekòmanse.';
      this.paused = true; this.pausedAt = this.now();
      this.publish('round-state', { snapshot: this.snapshot() });
    }
  }

  acknowledgeDrawFinished(roundId, revealedCount) {
    if (roundId !== this.roundId || this.phase !== 'DRAWING' || revealedCount !== RULES.drawCount) return false;
    if (this.revealedCount !== RULES.drawCount || this.now() - this.phaseStartedAt < this.drawDurationMs) return false;
    this.renderFinished = true;
    // Display-only acknowledgement; it never controls the server's progression.
    return true;
  }

  finishDraw() {
    if (!this.drawData || this.result) return;
    this.revealedCount = RULES.drawCount;
    const tickets = this.lockedTickets.map(ticket => {
      const result = { ...this.publicTicket(ticket), ...settleVirtualTicket(ticket, this.drawData) };
      const leader = this.leaders.get(ticket.userId) || { userId: ticket.userId, username: ticket.username, gainCents: 0, rounds: 0 };
      this.leaders.set(ticket.userId, { ...leader, username: ticket.username, gainCents: leader.gainCents + result.gainCents, rounds: leader.rounds + 1 });
      return result;
    }).sort((a, b) => b.gainCents - a.gainCents || a.username.localeCompare(b.username));
    this.result = { roundId: this.roundId, numbers: this.drawData.numbers, bonus: this.drawData.bonus, tickets, winners: tickets.filter(ticket => ticket.won), financialPayout: false, payoutMode: 'virtual-only' };
    this.history.unshift({ roundId: this.roundId, roundNumber: this.roundNumber, numbers: this.drawData.numbers, participants: tickets.length });
    this.history.length = Math.min(this.history.length, 10);
    this.transition('RESULT', this.config.resultDuration);
    this.publish('result', { result: this.result, leaderboard: this.leaderboard() });
    // Results are a presentation overlay; the next round accepts tickets now.
    this.previousResult = tickets.length ? { result: this.result, roundNumber: this.roundNumber, durationMs: this.config.resultDuration * 1000, expiresAt: this.now() + this.config.resultDuration * 1000 } : null;
    this.transitionAnchor = null;
    this.startRound(true);
  }

  pause(value) {
    if (value === this.paused) return;
    if (value) { this.syncBoundary(); this.pausedAt = this.now(); this.paused = true; }
    else {
      const delay = this.now() - this.pausedAt;
      this.phaseStartedAt += delay;
      if (this.deadline != null) this.deadline += delay;
      if (this.bettingClosesAt != null) this.bettingClosesAt += delay;
      if (this.previousResult) this.previousResult.expiresAt += delay;
      this.paused = false;
    }
    this.publish('round-state', { snapshot: this.snapshot() });
  }

  next() {
    if (this.error) { this.error = null; this.paused = false; this.startRound(); return; }
    if (this.paused) this.pause(false);
    if (['BETTING', 'BOOST'].includes(this.phase)) this.lock();
    else if (this.phase === 'DRAWING') this.finishDraw();
    else this.advance();
  }

  configure(input) { this.config = validateConfig(input, this.config); this.publish('round-state', { snapshot: this.snapshot() }); }
  configureAudio(input) {
    this.audioSettings = validateAudioSettings(input, this.audioSettings || undefined);
    this.publish('audio-settings', { audioSettings: { ...this.audioSettings } });
  }
  announce(text) { this.announcement = String(text || '').trim().slice(0, 160); this.publish('announcement', { text: this.announcement }); }
  addFeed(item) { this.feed.unshift({ ...item, id: randomUUID(), at: this.now() }); this.feed.length = Math.min(this.feed.length, 5); }
  publicTicket(ticket) { return { ...ticket, numbers: [...ticket.numbers], baseStake: ticket.baseStakeCents / 100, stake: ticket.stakeCents / 100 }; }
  hotBalls() {
    const counts = new Map();
    for (const ticket of this.tickets.values()) for (const number of ticket.numbers) counts.set(number, (counts.get(number) || 0) + 1);
    return [...counts].map(([number, users]) => ({ number, users })).sort((a, b) => b.users - a.users || a.number - b.number).slice(0, 5);
  }
  leaderboard() { return [...this.leaders.values()].sort((a, b) => b.gainCents - a.gainCents || a.username.localeCompare(b.username)).slice(0, 8).map(leader => ({ ...leader, gain: leader.gainCents / 100 })); }
  snapshot() {
    return {
      room: this.room, mode: this.mode, roundId: this.roundId, roundNumber: this.roundNumber, revision: this.revision,
      phase: this.phase, paused: this.paused, remainingMs: this.remainingMs(), startedAt: this.phaseStartedAt,
      bettingClosesAt: this.bettingClosesAt, roundTiming: this.roundTiming,
      rules: RULES, config: { ...this.config }, tickets: [...this.tickets.values()].map(ticket => this.publicTicket(ticket)),
      payoutRules: { minMatches: MIN_MATCHES, numberPrizes: NUMBER_PRIZES },
      lockedTickets: this.lockedTickets.map(ticket => this.publicTicket(ticket)), feed: [...this.feed],
      hotBalls: this.hotBalls(), leaderboard: this.leaderboard(), draw: this.drawData,
      revealedCount: this.revealedCount, result: this.result, announcement: this.announcement, error: this.error,
      previousResult: this.previousResultView(),
      moneyMode: 'virtual-only', linkedPlayerAccounts: false,
      audioSettings: this.audioSettings ? { ...this.audioSettings } : null,
    };
  }
}
