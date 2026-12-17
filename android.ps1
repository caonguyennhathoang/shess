$ErrorActionPreference='Stop'
Set-Location $PSScriptRoot
$bin=(Get-Item "$env:LOCALAPPDATA/Programs/Morphe Desktop/runtime/*/bin/java.exe" | Select-Object -First 1).Directory.FullName
$java="$bin/java.exe"
$bt='sdk/android-15'
$lib='sdk/android-35/android.jar'
$private="$env:LOCALAPPDATA/VanCo"
New-Item -Force -ItemType Directory -Path $private,classes,dex | Out-Null
if(!(Test-Path "$private/release.p12")){
 $env:VANCO_PASS=[guid]::NewGuid().ToString('N')
 ConvertFrom-SecureString (ConvertTo-SecureString $env:VANCO_PASS -AsPlainText -Force) | Set-Content "$private/pass.txt"
 & "$bin/keytool.exe" -genkeypair -alias vanco -keystore "$private/release.p12" -storepass:env VANCO_PASS -keyalg RSA -keysize 3072 -validity 10000 -dname CN=VanCo
}else{$env:VANCO_PASS=[System.Net.NetworkCredential]::new('',(Get-Content "$private/pass.txt"|ConvertTo-SecureString)).Password}
& $java -jar sdk/ecj.jar -proc:none -encoding UTF-8 -nowarn -1.8 -classpath $lib -d classes Main.java
if($LASTEXITCODE){throw 'java'}
$files=(Get-ChildItem classes -Filter *.class -Recurse).FullName
& $java -cp "$bt/lib/d8.jar" com.android.tools.r8.D8 --min-api 29 --lib $lib --output dex $files
if($LASTEXITCODE){throw 'dex'}
New-Item -ItemType Directory -Force dex/assets/data | Out-Null
Copy-Item public/data/masters-book.bin.gz dex/assets/data/masters-book.pack
& "$bt/aapt.exe" package -f -M AndroidManifest.xml -S res -A public -A dex/assets -I $lib -F dex/raw.apk
if($LASTEXITCODE){throw 'aapt'}
Push-Location dex
& ../sdk/android-15/aapt.exe add raw.apk classes.dex
Pop-Location
& "$bt/zipalign.exe" -f 4 dex/raw.apk dex/aligned.apk
& $java -jar "$bt/lib/apksigner.jar" sign --ks "$private/release.p12" --ks-pass env:VANCO_PASS --out VanCo.apk dex/aligned.apk
& $java -jar "$bt/lib/apksigner.jar" verify --verbose VanCo.apk
$env:VANCO_PASS=$null

