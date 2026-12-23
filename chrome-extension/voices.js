// Tells whether someone else in the Meet call is speaking, by measuring the
// audio coming in over the call's WebRTC connections. Your own mic and other
// tabs are never part of it. Runs inside the page, before Meet's own code, so
// it sees every connection Meet creates.

(() => {
  const LEVEL = 0.02; // loudness (0 to 1) that counts as speech
  const START_MS = 700; // this much of it, so a click or cough is ignored
  const QUIET_MS = 4000; // silence before they count as done, to span pauses

  const connections = new Set();
  const previous = new Map(); // receiver stream id -> {energy, duration}
  let speaking = false;
  let loudMs = 0;
  let lastLoud = 0;
  let lastPoll = 0;
  let busy = false;

  window.RTCPeerConnection = new Proxy(window.RTCPeerConnection, {
    construct(target, args, newTarget) {
      const connection = Reflect.construct(target, args, newTarget);
      connections.add(connection);
      return connection;
    },
  });

  // Average level of the loudest incoming stream since the last poll. Energy
  // totals stay right even when a hidden tab's timers are slowed down.
  async function level() {
    let loudest = 0;
    for (const connection of connections) {
      if (connection.connectionState === "closed") {
        connections.delete(connection);
        continue;
      }
      for (const receiver of connection.getReceivers()) {
        if (receiver.track?.kind !== "audio") continue;
        for (const s of (await receiver.getStats()).values()) {
          if (s.type !== "inbound-rtp" || s.totalAudioEnergy === undefined) continue;
          const now = { energy: s.totalAudioEnergy, duration: s.totalSamplesDuration };
          const before = previous.get(s.id);
          previous.set(s.id, now);
          if (before && now.duration > before.duration)
            loudest = Math.max(loudest,
              Math.sqrt((now.energy - before.energy) / (now.duration - before.duration)));
        }
      }
    }
    return loudest;
  }

  async function poll() {
    if (busy || (connections.size === 0 && !speaking)) return;
    busy = true;
    try {
      const loud = (await level()) >= LEVEL;
      const now = performance.now();
      const elapsed = Math.min(now - lastPoll, 1000);
      lastPoll = now;
      let next = speaking;
      if (loud) {
        loudMs += elapsed;
        lastLoud = now;
        if (loudMs >= START_MS) next = true;
      } else {
        if (!speaking) loudMs = 0;
        if (now - lastLoud >= QUIET_MS || connections.size === 0) next = false;
      }
      if (next !== speaking) {
        speaking = next;
        if (!speaking) loudMs = 0;
        window.postMessage({ pauseOnDictateVoice: speaking }, location.origin);
      }
    } finally {
      busy = false;
    }
  }

  setInterval(poll, 200);
})();
