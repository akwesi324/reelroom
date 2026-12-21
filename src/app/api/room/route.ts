import { upgradeWebSocket } from '@vercel/functions';

/**
 * Watch rooms. Everyone in a room shares one player and one chat. Nothing is written down: a room
 * exists only while someone is in it. The free plan closes connections after five minutes, so
 * browsers reconnect by themselves and the first one back restores where the film was.
 */
interface Socket { send(data: string): void; close(code?: number, reason?: string): void; on(event: 'message' | 'close', fn: (data?: unknown) => void): void }
interface Person { socket: Socket; name: string; spent: number; since: number }
interface Room { people: Map<string, Person>; playing: boolean; at: number; stamp: number }

const rooms = new Map<string, Room>();
const MAX_ROOMS = 500;
const MAX_PEOPLE = 30;
const CHEERS = ['👏', '😂', '😱', '😢', '❤️', '🍿'];

const position = (r: Room) => (r.playing ? r.at + (Date.now() - r.stamp) / 1000 : r.at);
const clean = (s: unknown, max: number) => (typeof s === 'string' ? s.replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g, ' ').trim().slice(0, max) : '');
function tell(room: Room, message: object, except?: string) {
  const text = JSON.stringify(message);
  for (const [id, p] of room.people) if (id !== except) try { p.socket.send(text); } catch { /* its close event removes it */ }
}
const names = (r: Room) => [...r.people.values()].map((p) => p.name);

export async function GET(request: Request) {
  // Other websites must not be able to open rooms through a visitor's browser.
  const origin = request.headers.get('origin');
  if (origin && new URL(origin).host !== request.headers.get('host')) return new Response('Not allowed', { status: 403 });
  if (request.headers.get('upgrade')?.toLowerCase() !== 'websocket') return new Response('This address is for watch rooms', { status: 426 });

  return upgradeWebSocket((ws) => {
    const socket = ws as unknown as Socket;
    const id = crypto.randomUUID();
    let code = '';
    let room: Room | null = null;

    socket.on('message', (raw) => {
      let m: Record<string, unknown>;
      try {
        const text = String(raw);
        if (text.length > 2000) return;
        m = JSON.parse(text);
      } catch { return; }
      if (!m || typeof m !== 'object') return;

      if (!room) {
        if (m.type !== 'join' || typeof m.room !== 'string' || !/^[a-z0-9-]{3,60}~[a-z0-9]{8}$/.test(m.room)) return;
        code = m.room;
        let r = rooms.get(code);
        if (!r) {
          if (rooms.size >= MAX_ROOMS) return socket.close(1013, 'busy');
          const at = Number(m.at);
          r = { people: new Map(), playing: m.again === true && m.playing === true, at: Number.isFinite(at) && at > 0 && at < 86400 ? at : 0, stamp: Date.now() };
          rooms.set(code, r);
        }
        if (r.people.size >= MAX_PEOPLE) return socket.close(1013, 'full');
        room = r;
        const name = clean(m.name, 24) || 'Guest';
        r.people.set(id, { socket, name, spent: 0, since: Date.now() });
        socket.send(JSON.stringify({ type: 'state', playing: r.playing, at: position(r), people: names(r) }));
        tell(r, { type: 'people', people: names(r), joined: m.again ? undefined : name }, id);
        return;
      }

      const me = room.people.get(id);
      if (!me) return;
      // Twelve messages in five seconds is plenty for a person and too few for a flood.
      if (Date.now() - me.since > 5000) { me.since = Date.now(); me.spent = 0; }
      if (++me.spent > 12) return;

      if (m.type === 'player') {
        const at = Number(m.at);
        if (!Number.isFinite(at) || at < 0 || at > 86400 || typeof m.playing !== 'boolean') return;
        Object.assign(room, { playing: m.playing, at, stamp: Date.now() });
        tell(room, { type: 'state', playing: room.playing, at, by: me.name, did: m.did === 'seek' ? 'seek' : m.playing ? 'play' : 'pause' }, id);
      } else if (m.type === 'sync') {
        socket.send(JSON.stringify({ type: 'state', playing: room.playing, at: position(room) }));
      } else if (m.type === 'say') {
        const text = clean(m.text, 400);
        if (text) tell(room, { type: 'say', name: me.name, text });
      } else if (m.type === 'cheer' && CHEERS.includes(m.cheer as string)) {
        tell(room, { type: 'cheer', cheer: m.cheer });
      }
    });

    socket.on('close', () => {
      if (!room) return;
      const gone = room.people.get(id)?.name;
      room.people.delete(id);
      if (room.people.size) tell(room, { type: 'people', people: names(room), left: gone });
      else rooms.delete(code);
    });
  });
}
