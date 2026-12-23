# El Chorreador

Companion iPad app for the board game **La Taza de Ideas**. It reads the instructions out loud, keeps time and says when to move the Cup of Coffee. It works offline after it has been opened once. It stores no data about participants: only the current screen, the timers and the music setting are kept, on the iPad itself.

## Put it on the iPad
The app needs a web address starting with `https://` the first time. Host this folder as it is; there is no build step.
1. Open the address in Safari on the iPad and wait for **"Lista para usar sin internet"**.
2. Share > Add to Home Screen. Open it from the new icon and wait for the same message again.
3. Turn on airplane mode and run through it once before the workshop.
4. Settings > Display & Brightness > Auto-Lock > Never, as a backup to the app keeping the screen awake.

## Try it on a computer
Run `python -m http.server` in this folder and open http://localhost:8000

## Files
- `screens.js`: the screen flow, times, colors, images and recordings. Most changes are made here.
- `app.js`: screens, navigation, timers. `audio.js`: recordings, music, bell. `sw.js`: offline copy.
- `img/`, `audio/`: supplied files, unchanged. Some were renamed to match the prompt.

After any change, raise the number in the `const CACHE` line in `sw.js`. Then open the app once on the iPad with internet, wait a minute, and close and reopen it.

## Notes
- Both Stop Sign screens play `audio/alto1.m4a`.
- Screen 46 (presentation) is only a timer; a bell rings at zero.
- The final reflection is led by the facilitator, outside the app.

## Font
Century Gothic cannot be distributed with the app, so buttons and numbers use Jost (SIL Open Font License, `fonts/OFL.txt`).
