param(
 [string]$Sdk=$env:SHESS_ANDROID_SDK,
 [string]$JavaBin='',
 [string]$SigningDirectory=(Join-Path $env:LOCALAPPDATA 'VanCo')
)
$ErrorActionPreference='Stop'
Set-Location $PSScriptRoot
if(!$Sdk){$Sdk=Join-Path $PSScriptRoot 'sdk'}
$Sdk=(Resolve-Path $Sdk).Path
if(!$JavaBin){
 if($env:JAVA_HOME){$JavaBin=Join-Path $env:JAVA_HOME 'bin'}
 else{$JavaBin=Split-Path (Get-Command java.exe -ErrorAction Stop).Source}
}
$java=Join-Path $JavaBin 'java.exe'
$bt=Join-Path $Sdk 'android-15'
$lib=Join-Path $Sdk 'android-35/android.jar'
function Check-BuildStep($name){if($LASTEXITCODE){throw "$name failed"}}
New-Item -Force -ItemType Directory -Path classes,dex,releases |Out-Null
if(!(Test-Path -LiteralPath $SigningDirectory)){New-Item -ItemType Directory -Force -Path $SigningDirectory|Out-Null}
$key=Join-Path $SigningDirectory 'release.p12'
$passFile=Join-Path $SigningDirectory 'pass.txt'
$previousPassword=$env:SHESS_SIGNING_PASSWORD
try{
 if(!(Test-Path -LiteralPath $key)){
  $env:SHESS_SIGNING_PASSWORD=[guid]::NewGuid().ToString('N')
  ConvertFrom-SecureString (ConvertTo-SecureString $env:SHESS_SIGNING_PASSWORD -AsPlainText -Force)|Set-Content -LiteralPath $passFile
  & (Join-Path $JavaBin 'keytool.exe') -genkeypair -alias vanco -keystore $key -storepass:env SHESS_SIGNING_PASSWORD -keyalg RSA -keysize 3072 -validity 10000 -dname CN=Shess
  Check-BuildStep 'Create local signing key'
 }elseif(!$env:SHESS_SIGNING_PASSWORD){
  $secret=Get-Content -LiteralPath $passFile |ConvertTo-SecureString
  $env:SHESS_SIGNING_PASSWORD=[System.Net.NetworkCredential]::new('',$secret).Password
 }
 & $java -jar (Join-Path $Sdk 'ecj.jar') -proc:none -encoding UTF-8 -nowarn -1.8 -classpath $lib -d classes Main.java
 Check-BuildStep 'Java compile'
 $files=(Get-ChildItem classes -Filter *.class -Recurse).FullName
 & $java -cp (Join-Path $bt 'lib/d8.jar') com.android.tools.r8.D8 --min-api 29 --lib $lib --output dex $files
 Check-BuildStep 'DEX compile'
 New-Item -ItemType Directory -Force dex/assets/data |Out-Null
 Copy-Item public/data/masters-book.bin.gz dex/assets/data/masters-book.pack -Force
 & (Join-Path $bt 'aapt.exe') package -f -M AndroidManifest.xml -S res -A public -A dex/assets -I $lib -F dex/raw.apk
 Check-BuildStep 'Android resources'
 Push-Location dex
 try{& (Join-Path $bt 'aapt.exe') add raw.apk classes.dex;Check-BuildStep 'DEX package'}finally{Pop-Location}
 & (Join-Path $bt 'zipalign.exe') -f 4 dex/raw.apk dex/aligned.apk
 Check-BuildStep 'ZIP alignment'
 & $java -jar (Join-Path $bt 'lib/apksigner.jar') sign --ks $key --ks-pass env:SHESS_SIGNING_PASSWORD --out releases/Shess-1.12.1.apk dex/aligned.apk
 Check-BuildStep 'APK signing'
 & $java -jar (Join-Path $bt 'lib/apksigner.jar') verify releases/Shess-1.12.1.apk
 Check-BuildStep 'APK verification'
}finally{$env:SHESS_SIGNING_PASSWORD=$previousPassword}
