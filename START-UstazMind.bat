@echo off
chcp 65001 >nul
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js табылмады.
  echo Laragon: Menu ^> Tools ^> Path ^> Add Laragon to Path, сосын осы файлды қайта ашыңыз.
  echo Немесе Laragon Terminal ашып, осы бумада "npm start" деп жазыңыз.
  pause
  exit /b 1
)
if not exist ".env" (
  copy /y ".env.example" ".env" >nul
  echo .env файлы жасалды. AI үшін ішіне GEMINI_API_KEY енгізіңіз.
)
if not exist "node_modules\mysql2" (
  echo Қажетті пакеттер орнатылуда ^(mysql2, nodemailer^), бір рет қана...
  call npm install --no-audit --no-fund
  if errorlevel 1 (
    echo npm install орындалмады. Интернетті тексеріп, қайта ашыңыз.
    pause
    exit /b 1
  )
)
echo UstazMind іске қосылуда... MySQL үшін Laragon-да "Start All" басулы болуы керек.
node launcher.js
pause
