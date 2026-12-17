import 'dotenv/config';
import express from 'express';
import { AccessToken, RoomServiceClient } from 'livekit-server-sdk';

const { LIVEKIT_URL, LIVEKIT_API_KEY, LIVEKIT_API_SECRET, HOST_PASSWORD } = process.env;
if (!LIVEKIT_URL || !LIVEKIT_API_KEY || !LIVEKIT_API_SECRET || !HOST_PASSWORD) {
  console.error('.env mein LIVEKIT_URL, LIVEKIT_API_KEY, LIVEKIT_API_SECRET, HOST_PASSWORD bharein.');
  process.exit(1);
}
const ROOM = 'creativenest';
const svc = new RoomServiceClient(LIVEKIT_URL.replace('wss://', 'https://'), LIVEKIT_API_KEY, LIVEKIT_API_SECRET);
const app = express();
app.use(express.json());
app.use(express.static('public'));

const clean = s => String(s || 'Guest').replace(/[^\p{L}\p{N} _-]/gu, '').slice(0, 20) || 'Guest';
const isHost = pw => typeof pw === 'string' && pw === HOST_PASSWORD;

// Token: viewer (sirf dekh + chat) ya host (camera + admin)
app.post('/api/token', async (req, res) => {
  try {
    const host = isHost(req.body.hostPassword);
    if (req.body.hostPassword && !host) return res.status(401).json({ error: 'Galat host password' });
    const name = clean(req.body.name);
    const identity = name + '-' + Math.random().toString(36).slice(2, 7);
    const at = new AccessToken(LIVEKIT_API_KEY, LIVEKIT_API_SECRET, { identity, name, ttl: '6h' });
    at.addGrant({
      room: ROOM, roomJoin: true, canSubscribe: true,
      canPublish: host, canPublishData: true, roomAdmin: host,
    });
    res.json({ token: await at.toJwt(), url: LIVEKIT_URL, identity, host });
  } catch (e) { console.error(e); res.status(500).json({ error: 'Token nahi bana' }); }
});

// Host kisi viewer ko stage par invite kare (publish permission de) ya hata de
app.post('/api/stage', async (req, res) => {
  try {
    if (!isHost(req.body.hostPassword)) return res.status(401).json({ error: 'Sirf host' });
    const allow = !!req.body.allow;
    await svc.updateParticipant(ROOM, String(req.body.identity), undefined, {
      canPublish: allow, canSubscribe: true, canPublishData: true,
    });
    res.json({ ok: true });
  } catch (e) { console.error(e); res.status(500).json({ error: 'Update fail' }); }
});

app.listen(process.env.PORT || 3000, () => console.log('CreativeNest chal raha hai: http://localhost:' + (process.env.PORT || 3000)));
