// 記事の「いいね」連打を抑える（大量連打でカウントが荒れるのを防ぐだけの軽い制限）。
// 同じ IP からは1分間に20件まで。記録はサーバーのメモリにだけ置き、保存しない。
const PER_IP = { max: 20, windowMs: 60 * 1000 };

let taken: { ip: string; at: number }[] = [];

export function takeLikeSlot(ip: string, now = Date.now()): boolean {
  taken = taken.filter((t) => now - t.at < PER_IP.windowMs);
  const mine = taken.filter((t) => t.ip === ip);
  if (mine.length >= PER_IP.max) return false;
  taken.push({ ip, at: now });
  return true;
}
