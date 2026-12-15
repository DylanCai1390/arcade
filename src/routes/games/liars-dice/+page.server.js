export function load() {
  return { realtimeUrl: process.env.REALTIME_URL ?? 'ws://localhost:3001' };
}
