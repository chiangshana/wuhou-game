@echo off
chcp 65001 >nul
echo.
echo  ================================================
echo   吳侯的遊戲 — 安裝並啟動開發伺服器
echo  ================================================
echo.

where node >nul 2>&1
if errorlevel 1 (
    echo  [錯誤] 找不到 Node.js。
    echo  請前往 https://nodejs.org 下載並安裝 LTS 版本後重試。
    echo.
    pause
    exit /b 1
)

for /f "tokens=*" %%v in ('node -v') do set NODE_VER=%%v
echo  Node.js 版本：%NODE_VER%
echo.

echo  正在安裝套件...
call npm install
if errorlevel 1 (
    echo.
    echo  [錯誤] npm install 失敗，請檢查網路連線後重試。
    pause
    exit /b 1
)

echo.
echo  安裝完成。啟動開發伺服器...
echo  開啟瀏覽器前往 http://localhost:5173
echo.
call npm run dev
