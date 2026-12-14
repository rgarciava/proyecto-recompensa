// Las claves representan fechas locales, no instantes. UTC evita saltos por horario de verano.
export function streaks(days: string[], today: string) {
  let last = -Infinity,
    current = 0,
    best = 0;
  for (const day of [...new Set(days)].sort()) {
    const value = Date.parse(day) / 86400000;
    current = value === last + 1 ? current + 1 : 1;
    last = value;
    best = Math.max(best, current);
  }
  return { best, current: Date.parse(today) / 86400000 - last > 1 ? 0 : current };
}
