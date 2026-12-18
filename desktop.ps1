param([string]$WebViewSdk=$env:SHESS_WEBVIEW2_SDK)
$ErrorActionPreference='Stop'
Set-Location $PSScriptRoot
if(!$WebViewSdk){$WebViewSdk=Join-Path $PSScriptRoot 'sdk/webview2'}
$dest=Join-Path $PSScriptRoot 'releases/Shess-1.12.1-Windows-x64'
New-Item -ItemType Directory -Force $dest|Out-Null
Copy-Item "$WebViewSdk/lib/net462/Microsoft.Web.WebView2.Core.dll","$WebViewSdk/lib/net462/Microsoft.Web.WebView2.WinForms.dll","$WebViewSdk/runtimes/win-x64/native/WebView2Loader.dll" -Destination $dest -Force
Copy-Item public "$dest/" -Recurse -Force
Copy-Item LICENSE "$dest/" -Force
& "$env:windir/Microsoft.NET/Framework64/v4.0.30319/csc.exe" /nologo /target:winexe /platform:x64 /win32icon:Shess.ico "/out:$dest/Shess.exe" /r:System.Net.Http.dll "/r:$dest/Microsoft.Web.WebView2.Core.dll" "/r:$dest/Microsoft.Web.WebView2.WinForms.dll" Desktop.cs
if($LASTEXITCODE){throw 'Desktop build failed'}
Copy-Item README.md,README.vi.md,THIRD_PARTY_NOTICES.md "$dest/" -Force
Compress-Archive -Path $dest -DestinationPath "$dest.zip" -Force
