# BLACK MONEY - PowerShell Installer
# Installs the theme files from the official GitHub repository.

$ErrorActionPreference = "Stop"
$ProgressPreference = "SilentlyContinue"

$RepoRaw = "https://raw.githubusercontent.com/666Kapi666/Black-Money/main/BlackMoney"
$ThemeName = "BlackMoney"
$ThemesRoot = Join-Path $env:APPDATA "spicetify\Themes"
$Target = Join-Path $ThemesRoot $ThemeName
$Stage = Join-Path $env:TEMP ("BlackMoney-Install-" + [guid]::NewGuid().ToString("N"))

function Write-Step($Message) {
    Write-Host "`n[BLACK MONEY] $Message" -ForegroundColor Cyan
}

try {
    [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12

    Write-Step "Checking Spicetify..."
    $Spicetify = Get-Command "spicetify" -ErrorAction SilentlyContinue
    if (-not $Spicetify) {
        throw "Spicetify CLI was not found. Install Spicetify first, then run this installer again."
    }

    $SpotifyProcess = Get-Process -Name "Spotify" -ErrorAction SilentlyContinue
    if ($SpotifyProcess) {
        throw "Spotify is running. Close Spotify completely, then run the installer again."
    }

    Write-Step "Preparing download..."
    New-Item -ItemType Directory -Path $Stage -Force | Out-Null
    New-Item -ItemType Directory -Path $ThemesRoot -Force | Out-Null

    $Files = @("theme.js", "user.css", "color.ini")
    foreach ($File in $Files) {
        $Url = "$RepoRaw/$File"
        $Destination = Join-Path $Stage $File
        Write-Host "Downloading $File ..."
        Invoke-WebRequest -Uri $Url -OutFile $Destination -UseBasicParsing

        if (-not (Test-Path $Destination) -or (Get-Item $Destination).Length -lt 10) {
            throw "Download validation failed for $File."
        }
    }

    # Basic content checks before changing the existing theme.
    if ((Get-Content -Path (Join-Path $Stage "color.ini") -Raw) -notmatch "\[BlackMoney\]") {
        throw "color.ini does not contain the [BlackMoney] color scheme."
    }

    Write-Step "Installing theme files..."
    if (Test-Path $Target) {
        $Backup = "$Target-backup-$(Get-Date -Format 'yyyyMMdd-HHmmss')"
        Copy-Item -Path $Target -Destination $Backup -Recurse -Force
        Write-Host "Existing theme backed up to: $Backup" -ForegroundColor Yellow
        Remove-Item -Path $Target -Recurse -Force
    }

    New-Item -ItemType Directory -Path $Target -Force | Out-Null
    foreach ($File in $Files) {
        Copy-Item -Path (Join-Path $Stage $File) -Destination (Join-Path $Target $File) -Force
    }

    Write-Step "Configuring Spicetify..."
    & spicetify config current_theme $ThemeName
    if ($LASTEXITCODE -ne 0) { throw "Could not set current_theme." }

    & spicetify config color_scheme $ThemeName
    if ($LASTEXITCODE -ne 0) { throw "Could not set color_scheme." }

    Write-Step "Applying theme..."
    & spicetify apply
    if ($LASTEXITCODE -ne 0) { throw "Spicetify apply failed. Review the Spicetify output above." }

    Write-Host "`nBLACK MONEY installed successfully!" -ForegroundColor Green
    Write-Host "Open Spotify to see the theme."
}
catch {
    Write-Host "`nINSTALLATION FAILED: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host "Your previous theme backup, if created, has been kept."
    exit 1
}
finally {
    if (Test-Path $Stage) {
        Remove-Item -Path $Stage -Recurse -Force -ErrorAction SilentlyContinue
    }
}
