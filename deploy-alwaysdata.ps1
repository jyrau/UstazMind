# UstazMind → alwaysdata.com: сайтты серверге жүктеу.
# Іске қосу: deploy-alwaysdata.bat файлын екі рет басыңыз
# (немесе: powershell -ExecutionPolicy Bypass -File deploy-alwaysdata.ps1 -Account АККАУНТ).
# Бірінші рет .env.alwaysdata файлын жасайды, екінші рет сайтты жүктеп, пакеттерді орнатады.
# SSH құпиясөзін екі рет сұрайды (жүктеу және орнату) — оны тек осы терезеге өзіңіз енгізесіз.
param(
  [string]$Account,
  [string]$User,
  [string]$Folder = 'ustazmind'
)
$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath $PSScriptRoot

# Серверге жүктелетін файлдар: тек сайтқа керектілері (.env, node_modules, test, logo жүктелмейді).
$Files = @(
  'index.html', 'script.js', 'style.css', 'questions.js', 'questions-extra.js', 'tvet.js', 'sw.js', 'manifest.webmanifest',
  'server.js', 'launcher.js', 'package.json', 'package-lock.json',
  'backend', 'assets', 'icons', 'tools/check-server.js'
)
# Компьютердегі .env-тен көшірілетін жолдар (Gemini мен Gmail).
$CopyKeys = @('GEMINI_API_KEY', 'GEMINI_MODEL', 'MAX_REQUESTS_PER_MINUTE', 'MAX_DAILY_REQUESTS',
  'SMTP_HOST', 'SMTP_PORT', 'SMTP_USER', 'SMTP_PASS', 'MAIL_FROM', 'BREVO_API_KEY')

function Read-EnvFile([string]$Path) {
  $map = @{}
  if (Test-Path -LiteralPath $Path) {
    foreach ($l in [IO.File]::ReadAllLines($Path)) {
      if ($l -match '^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$') { $map[$Matches[1]] = $Matches[2] }
    }
  }
  return $map
}
function Write-Utf8File([string]$Path, [string[]]$Lines) {
  [IO.File]::WriteAllText($Path, (($Lines -join "`n") + "`n"), (New-Object Text.UTF8Encoding($false)))
}
function Stop-Deploy([string]$Message) {
  Write-Host "`n$Message" -ForegroundColor Red
  exit 1
}

if (-not $Account) { $Account = Read-Host 'alwaysdata аккаунтының аты (сайт мекенжайы: https://АТЫ.alwaysdata.net)' }
$Account = $Account.Trim().ToLower()
if ($Account -notmatch '^[a-z0-9][a-z0-9_-]{0,63}$') { Stop-Deploy "Аккаунт аты қате: '$Account'" }
if (-not $User) { $User = $Account }
if ($User -notmatch '^[a-z0-9][a-z0-9_-]{0,63}$') { Stop-Deploy "SSH пайдаланушы аты қате: '$User'" }
if ($Folder -notmatch '^[A-Za-z0-9._-]+$') { Stop-Deploy "Бума аты қате: '$Folder'" }
foreach ($tool in 'ssh', 'scp', 'tar') {
  if (-not (Get-Command $tool -ErrorAction SilentlyContinue)) { Stop-Deploy "$tool табылмады. Windows: Параметры → Приложения → Дополнительные компоненты → «Клиент OpenSSH»." }
}

