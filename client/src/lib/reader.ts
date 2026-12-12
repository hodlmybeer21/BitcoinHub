export function fresh(input: unknown, now = Date.now()): boolean {
  if(typeof input !== 'string' || !/^\d{4}-\d\d-\d\d(T.+)?$/.test(input)) return false;
  const stamp=Date.parse(input);
  return Number.isFinite(stamp) && stamp <= now + 60000 && now-stamp <= 48*3600000 && new Date(stamp).toISOString().slice(0,10)===input.slice(0,10);
}
export function validRisk(value: unknown): value is number {
  return typeof value==='number' && Number.isFinite(value) && value>=0 && value<=1;
}
