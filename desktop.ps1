$ErrorActionPreference='Stop'
Set-Location $PSScriptRoot
$deps='sdk/webview2'
Copy-Item "$deps/lib/net462/Microsoft.Web.WebView2.Core.dll","$deps/lib/net462/Microsoft.Web.WebView2.WinForms.dll","$deps/runtimes/win-x64/native/WebView2Loader.dll" -Destination .
Add-Type -AssemblyName System.Drawing
$img=New-Object Drawing.Bitmap(96,96)
$g=[Drawing.Graphics]::FromImage($img)
$g.SmoothingMode='AntiAlias'
$g.FillEllipse([Drawing.Brushes]::OliveDrab,1,1,94,94)
$shape=New-Object Drawing.Drawing2D.GraphicsPath
$shape.AddLines([Drawing.Point[]]@('31,68','47,43','30,51','21,43','37,24','38,13'))
$shape.AddBezier(38,13,74,21,76,44,68,68)
$g.FillPath([Drawing.Brushes]::White,$shape)
$g.FillEllipse([Drawing.Brushes]::Black,38,29,6,5)
$g.FillRectangle([Drawing.Brushes]::White,27,70,45,7)
$file=[IO.File]::Create("$PWD/VanCo.ico")
[Drawing.Icon]::FromHandle($img.GetHicon()).Save($file)
$file.Close();$g.Dispose();$img.Dispose()
& "$env:windir/Microsoft.NET/Framework64/v4.0.30319/csc.exe" /nologo /target:winexe /platform:x64 /win32icon:VanCo.ico /out:VanCo.exe /r:System.Net.Http.dll /r:Microsoft.Web.WebView2.Core.dll /r:Microsoft.Web.WebView2.WinForms.dll Desktop.cs
if($LASTEXITCODE){throw 'Build failed'}
