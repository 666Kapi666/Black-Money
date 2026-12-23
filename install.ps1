# BLACK MONEY v1.2.0 - Windows PowerShell installer + optional adblockify
# Third-party adblockify is installed only with -WithAdblock.
param([switch]$WithAdblock)
& {
    $ErrorActionPreference = 'Stop'
    $ProgressPreference = 'SilentlyContinue'
    $raw = 'https://raw.githubusercontent.com/666Kapi666/Black-Money/main'
    $root = Join-Path $env:APPDATA 'spicetify'
    $theme = Join-Path $root 'Themes\BlackMoney'
    $ext = Join-Path $root 'Extensions\black-money.js'
    $config = Join-Path $root 'config-xpui.ini'
    $adblock = Join-Path $root 'Extensions\adblock.js'
    $adblockUrl = 'https://raw.githubusercontent.com/rxri/spicetify-extensions/main/adblock/adblock.js'
    $id = [guid]::NewGuid().ToString('N')
    $stage = Join-Path $env:TEMP "BlackMoney-$id"
    $backup = Join-Path $root "BlackMoneyBackups\$(Get-Date -Format yyyyMMdd-HHmmss)-$($id.Substring(0,8))"
    function Step($message) { Write-Host "`n[BLACK MONEY] $message" -ForegroundColor Cyan }
    function Run-Spice {
        & spicetify @args
        if ($LASTEXITCODE -ne 0) { throw "Spicetify failed: $args" }
    }
    try {
        Step 'v1.2.0 - Checking requirements'
        if (-not (Get-Command spicetify -ErrorAction SilentlyContinue)) {
            throw 'Install Spicetify first: https://spicetify.app/docs/installation'
        }
        if (Get-Process Spotify -ErrorAction SilentlyContinue) {
            throw 'Close Spotify completely and run the installer again.'
        }
        [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
        New-Item -ItemType Directory -Path $stage -Force | Out-Null
        $files = @('theme.js','user.css','color.ini')
        Step 'Downloading and checking all four files'
        foreach ($file in ($files + @('black-money.js'))) {
            $remote = if ($file -eq 'black-money.js') { $file } else { "BlackMoney/$file" }
            $dest = Join-Path $stage $file
            Invoke-WebRequest -Uri "$raw/$remote" -OutFile $dest -UseBasicParsing
            if ((Get-Item -LiteralPath $dest).Length -lt 10) { throw "Invalid download: $file" }
        }
        if ((Get-Content -LiteralPath (Join-Path $stage 'color.ini') -Raw) -notmatch '(?m)^\s*\[BlackMoney\]') { throw 'Invalid color.ini' }
        if ((Get-Content -LiteralPath (Join-Path $stage 'theme.js') -Raw) -notmatch 'TRACK INFO v1\.2\.0') { throw 'Updated theme.js is not published yet. Upload it first.' }
        if ((Get-Content -LiteralPath (Join-Path $stage 'user.css') -Raw) -notmatch 'BLACK MONEY v1\.2\.0') { throw 'Updated user.css is not published yet.' }
        if ((Get-Content -LiteralPath (Join-Path $stage 'black-money.js') -Raw) -notmatch 'BLACK MONEY V1\.2\.0 LOADED') { throw 'Invalid black-money.js' }
        # Download the optional third-party extension before making any changes.
        $addAdblockFile = $false
        if ($WithAdblock) {
            Write-Host 'Optional third-party extension: adblockify by rxri.' -ForegroundColor Yellow
            Write-Host 'May conflict with Spotify terms or break after a Spotify update.' -ForegroundColor Yellow
            if (Test-Path -LiteralPath $adblock -PathType Leaf) {
                Step 'Keeping existing adblock.js (not overwriting)'
            } else {
                Step 'Downloading optional adblockify extension'
                $adblockStage = Join-Path $stage 'adblock.js'
                Invoke-WebRequest -Uri $adblockUrl -OutFile $adblockStage -UseBasicParsing
                $adblockText = Get-Content -LiteralPath $adblockStage -Raw
                if ((Get-Item -LiteralPath $adblockStage).Length -lt 100 -or $adblockText -notmatch 'adblockify' -or $adblockText -notmatch 'Spicetify') {
                    throw 'Invalid adblockify download; no theme files have been changed.'
                }
                $addAdblockFile = $true
            }
        }
        Step 'Backing up existing theme, extension and config' 
        New-Item -ItemType Directory -Path $backup -Force | Out-Null
        if (Test-Path -LiteralPath $theme) { Copy-Item -LiteralPath $theme -Destination (Join-Path $backup 'BlackMoney') -Recurse }
        if (Test-Path -LiteralPath $ext) { Copy-Item -LiteralPath $ext -Destination $backup }
        if (Test-Path -LiteralPath $config) { Copy-Item -LiteralPath $config -Destination $backup }
        Step 'Installing theme and right panel'
        New-Item -ItemType Directory -Path $theme,(Split-Path -Parent $ext) -Force | Out-Null
        foreach ($file in $files) { Copy-Item -LiteralPath (Join-Path $stage $file) -Destination (Join-Path $theme $file) -Force }
        Copy-Item -LiteralPath (Join-Path $stage 'black-money.js') -Destination $ext -Force
        Run-Spice config current_theme BlackMoney color_scheme BlackMoney inject_theme_js 1 inject_css 1 replace_colors 1 expose_apis 1
        Run-Spice config extensions black-money.js
        if ($WithAdblock) {
            if ($addAdblockFile) { Copy-Item -LiteralPath $adblockStage -Destination $adblock }
            Run-Spice config extensions adblock.js
        }
        Step 'Applying theme'
        # Auto handles missing/outdated backups and applies the configured modifications.
        Run-Spice auto
        Write-Host "`nBLACK MONEY v1.2.0 installed!" -ForegroundColor Green
        Write-Host "Backup: $backup"
        if ($WithAdblock) { Write-Host 'Optional adblockify extension configured (runtime not verified).' }
    } catch {
        Write-Host "`nINSTALLATION FAILED: $($_.Exception.Message)" -ForegroundColor Red
        if (Test-Path -LiteralPath $backup) { Write-Host "Backup: $backup" -ForegroundColor Yellow }
        Write-Host 'If Spicetify reports a backup mismatch, close Spotify and run: spicetify backup apply'
        # Do not terminate an interactive PowerShell window.
    } finally {
        if (Test-Path -LiteralPath $stage) { Remove-Item -LiteralPath $stage -Recurse -Force -ErrorAction SilentlyContinue }
    }
}
