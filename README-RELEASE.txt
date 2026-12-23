BLACK MONEY v1.2.0 — Custom Settings (beta)

INSTALL / UPDATE
Upload all files to the GitHub repository preserving their paths. Upload install.ps1 last. Windows requires Spotify and Spicetify. Close Spotify, download the installer, review the script, and run it using PowerShell. The installer backs up the old files and configuration and runs spicetify auto. The video file is chosen locally, not bundled.

SETTINGS
Spotify profile menu > BLACK MONEY Settings (or Settings in the custom right panel; fallback BM button if the menu API is unavailable). Options are stored locally, not sent anywhere. Most settings apply immediately. Startup intro is shown only on a future launch when enabled; disabling it closes the current intro. Includes independent stars and equalizer toggles, Smooth/Lite/Effects off presets, star density/brightness, wallpaper, ghost home, ghost covers, navigation transitions, custom right panel, video, lyrics, track title and artist. Reset defaults restores the original defaults. System reduced motion overrides decorative animation and video playback. Disabling the custom panel returns the normal Spotify sidebar with the BLACK MONEY theme still applied.

AD BANNERS
Optional cosmetic home-banner filter (off by default), using the existing home-ads-container CSS selector. It does NOT block requests, skip audio or video ads, remove playback restrictions or provide Premium. Ghost home hides the whole home view independently. Spotify user guidelines prohibit blocking ads; consider this before enabling or publishing the filter. https://www.spotify.com/legal/user-guidelines/

TESTS / LIMITATIONS
Both JS files passed Node syntax checks. Mock Chromium tests passed for settings menu registration, dialog, switches, stored values, sliders, resetting, sidebar restoration, mock banner visibility, player controls/state, quality sync, and mock lyrics. Actual Windows PowerShell, Spotify, current ad selectors, video playback/persistence, and CPU/GPU usage were not tested. No audio ad blocking is included. Stars follow volume, not measured bass; the equalizer is decorative. Lyrics availability depends on Spotify. Check rights to existing wallpaper before public distribution. Existing wallpaper and credit were retained from the previous source.

OPTIONAL THIRD-PARTY EXTENSION
The installer accepts -WithAdblock to download Adblockify (rxri) from its upstream repository and configure it with Spicetify. It is not bundled in this ZIP, is not required for BLACK MONEY, and is not installed unless requested. Source: https://github.com/rxri/spicetify-extensions
The upstream extension and Windows installer have not been runtime-tested here. Spotify rules and compatibility may affect its use.

INSTALL COMMAND (Windows PowerShell; Spotify closed)
$installer = "$env:TEMP\BlackMoney-install.ps1"
Invoke-WebRequest -Uri "https://raw.githubusercontent.com/666Kapi666/Black-Money/main/install.ps1" -OutFile $installer -UseBasicParsing -ErrorAction Stop
powershell.exe -ExecutionPolicy RemoteSigned -File $installer
Append -WithAdblock only if the user chooses the optional third-party extension. Review downloaded scripts before execution.
