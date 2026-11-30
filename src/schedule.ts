import { minutesToDateTimeString } from './utils';

// Pure scheduling logic. Alarms are identified by their time of day in minutes
// after midnight; a schedule maps each enabled alarm to its next due time (epoch ms).

export type Schedule = Record<number, number>;

// How late an alarm may still fire. Anything later (e.g. the Deck was asleep)
// is skipped silently and rescheduled for the next day.
export const GRACE_MS = 2 * 60 * 1000;

export function nextOccurrence(minutesOfDay: number, now: number): number {
    const due = new Date(now);
    due.setHours(Math.trunc(minutesOfDay / 60), minutesOfDay % 60, 0, 0);
    while (due.getTime() <= now) {
        due.setDate(due.getDate() + 1);
    }
    return due.getTime();
}

export function reconcile(
    schedule: Schedule,
    enabled: number[],
    now: number
): Schedule {
    const next: Schedule = {};
    for (const minutes of enabled) {
        next[minutes] = schedule[minutes] ?? nextOccurrence(minutes, now);
    }
    return next;
}

export function tick(
    schedule: Schedule,
    now: number
): { schedule: Schedule; fired: number[] } {
    const next: Schedule = { ...schedule };
    const fired: number[] = [];
    for (const [key, due] of Object.entries(schedule)) {
        if (due > now) continue;
        const minutes = Number(key);
        if (now - due <= GRACE_MS) fired.push(minutes);
        next[minutes] = nextOccurrence(minutes, now);
    }
    return { schedule: next, fired };
}

export function describeNextAlarm(schedule: Schedule, now: number): string {
    const entries = Object.entries(schedule);
    if (entries.length === 0) return 'No alarms enabled';

    const [key, due] = entries.reduce((soonest, entry) =>
        entry[1] < soonest[1] ? entry : soonest
    );
    const minutesLeft = Math.max(1, Math.ceil((due - now) / 60_000));
    const hours = Math.trunc(minutesLeft / 60);
    const left =
        hours > 0 ? `${hours}h ${minutesLeft % 60}m` : `${minutesLeft}m`;
    return `Next alarm ${minutesToDateTimeString(Number(key))}, in ${left}`;
}
