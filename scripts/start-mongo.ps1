$mongod = "C:\Users\Public\MongoDBPortable\mongodb-win32-x86_64-windows-8.0.13\bin\mongod.exe"
$dbpath = "C:\Users\Public\MongoDBData\db"
$logpath = "C:\Users\Public\MongoDBData\mongod.log"

if (-not (Test-Path $mongod)) {
  Write-Host "MongoDB portable binary not found at $mongod"
  Write-Host "Ask Codex to reinstall/start MongoDB portable."
  exit 1
}

New-Item -ItemType Directory -Path $dbpath -Force | Out-Null

$running = Get-Process mongod -ErrorAction SilentlyContinue
if ($running) {
  Write-Host "MongoDB is already running on this PC."
  exit 0
}

Start-Process -FilePath $mongod -ArgumentList @("--dbpath", $dbpath, "--bind_ip", "127.0.0.1", "--port", "27017", "--logpath", $logpath, "--logappend") -WindowStyle Hidden
Start-Sleep -Seconds 3

Write-Host "MongoDB started at mongodb://127.0.0.1:27017"
