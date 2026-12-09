import { ThemeMode } from '../types/os';

export function parseTimeToMinutes(hhmm: string): number {
  const [hStr, mStr] = hhmm.split(':');
  const h = Number.parseInt(hStr ?? '0', 10);
  const m = Number.parseInt(mStr ?? '0', 10);
  if (Number.isNaN(h) || Number.isNaN(m)) return 0;
  return ((h % 24) + 24) % 24 * 60 + ((m % 60) + 60) % 60;
}

export function formatMinutesToHHMM(totalMinutes: number): string {
  const normalized = ((Math.round(totalMinutes) % 1440) + 1440) % 1440;
  const hours = Math.floor(normalized / 60);
  const mins = normalized % 60;
  return `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
}

export function resolveIsDarkActive(
  mode: ThemeMode,
  currentMinutes: number,
  darkStartTime: string,
  darkEndTime: string,
): boolean {
  if (mode === 'dark') return true;
  if (mode === 'light') return false;

  const start = parseTimeToMinutes(darkStartTime);
  const end = parseTimeToMinutes(darkEndTime);
  const current = ((currentMinutes % 1440) + 1440) % 1440;

  if (start === end) return false;
  if (start < end) {
    return current >= start && current < end;
  }
  // Overnight window (e.g. 19:00 -> 07:00)
  return current >= start || current < end;
}
