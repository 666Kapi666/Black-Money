BLACK MONEY — release candidate
================================

Included:
- BlackMoney theme folder (theme.js, user.css, color.ini)
- black-money.js custom app/extension
- Original backups copied from the supplied source archive

Changes in theme.js:
- Replaced the duplicate initial star creator with a lightweight layer initializer; Starfall then populates that layer exactly once.
- Dynamic Stars now re-query the live star layer on every update, so they survive DOM replacement.
- Star speed follows Spotify's volume slider while playing; on pause they drift slowly.
- Equalizer state is re-applied when Spotify replaces the playback progress bar, fixing the case where newly-created bars stayed unanimated.

Important:
- The equalizer remains a visual animation, not a true audio-spectrum analyzer.
- Dynamic Stars respond to Spotify's volume setting, not measured bass/audio amplitude.
- This is a release candidate. Test it in Spotify before public release.
