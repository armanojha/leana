# Leana

Leana is a Windows and Android lyric visualizer in progress. This first milestone is an interactive visual prototype with original demo lyrics and local `.lrc` import.

## Run

Node.js 18 or newer is enough; no package install is needed.

```sh
npm start
```

Open `http://localhost:4173`. Run `npm test` to check the lyric timing parser.

## What works now

- Responsive Windows and Android previews with three animated typography styles.
- Word timing playback, scrubbing, color and size controls, and lyric offset.
- Local `.lrc` files with standard line timestamps or enhanced `<mm:ss.xx>` word timestamps. Files stay in the browser and are not uploaded.

The preview uses a silent clock and the original `demo.lrc` text. It does not yet read another app's playback or draw a system overlay.

## Native integration plan

1. **Windows:** read sessions through `Windows.Media.Control.GlobalSystemMediaTransportControlsSessionManager`. This can cover players and browsers that publish media controls, including YouTube in supported browsers. Build a click-through desktop overlay and settings window.
2. **Android:** with the user's notification-listener grant, read active `MediaSessionManager` sessions. Use an overlay only after the user explicitly enables “Display over other apps.” Offer an in-app lyric view when overlay access is unavailable.
3. **Lyrics:** match detected title/artist to local synced files first. Add a permitted lyric provider after its licensing and API terms are settled. Word timings cannot be inferred from basic player metadata.

Some players and web pages do not expose usable metadata or position to the OS. A later fallback may require audio recognition or a browser extension; these are separate features.

## Lyric file format

```text
[00:01.00]<00:01.00>Every <00:01.45>word <00:02.00>moves
[00:04.00]This line has only a line timestamp
```

## References

- [Windows media session manager](https://learn.microsoft.com/en-us/uwp/api/windows.media.control.globalsystemmediatransportcontrolssessionmanager)
- [Android media session manager](https://developer.android.com/reference/android/media/session/MediaSessionManager)
- [Android overlay permission](https://developer.android.com/reference/android/Manifest.permission#SYSTEM_ALERT_WINDOW)
