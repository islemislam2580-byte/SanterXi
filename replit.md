# Project Notes

- Node.js Facebook Messenger bot using `index.js` to spawn `main.js`.
- Commands live in `modules/commands`; event handlers live in `modules/events`.
- Prefix is configured in `config.json` as `|`.
- Added `appstate` admin command to update `appstate.json` and restart the bot.
- Welcome behavior is handled by `modules/events/joinnoti.js` and uses the GIF in `attached_assets`.
- `index.js` tolerates port conflicts so the bot startup is not blocked by a leftover dev server process.
- `index.js` keeps the parent process alive after spawning the bot so the Replit workflow does not finish early.
- `lib/fca-auto/src/listenMqtt.js` uses QoS 0 for Messenger sync queue and reconnects by default after MQTT errors.