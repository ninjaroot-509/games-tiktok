import { randomBytes, randomUUID, timingSafeEqual } from 'node:crypto';
import { LuckyLiveRoundController } from './controller.js';

const roomPattern = /^[a-zA-Z0-9_.-]{1,64}$/;
const channel = (room, mode) => `lucky:${mode}:${room}`;
const equalToken = (a, b) => typeof a === 'string' && typeof b === 'string' && /^[a-f0-9]{64}$/.test(a) && /^[a-f0-9]{64}$/.test(b) && timingSafeEqual(Buffer.from(a, 'hex'), Buffer.from(b, 'hex'));

export function installLuckyLive({ io, isHostAuthorized, defaultRoom }) {
  const controllers = new Map();
  const presenters = new Map();
  const keyOf = (room, mode) => `${mode}:${room}`;
  const get = (room, mode = 'live') => {
    const key = keyOf(room, mode);
    if (!controllers.has(key)) controllers.set(key, new LuckyLiveRoundController({ room, mode, emit: (event, data) => io.to(channel(room, mode)).emit(event, data) }));
    return controllers.get(key);
  };
  const timer = setInterval(() => { for (const controller of controllers.values()) controller.tick(); }, 250);
  timer.unref();

  io.on('connection', socket => {
    let subscription = null;
    let host = null;
    function releasePresenter(previous) {
      const key = keyOf(previous.room, previous.mode);
      if (presenters.get(key) !== socket.id) return;
      presenters.delete(key);
      const candidates = io.sockets.adapter.rooms.get(channel(previous.room, previous.mode));
      const next = [...(candidates || [])].find(id => id !== socket.id);
      if (next) { presenters.set(key, next); io.to(next).emit('lucky:presenter'); }
    }
    socket.on('lucky:subscribe', (input, acknowledge = () => {}) => {
      if (typeof acknowledge !== 'function') return;
      const room = String(input?.room || defaultRoom || '').replace(/^@/, '');
      const mode = input?.mode === 'demo' ? 'demo' : 'live';
      if (!roomPattern.test(room)) return acknowledge({ ok: false, message: 'Non live la pa valab.' });
      if (!controllers.has(keyOf(room, mode)) && controllers.size >= 30) return acknowledge({ ok: false, message: 'Gen twòp sesyon jwèt. Eseye ankò pita.' });
      if (subscription) { socket.leave(channel(subscription.room, subscription.mode)); releasePresenter(subscription); }
      subscription = { room, mode }; host = null;
      socket.join(channel(room, mode));
      if (!presenters.has(keyOf(room, mode))) presenters.set(keyOf(room, mode), socket.id);
      acknowledge({ ok: true, snapshot: get(room, mode).snapshot() });
    });
    socket.on('lucky:sync', (_input, acknowledge = () => {}) => {
      if (!subscription || typeof acknowledge !== 'function') return;
      const controller = get(subscription.room, subscription.mode);
      controller.tick();
      acknowledge({ ok: true, snapshot: controller.snapshot() });
    });
    socket.on('lucky:authorize', (input, acknowledge = () => {}) => {
      if (typeof acknowledge !== 'function') return;
      if (!subscription || !isHostAuthorized(input?.pin || '', subscription.room)) return acknowledge({ ok: false, message: 'Antre PIN animatè a pou itilize kontwòl yo.' });
      host = { ...subscription, token: randomBytes(32).toString('hex') };
      presenters.set(keyOf(subscription.room, subscription.mode), socket.id);
      acknowledge({ ok: true, token: host.token });
    });
    socket.on('lucky:draw-finished', (input) => {
      if (!subscription || presenters.get(keyOf(subscription.room, subscription.mode)) !== socket.id) return;
      get(subscription.room, subscription.mode).acknowledgeDrawFinished(input?.roundId, input?.revealedCount);
    });
    socket.on('disconnect', () => {
      if (!subscription) return;
      releasePresenter(subscription);
    });
    socket.on('lucky:host-command', (input, acknowledge = () => {}) => {
      if (typeof acknowledge !== 'function') return;
      if (!host || !subscription || !equalToken(input?.token, host.token)) return acknowledge({ ok: false, message: 'Kontwòl animatè a pa otorize.' });
      const controller = get(subscription.room, subscription.mode);
      controller.syncBoundary();
      if (input.action !== 'audio' && input.roundId !== controller.roundId) return acknowledge({ ok: false, message: 'Manch lan chanje. Eseye ankò.', snapshot: controller.snapshot() });
      try {
        let result = { ok: true };
        switch (input.action) {
          case 'audio':
            controller.configureAudio(input.data);
            return acknowledge({ ok: true, audioSettings: controller.audioSettings });
          case 'pause': controller.pause(!controller.paused); break;
          case 'next': controller.next(); break;
          case 'config': controller.configure(input.data); break;
          case 'announce': controller.announce(input.data?.text); break;
          case 'demo-comment':
            if (controller.mode !== 'demo') throw new Error('Sèvi ak mòd tès la pou ajoute patisipan tès.');
            if (typeof input.data?.username !== 'string' || !roomPattern.test(input.data.username)) throw new Error('Non patisipan an pa valab.');
            result = controller.comment({ userId: `demo:${input.data.username}`, username: input.data.username, comment: input.data.comment, source: 'host-demo', eventId: randomUUID(), eventAt: Date.now(), roundId: controller.roundId });
            break;
          case 'manual-boost': {
            const ticket = controller.tickets.get(input.data?.userId);
            if (!ticket) throw new Error('Chwazi yon patisipan ki gen yon tikè.');
            result = controller.boost({ ...ticket, username: ticket.username, eventId: randomUUID(), eventAt: Date.now(), roundId: controller.roundId }, input.data?.multiplier);
            break;
          }
          default: throw new Error('Aksyon sa a pa disponib.');
        }
        acknowledge({ ...result, snapshot: controller.snapshot() });
      } catch (error) { acknowledge({ ok: false, message: error.message }); }
    });
  });

  function providerEvent(room, data, user) {
    const timestamp = Number(data.common?.createTime || data.createTime || 0);
    return {
      userId: String(user.id || ''), username: user.uniqueId, nickname: user.nickname,
      eventId: String(data.common?.msgId || data.msgId || ''),
      eventAt: timestamp > 0 ? timestamp * (timestamp < 1e12 ? 1000 : 1) : Date.now(),
      source: 'tiktok',
    };
  }
  return {
    handleChat(room, data, user) {
      const controller = controllers.get(keyOf(room, 'live'));
      if (controller) controller.comment({ ...providerEvent(room, data, user), comment: data.comment || '' });
    },
    handleLike(room, data, user) {
      const controller = controllers.get(keyOf(room, 'live'));
      if (!controller) return;
      // Only a genuine per-user batch with an upstream message ID is counted.
      // totalLikeCount, anonymous totals and invented fallback likes are never used.
      controller.boost({ ...providerEvent(room, data, user), likeCount: data.likeCount, attributed: Boolean(data.user?.userId && data.common?.msgId) });
    },
    close() { clearInterval(timer); },
  };
}
