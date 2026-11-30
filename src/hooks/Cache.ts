import localforage from 'localforage';
import { useCallback, useEffect, useState } from 'react';

const database = 'decky-alarm';
export const regularAlarmsKey = 'alarm-alarms';

// Alarm time of day in minutes after midnight -> enabled
export interface RegularAlarmDict {
    [timeInMinutes: number]: boolean;
}

localforage.config({
    name: database,
});

// Seeded on first run so there is something to toggle; all disabled.
const defaultRegularAlarms: RegularAlarmDict = {
    [0]: false, // 00:00
    [150]: false, // 02:30
    [480]: false, // 08:00
};

export async function getRegularAlarms(): Promise<RegularAlarmDict> {
    const alarms = await localforage.getItem<RegularAlarmDict>(
        regularAlarmsKey
    );
    if (alarms === null) {
        await localforage.setItem<RegularAlarmDict>(
            regularAlarmsKey,
            defaultRegularAlarms
        );
        return { ...defaultRegularAlarms };
    }
    return alarms;
}

export async function addRegularAlarm(minutes: number): Promise<boolean> {
    const currentAlarms = await getRegularAlarms();
    if (minutes in currentAlarms) {
        return false;
    }
    currentAlarms[minutes] = true;
    await localforage.setItem<RegularAlarmDict>(
        regularAlarmsKey,
        currentAlarms
    );
    return true;
}

export async function deleteRegularAlarm(minutes: number): Promise<boolean> {
    const currentAlarms = await getRegularAlarms();
    if (!(minutes in currentAlarms)) {
        return false;
    }
    delete currentAlarms[minutes];
    await localforage.setItem<RegularAlarmDict>(
        regularAlarmsKey,
        currentAlarms
    );
    return true;
}

export async function updateRegularAlarm(
    minutes: number,
    newValue: boolean
): Promise<boolean> {
    const currentAlarms = await getRegularAlarms();
    if (!(minutes in currentAlarms)) {
        return false;
    }
    currentAlarms[minutes] = newValue;
    await localforage.setItem<RegularAlarmDict>(
        regularAlarmsKey,
        currentAlarms
    );
    return true;
}

// Loads alarms once on mount; call `refresh` after changing them.
export const useRegularAlarms = (): [RegularAlarmDict, () => Promise<void>] => {
    const [regularAlarms, setRegularAlarms] = useState<RegularAlarmDict>({});
    const refresh = useCallback(async () => {
        setRegularAlarms(await getRegularAlarms());
    }, []);
    useEffect(() => {
        refresh();
    }, [refresh]);
    return [regularAlarms, refresh];
};
