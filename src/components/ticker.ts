type TickCallback = (dt: number) => void;

const subscribers = new Set<TickCallback>();
let rafId: number | null = null;
let lastTime = 0;

function loop(now: number) {
  if (lastTime === 0) lastTime = now;
  const dt = Math.min((now - lastTime) / 1000, 0.1); // clamp dt in case of tab switch
  lastTime = now;

  subscribers.forEach((cb) => cb(dt));

  if (subscribers.size > 0) {
    rafId = requestAnimationFrame(loop);
  } else {
    rafId = null;
    lastTime = 0;
  }
}

export function subscribeToTicker(cb: TickCallback): () => void {
  subscribers.add(cb);
  if (rafId === null) {
    rafId = requestAnimationFrame(loop);
  }
  return () => {
    subscribers.delete(cb);
  };
}
