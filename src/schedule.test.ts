import { describe, expect, it } from 'vitest';
import {
    GRACE_MS,
    describeNextAlarm,
    nextOccurrence,
    reconcile,
    tick,
} from './schedule';

// Local-time helper: 2026-03-10 at hh:mm:ss
const at = (h: number, m: number, s = 0, day = 10) =>
    new Date(2026, 2, day, h, m, s).getTime();

describe('nextOccurrence', () => {
    it('returns today when the alarm time is still ahead', () => {
        expect(nextOccurrence(7 * 60 + 30, at(6, 0))).toBe(at(7, 30));
    });

    it('returns tomorrow when the alarm time has passed', () => {
        expect(nextOccurrence(7 * 60 + 30, at(8, 0))).toBe(at(7, 30, 0, 11));
    });

    it('returns tomorrow when the alarm minute is now', () => {
        expect(nextOccurrence(7 * 60 + 30, at(7, 30, 0))).toBe(
            at(7, 30, 0, 11)
        );
    });
});

describe('reconcile', () => {
    it('schedules newly enabled alarms', () => {
        expect(reconcile({}, [450], at(6, 0))).toEqual({ 450: at(7, 30) });
    });

    it('keeps the due time of alarms already scheduled', () => {
        // Due at 07:30 but the tick has not fired yet at 07:30:10
        const schedule = { 450: at(7, 30) };
        expect(reconcile(schedule, [450], at(7, 30, 10))).toEqual(schedule);
    });

    it('drops alarms that are no longer enabled', () => {
        expect(reconcile({ 450: at(7, 30) }, [], at(6, 0))).toEqual({});
    });
});

describe('tick', () => {
    it('does nothing before an alarm is due', () => {
        const schedule = { 450: at(7, 30) };
        expect(tick(schedule, at(7, 29, 59))).toEqual({ schedule, fired: [] });
    });

    it('fires a due alarm and reschedules it for tomorrow', () => {
        expect(tick({ 450: at(7, 30) }, at(7, 30, 15))).toEqual({
            schedule: { 450: at(7, 30, 0, 11) },
            fired: [450],
        });
    });

    it('skips an alarm missed by more than the grace period, without firing', () => {
        // Deck slept through 07:30 and woke at 09:00
        expect(tick({ 450: at(7, 30) }, at(9, 0))).toEqual({
            schedule: { 450: at(7, 30, 0, 11) },
            fired: [],
        });
    });

    it('still fires right at the edge of the grace period', () => {
        const result = tick({ 450: at(7, 30) }, at(7, 30) + GRACE_MS);
        expect(result.fired).toEqual([450]);
    });

    it('skips several missed days in one go', () => {
        // Deck slept for two days
        expect(tick({ 450: at(7, 30) }, at(8, 0, 0, 12)).schedule).toEqual({
            450: at(7, 30, 0, 13),
        });
    });
});

describe('describeNextAlarm', () => {
    it('says so when no alarm is enabled', () => {
        expect(describeNextAlarm({}, at(6, 0))).toBe('No alarms enabled');
    });

    it('shows the soonest alarm with hours and minutes left', () => {
        const schedule = { 1200: at(20, 0), 450: at(7, 30) };
        expect(describeNextAlarm(schedule, at(5, 15))).toBe(
            'Next alarm 07:30, in 2h 15m'
        );
    });

    it('omits hours when under an hour away', () => {
        expect(describeNextAlarm({ 450: at(7, 30) }, at(7, 0))).toBe(
            'Next alarm 07:30, in 30m'
        );
    });

    it('rounds partial minutes up', () => {
        expect(describeNextAlarm({ 450: at(7, 30) }, at(7, 29, 30))).toBe(
            'Next alarm 07:30, in 1m'
        );
    });
});
