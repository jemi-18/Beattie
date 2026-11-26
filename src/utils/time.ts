// Small date/time helpers used across screens. All times are the phone's local time.

export function greeting(now = new Date()): string {
  const h = now.getHours();
  if (h < 5) return 'Good evening';
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

// "Wednesday, October 28"
export function formatLongDate(date = new Date()): string {
  return date.toLocaleDateString('en-CA', { weekday: 'long', month: 'long', day: 'numeric' });
}

// "9:10 am"
export function formatTime(ms: number): string {
  const d = new Date(ms);
  const h = d.getHours();
  const m = d.getMinutes().toString().padStart(2, '0');
  const suffix = h < 12 ? 'am' : 'pm';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${m} ${suffix}`;
}

// "12:30 to 1:15 pm" (drops the first am/pm when both match)
export function formatTimeRange(startMs: number, endMs: number): string {
  const start = formatTime(startMs);
  const end = formatTime(endMs);
  const sameHalf = start.slice(-2) === end.slice(-2);
  return `${sameHalf ? start.slice(0, -3) : start} to ${end}`;
}

// "1h 20m", "45m"
export function formatDuration(ms: number): string {
  const totalMin = Math.max(0, Math.round(ms / 60000));
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  if (h === 0) return `${m}m`;
  return m === 0 ? `${h}h` : `${h}h ${m}m`;
}

export function startOfDay(date = new Date()): number {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

// "Today", "Yesterday" or "Tue, Nov 24" for list headings.
export function dayLabel(ms: number, now = Date.now()): string {
  const day = startOfDay(new Date(ms));
  const today = startOfDay(new Date(now));
  if (day === today) return 'Today';
  if (today - day <= 26 * 3600_000 && today - day > 0) return 'Yesterday';
  return new Date(ms).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
}
