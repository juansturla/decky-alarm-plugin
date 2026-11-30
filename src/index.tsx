import { definePlugin, staticClasses } from '@decky/ui';
import { FaRegClock } from 'react-icons/fa';
import HomePage from './components/Homepage';
import { Timer } from './Timer';

export default definePlugin(() => {
    Timer.start();

    return {
        title: <div className={staticClasses.Title}>Decky Alarm</div>,
        icon: <FaRegClock />,
        content: <HomePage />,
        onDismount() {
            Timer.stop();
        },
    };
});