# ---------- 1. .env.alwaysdata ----------
$EnvFile = Join-Path $PSScriptRoot '.env.alwaysdata'
if (-not (Test-Path -LiteralPath $EnvFile)) {
  $sources = @((Join-Path $PSScriptRoot '.env'), 'C:\laragon\www\UstazMind\.env') | ForEach-Object { Read-EnvFile $_ }
  $bytes = New-Object byte[] 32
  [Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes)
  $secret = -join ($bytes | ForEach-Object { $_.ToString('x2') })
  $lines = foreach ($l in [IO.File]::ReadAllLines((Join-Path $PSScriptRoot '.env.alwaysdata.example'))) {
    $l = $l.Replace('ACCOUNT', $Account)
    if ($l -match '^([A-Z_]+)=$') {
      $k = $Matches[1]
      if ($k -eq 'APP_SECRET') { $l = "APP_SECRET=$secret" }
      elseif ($CopyKeys -contains $k) {
        $v = $sources | ForEach-Object { $_[$k] } | Where-Object { $_ } | Select-Object -Last 1
        if ($v) { $l = "$k=$v" }
      }
    } elseif ($l -match '^([A-Z_]+)=(.*)$' -and $CopyKeys -contains $Matches[1]) {
      $k = $Matches[1]
      $v = $sources | ForEach-Object { $_[$k] } | Where-Object { $_ } | Select-Object -Last 1
      if ($v) { $l = "$k=$v" }
    }
    $l
  }
  Write-Utf8File $EnvFile $lines
  Write-Host "`n.env.alwaysdata жасалды. Gemini мен Gmail жолдары компьютердегі .env-тен көшірілді." -ForegroundColor Green
  Write-Host 'Енді ашылған Блокнотта DB_PASSWORD= жолына alwaysdata MySQL құпиясөзін жазып, сақтаңыз'
  Write-Host '(alwaysdata: Databases → MySQL → Users). DB_USER басқа болса, оны да түзетіңіз.'
  Write-Host 'Сосын deploy-alwaysdata.bat файлын қайта іске қосыңыз.'
  Start-Process notepad.exe -ArgumentList "`"$EnvFile`""
  exit 0
}

$cfg = Read-EnvFile $EnvFile
if (-not $cfg['DB_PASSWORD']) { Stop-Deploy '.env.alwaysdata ішінде DB_PASSWORD бос. Блокнотта толтырып, қайта іске қосыңыз.' }
if (-not $cfg['DB_HOST'] -or $cfg['DB_HOST'] -notlike '*alwaysdata*') { Write-Host "Ескерту: DB_HOST = $($cfg['DB_HOST'])" -ForegroundColor Yellow }
if ("$($cfg['APP_SECRET'])".Length -lt 32) { Stop-Deploy '.env.alwaysdata ішінде APP_SECRET кемі 32 таңба болуы керек.' }
if (-not $cfg['BREVO_API_KEY'] -and -not ($cfg['SMTP_USER'] -and $cfg['SMTP_PASS'])) {
  Write-Host 'Ескерту: SMTP_USER/SMTP_PASS бос — тіркелу коды поштаға бармайды (тек сервер журналына жазылады).' -ForegroundColor Yellow
}

# ---------- 2. Архив ----------
foreach ($f in $Files) { if (-not (Test-Path -LiteralPath (Join-Path $PSScriptRoot $f))) { Stop-Deploy "Файл табылмады: $f" } }
$Archive = Join-Path ([IO.Path]::GetTempPath()) 'ustazmind-alwaysdata.tar.gz'
$EnvUpload = Join-Path ([IO.Path]::GetTempPath()) 'ustazmind-alwaysdata.env'
Remove-Item -LiteralPath $Archive, $EnvUpload -Force -ErrorAction SilentlyContinue
& tar.exe -czf $Archive -C $PSScriptRoot @Files
if ($LASTEXITCODE -ne 0) { Stop-Deploy 'Архив жасалмады.' }
Copy-Item -LiteralPath $EnvFile -Destination $EnvUpload
$size = [math]::Round((Get-Item -LiteralPath $Archive).Length / 1MB, 1)
Write-Host "`nАрхив дайын: $size МБ" -ForegroundColor Green

# ---------- 3. Жүктеу және орнату ----------
$SshHost = "ssh-$Account.alwaysdata.net"
$Target = "$User@$SshHost"
$SshOpts = @('-o', 'StrictHostKeyChecking=accept-new')
try {
  Write-Host "`n[1/2] Файлдар $SshHost серверіне жүктелуде. SSH құпиясөзін енгізіңіз (экранда көрінбейді):" -ForegroundColor Cyan
  & scp.exe @SshOpts $Archive $EnvUpload "${Target}:"
  if ($LASTEXITCODE -ne 0) { Stop-Deploy 'Жүктеу сәтсіз. alwaysdata: Remote access → SSH бөлімінде пайдаланушыны ашып, «password login» рұқсатын қосыңыз және құпиясөзді тексеріңіз.' }
} finally {
  Remove-Item -LiteralPath $Archive, $EnvUpload -Force -ErrorAction SilentlyContinue
}

$Remote = @(
  "mkdir -p ~/$Folder",
  "tar -xmzf ~/ustazmind-alwaysdata.tar.gz -C ~/$Folder",
  'rm -f ~/ustazmind-alwaysdata.tar.gz',
  "mv -f ~/ustazmind-alwaysdata.env ~/$Folder/.env",
  "chmod 600 ~/$Folder/.env",
  "cd ~/$Folder",
  'npm ci --omit=dev --no-audit --no-fund',
  'node tools/check-server.js'
) -join ' && '
Write-Host "`n[2/2] Пакеттер орнатылып, сервер тексерілуде. SSH құпиясөзін тағы бір рет енгізіңіз:" -ForegroundColor Cyan
& ssh.exe @SshOpts $Target $Remote
$remoteOk = $LASTEXITCODE -eq 0

Write-Host ''
if ($remoteOk) { Write-Host 'Сайт файлдары серверде дайын.' -ForegroundColor Green }
else { Write-Host 'Серверде ✗ белгісі бар жолдарды түзетіп, скриптті қайта іске қосыңыз.' -ForegroundColor Yellow }
Write-Host @"

alwaysdata панелінде (бір рет қана):
  Environment → Node.js: кемі 20 (әдепкі 24 жарайды)
  Web → Sites → Add a site (немесе бар сайтты ⚙ өзгерту):
    Addresses:          $Account.alwaysdata.net
    Type:               Node.js
    Command:            node /home/$Account/$Folder/launcher.js
    Working directory:  $Folder   (үй бумасына қатысты, /home/... жазбаңыз)
    SSL:                Force HTTPS — белгілеңіз
    Advanced:           Idle time — 0 (сайт ұйықтамауы үшін)
Әр жүктеуден кейін: Web → Sites → сайттың жанындағы Restart батырмасы.
Сайт: https://$Account.alwaysdata.net   Тексеру: https://$Account.alwaysdata.net/api/health
"@
