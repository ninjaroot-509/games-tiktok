import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { Server } from 'socket.io';
import WebSocket from 'ws';
import { installLuckyLive } from '../lucky-live/service.js';

async function connect(port) {
  const ws = new WebSocket(`ws://127.0.0.1:${port}/socket.io/?EIO=4&transport=websocket`);
  const waiting = new Map(); let id = 0;
  const connected = new Promise((resolve, reject) => {
    ws.on('error', reject);
    ws.on('message', chunk => {
      const packet = chunk.toString();
      if (packet.startsWith('0')) ws.send('40');
      if (packet === '2') ws.send('3');
      if (packet.startsWith('40')) resolve();
      const ack = /^43(\d+)(\[.*)$/.exec(packet);
      if (ack) {
        const handler = waiting.get(Number(ack[1]));
        if (handler) { waiting.delete(Number(ack[1])); handler(JSON.parse(ack[2])[0]); }
      }
    });
  });
  await connected;
  return {
    async request(event, input) {
      const requestId = ++id;
      return new Promise((resolve, reject) => {
        const timeout = setTimeout(() => { waiting.delete(requestId); reject(new Error(`Timeout ${event}`)); }, 3000);
        waiting.set(requestId, result => { clearTimeout(timeout); resolve(result); });
        ws.send(`42${requestId}${JSON.stringify([event, input])}`);
      });
    },
    close() { return new Promise(resolve => { ws.once('close', resolve); ws.close(); }); },
  };
}

test('15. reconnexion Socket.IO restaure le round, les tickets et les boosts, avec commandes host protégées', async () => {
  const server = createServer(); const io = new Server(server);
  const service = installLuckyLive({ io, defaultRoom: 'test', isHostAuthorized: (pin, room) => pin === 'test-pin' && room === 'test' });
  const clients = [];
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const port = server.address().port;
  try {
    const first = await connect(port); clients.push(first);
    let snapshot = (await first.request('lucky:subscribe', { room: 'test', mode: 'demo' })).snapshot;
    const bad = await first.request('lucky:host-command', { action: 'next', roundId: snapshot.roundId, token: 'fake' }); assert.equal(bad.ok, false);
    assert.equal((await first.request('lucky:authorize', { pin: 'wrong' })).ok, false);
    const auth = await first.request('lucky:authorize', { pin: 'test-pin' }); assert.equal(auth.ok, true);
    assert.equal((await first.request('lucky:host-command', { action: 'next', roundId: snapshot.roundId, token: 'µ'.repeat(64) })).ok, false);
    const command = async (action, data = {}) => {
      const response = await first.request('lucky:host-command', { token: auth.token, roundId: snapshot.roundId, action, data });
      if (response.snapshot) snapshot = response.snapshot;
      return response;
    };
    await command('config', { bettingDuration: 600, boostDuration: 600 });
    assert.equal((await command('audio', { effects: 0.15, muted: false })).ok, true);
    await command('next'); assert.equal(snapshot.phase, 'BETTING');
    const ticket = (await command('demo-comment', { username: 'zanmi', comment: '4 8 17 25 40 41' })).ticket;
    assert.equal(ticket.stake, 10);
    const boost = await command('manual-boost', { userId: ticket.userId, multiplier: 3 }); assert.equal(boost.ticket.stake, 30);
    const originalRound = snapshot.roundId;
    await first.close(); clients.splice(clients.indexOf(first), 1);
    const second = await connect(port); clients.push(second);
    const restored = (await second.request('lucky:subscribe', { room: 'test', mode: 'demo' })).snapshot;
    assert.equal(restored.roundId, originalRound); assert.equal(restored.tickets.length, 1);
    assert.equal(restored.tickets[0].stake, 30); assert.equal(restored.tickets[0].id, ticket.id);
    assert.equal(restored.audioSettings.effects, 0.15);
    assert.equal((await second.request('lucky:host-command', { token: auth.token, roundId: originalRound, action: 'next' })).ok, false);
    const secondAuth = await second.request('lucky:authorize', { pin: 'test-pin' });
    assert.equal((await second.request('lucky:host-command', { token: secondAuth.token, roundId: 'old-round', action: 'next' })).ok, false);
    const live = (await second.request('lucky:subscribe', { room: 'test', mode: 'live' })).snapshot;
    assert.equal(live.tickets.length, 0); assert.notEqual(live.roundId, originalRound);
    await second.request('lucky:authorize', { pin: 'test-pin' });
    // A demo user can never be inserted into the actual TikTok session.
    const liveAuth = await second.request('lucky:authorize', { pin: 'test-pin' });
    assert.equal((await second.request('lucky:host-command', { token: liveAuth.token, roundId: live.roundId, action: 'demo-comment', data: { username: 'fake', comment: '1 2 3' } })).ok, false);
    service.handleLike('test', { likeCount: 99999, totalLikeCount: 99999 }, { id: 'anonymous', uniqueId: 'anonymous' });
    const unchanged = (await second.request('lucky:subscribe', { room: 'test', mode: 'live' })).snapshot;
    assert.equal(unchanged.tickets.length, 0);
  } finally {
    await Promise.all(clients.map(client => client.close())); service.close();
    await new Promise(resolve => io.close(resolve));
  }
});
