import { PanelSection, ToggleField } from '@decky/ui';
import { useState } from 'react';
import {
    deleteRegularAlarm,
    updateRegularAlarm,
    useRegularAlarms,
} from '../hooks/Cache';
import { Timer } from '../Timer';
import { minutesToDateTimeString } from '../utils';
import AlarmCreator from './AlarmCreator';
import AlarmRow from './AlarmRow';
import NextAlarmLabel from './NextAlarmLabel';

export default function AlarmTab() {
    const [isDeleting, setIsDeleting] = useState(false);
    const [isCreating, setIsCreating] = useState(false);
    const [alarms, refresh] = useRegularAlarms();

    const afterChange = async () => {
        await Timer.reload();
        await refresh();
    };

    const onToggle = async (minutes: number, enabled: boolean) => {
        await updateRegularAlarm(minutes, enabled);
        await afterChange();
        if (enabled) Timer.announce(minutes);
    };

    const onDelete = async (minutes: number) => {
        await deleteRegularAlarm(minutes);
        await afterChange();
    };

    if (isCreating) {
        return (
            <PanelSection>
                <AlarmCreator
                    onNewAlarmCreated={async () => {
                        await afterChange();
                        setIsCreating(false);
                    }}
                />
                <ToggleField
                    label="Create new Alarms"
                    checked={true}
                    onChange={setIsCreating}
                />
            </PanelSection>
        );
    }

    return (
        <PanelSection>
            <NextAlarmLabel />
            {Object.entries(alarms).map(([key, enabled]) => {
                const minutes = Number(key);
                return (
                    <AlarmRow
                        key={key}
                        isDeleting={isDeleting}
                        onToggle={(checked) => onToggle(minutes, checked)}
                        onDeleteClicked={() => onDelete(minutes)}
                        textLabel={minutesToDateTimeString(minutes)}
                        toggleValue={enabled}
                    />
                );
            })}
            <ToggleField
                label="Delete Alarms"
                checked={isDeleting}
                onChange={setIsDeleting}
            />
            {isDeleting ? null : (
                <ToggleField
                    label="Create new Alarms"
                    checked={false}
                    onChange={setIsCreating}
                />
            )}
        </PanelSection>
    );
}
