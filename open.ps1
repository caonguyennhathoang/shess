Set-Location $PSScriptRoot
$url='http://127.0.0.1:17864/'
try{Invoke-WebRequest -UseBasicParsing "$($url)index.html" -TimeoutSec 2 | Out-Null}
catch{Start-Process -WindowStyle Hidden -FilePath node.exe -ArgumentList 'server.cjs' -WorkingDirectory $PSScriptRoot
Start-Sleep -Milliseconds 800}
Start-Process -FilePath 'C:\Program Files\Google\Chrome\Application\chrome.exe' -ArgumentList "--app=$url"
