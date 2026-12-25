# Builds android\build\JukeboxBingo.apk with the Android SDK tools; add -Install <ip:port> to put it on the Shield.
param([string]$Install, [string]$Adb = "adb")
$ErrorActionPreference = "Stop"
$sdk = if ($env:ANDROID_HOME) { $env:ANDROID_HOME } else { "$env:LOCALAPPDATA\Android\Sdk" }
$tools = "$sdk\build-tools\36.0.0"
$jar = "$sdk\platforms\android-36\android.jar"
$out = "$PSScriptRoot\build"
$key = "$env:USERPROFILE\.android\debug.keystore"

function Run { $exe, $rest = $args; & $exe @rest; if ($LASTEXITCODE) { throw "$exe failed ($LASTEXITCODE)" } }

if (Test-Path $out) { Remove-Item $out -Recurse -Force }
New-Item -ItemType Directory "$out\classes" -Force | Out-Null
if (-not (Test-Path $key)) {
    Run keytool -genkeypair -keystore $key -storepass android -keypass android -alias androiddebugkey -keyalg RSA -validity 10000 -dname "CN=Android Debug"
}
Run "$tools\aapt2.exe" compile --dir "$PSScriptRoot\res" -o "$out\res.zip"
Run "$tools\aapt2.exe" link --debug-mode -I $jar --manifest "$PSScriptRoot\AndroidManifest.xml" -o "$out\base.apk" "$out\res.zip"
Run javac -nowarn "-Xlint:-options" -source 11 -target 11 -classpath $jar -d "$out\classes" "$PSScriptRoot\src\MainActivity.java"
$classes = (Get-ChildItem "$out\classes" -Recurse -Filter *.class).FullName
Run "$tools\d8.bat" --min-api 28 --lib $jar --output $out @classes
Push-Location $out
try { Run "$tools\aapt.exe" add base.apk classes.dex | Out-Null } finally { Pop-Location }
Run "$tools\zipalign.exe" -f 4 "$out\base.apk" "$out\JukeboxBingo.apk"
Run "$tools\apksigner.bat" sign --ks $key --ks-pass pass:android "$out\JukeboxBingo.apk"
Run "$tools\apksigner.bat" verify "$out\JukeboxBingo.apk"
Write-Host "Built $out\JukeboxBingo.apk"
if ($Install) { Run $Adb -s $Install install --no-incremental -r "$out\JukeboxBingo.apk" }
