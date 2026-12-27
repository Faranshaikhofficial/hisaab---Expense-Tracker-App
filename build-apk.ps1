# Builds ExpenseTracker.apk cleanly using Gradle 8.14.3 + AGP 8.13.0 + bundled ML Kit OCR.
$ErrorActionPreference = "Stop"

$ROOT = Split-Path -Parent $MyInvocation.MyCommand.Path
$ANDROID = Join-Path $ROOT "android"
$ASSETS = Join-Path $ANDROID "app\src\main\assets\www"
$SDK = "$env:LOCALAPPDATA\Android\Sdk"
$JAVA_HOME_DIR = "C:\Program Files\Java\jdk-21.0.12.1"

# Locate cached Gradle 8.14.3 binary
$GRADLE_DIST = Get-ChildItem "$env:USERPROFILE\.gradle\wrapper\dists\gradle-8.14.3-all" -Directory -ErrorAction SilentlyContinue | Select-Object -First 1
if (-not $GRADLE_DIST) { throw "Cached Gradle 8.14.3 not found." }
$GRADLE_BAT = Join-Path $GRADLE_DIST.FullName "gradle-8.14.3\bin\gradle.bat"
if (-not (Test-Path $GRADLE_BAT)) { throw "gradle.bat not found at $GRADLE_BAT" }

Write-Host "[1/3] Syncing web assets to Android app/src/main/assets/www..."
if (Test-Path $ASSETS) { Remove-Item $ASSETS -Recurse -Force }
New-Item -ItemType Directory -Force -Path $ASSETS | Out-Null
Copy-Item (Join-Path $ROOT "index.html") $ASSETS
Copy-Item (Join-Path $ROOT "style.css") $ASSETS
Copy-Item (Join-Path $ROOT "gooey-ui.js") $ASSETS
Copy-Item (Join-Path $ROOT "script.js") $ASSETS
Copy-Item (Join-Path $ROOT "manifest.json") $ASSETS
Copy-Item (Join-Path $ROOT "sw.js") $ASSETS
if (Test-Path (Join-Path $ROOT "icons")) {
    Copy-Item (Join-Path $ROOT "icons") (Join-Path $ASSETS "icons") -Recurse
}

# Ensure local.properties points to the installed Android SDK
$sdkEscaped = $SDK -replace '\\', '\\'
"sdk.dir=$sdkEscaped" | Set-Content -Path (Join-Path $ANDROID "local.properties") -Encoding ASCII

Write-Host "[2/3] Running Gradle assembleDebug (includes ML Kit OCR)..."
$env:JAVA_HOME = $JAVA_HOME_DIR
$env:ANDROID_HOME = $SDK
$env:ANDROID_SDK_ROOT = $SDK

Push-Location $ANDROID
try {
    & $GRADLE_BAT assembleDebug --no-daemon --stacktrace
    if ($LASTEXITCODE -ne 0) { throw "Gradle build failed with exit code $LASTEXITCODE" }
} finally {
    Pop-Location
}

Write-Host "[3/3] Copying APK to d:\expencetracker\ExpenseTracker.apk..."
$BUILT_APK = Join-Path $ANDROID "app\build\outputs\apk\debug\app-debug.apk"
if (-not (Test-Path $BUILT_APK)) { throw "Built APK missing at $BUILT_APK" }
$OUT_APK = Join-Path $ROOT "ExpenseTracker.apk"
Copy-Item $BUILT_APK $OUT_APK -Force

$info = Get-Item $OUT_APK
Write-Host ""
Write-Host "SUCCESS! Built: $($info.FullName) ($([math]::Round($info.Length / 1MB, 2)) MB)"
