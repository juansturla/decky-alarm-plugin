import { toaster } from '@decky/api';
import { getRegularAlarms } from './hooks/Cache';
import {
    Schedule,
    describeNextAlarm,
    nextOccurrence,
    reconcile,
    tick,
} from './schedule';
import { minutesToDateTimeString } from './utils';

// A single interval compares wall-clock time against each alarm's due time.
// Timers freeze while the Deck is suspended, but the first tick after waking
// sees the real time, so no suspend/resume hook is needed.
const TICK_MS = 20 * 1000;

export class Timer {
    private static schedule: Schedule = {};
    private static interval: ReturnType<typeof setInterval> | undefined;

    public static async start() {
        await this.reload();
        if (this.interval === undefined) {
            this.interval = setInterval(() => this.onTick(), TICK_MS);
        }
    }

    public static stop() {
        clearInterval(this.interval);
        this.interval = undefined;
        this.schedule = {};
    }

    // Re-read enabled alarms from storage; call after any create/toggle/delete.
    public static async reload() {
        const alarms = await getRegularAlarms();
        const enabled = Object.entries(alarms)
            .filter(([, isEnabled]) => isEnabled)
            .map(([minutes]) => Number(minutes));
        this.schedule = reconcile(this.schedule, enabled, Date.now());
    }

    public static announce(minutesOfDay: number) {
        const now = Date.now();
        const minutesUntil = Math.ceil(
            (nextOccurrence(minutesOfDay, now) - now) / 60_000
        );
        toaster.toast({
            title: 'Alarm ready!',
            body: `Will sound in ${minutesToDateTimeString(minutesUntil)}`,
        });
    }

    public static describeNext(): string {
        return describeNextAlarm(this.schedule, Date.now());
    }

    private static onTick() {
        const { schedule, fired } = tick(this.schedule, Date.now());
        this.schedule = schedule;
        for (const minutes of fired) {
            toaster.toast({
                title: 'Alarm!',
                body: minutesToDateTimeString(minutes),
            });
        }
    }
}
