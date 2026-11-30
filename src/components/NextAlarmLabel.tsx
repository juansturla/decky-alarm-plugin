import { PanelSectionRow } from '@decky/ui';
import { useEffect, useState } from 'react';
import { Timer } from '../Timer';

const REFRESH_MS = 15 * 1000;

// Re-reads the schedule periodically so the countdown stays current while the
// panel is open; it also refreshes whenever the parent re-renders after a change.
export default function NextAlarmLabel() {
    const [, setNow] = useState(Date.now());
    useEffect(() => {
        const interval = setInterval(() => setNow(Date.now()), REFRESH_MS);
        return () => clearInterval(interval);
    }, []);

    return (
        <PanelSectionRow>
            <div style={{ padding: '8px 0', fontWeight: 'bold' }}>
                {Timer.describeNext()}
            </div>
        </PanelSectionRow>
    );
}
