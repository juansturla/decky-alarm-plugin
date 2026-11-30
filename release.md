## Decky Alarm plugin for the Steam Deck (v0.0.3)

-   Fix alarms after waking the Deck from sleep: Steam removed the resume-from-suspend hook the plugin relied on. Alarms are now checked against the clock every 20 seconds, so no hook is needed.
-   Alarms the Deck slept through (by more than 2 minutes) are skipped silently instead of firing late.
-   Fix alarms occasionally firing twice, and a re-render loop in the alarm list.
-   Alarms now fire on time to the second, not just to the minute.
-   Default alarms (00:00, 02:30, 08:00) are now created disabled.
-   The installed version now matches the release tag.
