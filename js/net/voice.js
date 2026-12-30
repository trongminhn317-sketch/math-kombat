// Nói chuyện bằng mic. Tiếng đi thẳng giữa hai máy, không ghi lại ở đâu.
// Mỗi chiều là một đường nối riêng, tách hẳn khỏi đường của trận đấu: mic có hỏng thì trận vẫn chạy.
// Lời bắt tay gửi qua kênh sẵn có của phòng: { t: 'vo', k, n, s }, n là số lần gọi để bỏ gói cũ, s = 1 nếu người gửi là bên nói.
import { RTC } from './signal.js';

export class Voice {
  constructor(o) { this.o = o; this.me = 0; this.you = 0; this.hear = 1; this.n = 0; this.out = this.inn = null; this.st = null; this.kick = () => this.play(); }
  get can() { return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia); }
  // me: 0 tắt, 1 đang xin phép, 2 đang bật
  async start() {
    if (this.me) return ''; if (!this.can) return 'none'; this.me = 1; const q = (this.q = {}); this.o.on(); let s;
    try { this.o.session(1); s = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); } catch (e) { if (this.q === q) { this.me = 0; this.o.session(0); this.o.on(); } return e.name === 'NotAllowedError' || e.name === 'SecurityError' ? 'deny' : e.name === 'NotFoundError' ? 'nomic' : 'fail'; }
    if (this.q !== q) { s.getTracks().forEach((t) => t.stop()); return ''; }   // đã tắt hoặc rời phòng trong lúc chờ xin phép
    this.st = s; this.me = 2; s.getAudioTracks()[0].onended = () => { if (this.st === s) this.stop(); }; this.o.session(1); this.o.on(); this.dial(); return '';
  }
  stop() { if (!this.me) return; this.q = null; this.me = 0; if (this.st) this.st.getTracks().forEach((t) => t.stop()); this.st = null; this.drop('out'); this.o.send({ t: 'vo', k: 'off', s: 1 }); this.o.session(0); this.o.on(); }
  drop(k) { const p = this[k]; this[k] = null; if (p) { clearTimeout(p.tm); p.onconnectionstatechange = p.onicecandidate = p.ontrack = null; p.close(); } }
  pc(k, n) { this.drop(k); const p = (this[k] = new RTCPeerConnection({ iceServers: RTC.iceServers })); p.n = n; p.ice = []; p.onicecandidate = (e) => { if (e.candidate) this.o.send({ t: 'vo', k: 'ice', n, s: k === 'out' ? 1 : 0, c: e.candidate.toJSON ? e.candidate.toJSON() : e.candidate }); }; return p; }
  async dial() {
    if (!this.st) return; const p = this.pc('out', ++this.n); this.st.getAudioTracks().forEach((t) => p.addTrack(t, this.st)); const lai = () => { clearTimeout(p.tm); p.tm = setTimeout(() => { if (this.out === p && p.connectionState !== 'connected') this.dial(); }, 3000); }; p.onconnectionstatechange = () => { if (p.connectionState === 'failed' || p.connectionState === 'disconnected') lai(); };
    try { await p.setLocalDescription(await p.createOffer()); if (this.out === p) this.o.send({ t: 'vo', k: 'offer', n: p.n, s: 1, d: p.localDescription.sdp }); } catch (e) { if (this.out === p) lai(); }
  }
  // vừa nối được với bạn kia (hoặc nối lại sau khi rớt)
  link() { this.drop('inn'); this.you = 0; if (this.st) this.dial(); this.o.on(); }
  async msg(m) {
    if (m.k === 'off') { this.drop('inn'); this.you = 0; this.o.on(); return; } const p0 = m.s ? this.inn : this.out;
    try {
      if (m.k === 'ice') { if (!p0 || p0.n !== m.n) return; if (p0.remoteDescription) await p0.addIceCandidate(m.c); else if (p0.ice.length < 60) p0.ice.push(m.c); return; }
      if (m.k === 'answer') { if (!p0 || p0.n !== m.n || p0.signalingState !== 'have-local-offer') return; await p0.setRemoteDescription({ type: 'answer', sdp: m.d }); this.flush(p0); return; }
      if (m.k !== 'offer') return; const p = this.pc('inn', m.n); p.ontrack = (e) => { if (this.inn !== p) return; this.rx = e.receiver; this.au ||= new Audio(); this.au.setAttribute('playsinline', ''); this.au.srcObject = e.streams[0] || new MediaStream([e.track]); this.au.muted = !this.hear; this.play(); };
      await p.setRemoteDescription({ type: 'offer', sdp: m.d }); this.flush(p); await p.setLocalDescription(await p.createAnswer()); if (this.inn !== p) return; this.o.send({ t: 'vo', k: 'answer', n: m.n, s: 0, d: p.localDescription.sdp }); this.you = 1; this.o.on();
    } catch (e) { /* gói hỏng hoặc tới trễ: bên nói sẽ gọi lại */ }
  }
  flush(p) { p.ice.splice(0).forEach((c) => p.addIceCandidate(c).catch(() => {})); }
  // trình duyệt chưa cho phát thì đợi cú chạm kế tiếp
  play() { for (const n of ['click', 'touchend', 'keydown']) removeEventListener(n, this.kick, true); if (!this.au || !this.inn) return; const p = this.au.play(); if (p) p.catch(() => { if (this.inn) for (const n of ['click', 'touchend', 'keydown']) addEventListener(n, this.kick, true); }); }
  setHear(v) { this.hear = v ? 1 : 0; if (this.au) this.au.muted = !v; this.o.on(); }
  // bạn kia có đang nói không
  get talk() { if (!this.you || !this.rx || !this.rx.getSynchronizationSources) return false; const s = this.rx.getSynchronizationSources()[0]; return !!s && (s.audioLevel || 0) > 0.015; }
  gone() { this.stop(); this.drop('inn'); this.you = 0; if (this.au) this.au.srcObject = null; this.kick && this.play(); this.o.on(); }
}
