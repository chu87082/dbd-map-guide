@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo 正在检查文件改动...
git status -s
git add -A
git diff --cached --quiet
if %errorlevel%==0 (
  echo 当前没有新的修改需要推送。
  pause
  goto :eof
)
set /p MSG=请输入更新说明（直接回车则使用默认说明）: 
if "%MSG%"=="" set MSG=Update map guide
git commit -m "%MSG%"
echo 正在推送到 GitHub（Cloudflare Pages 将自动同步更新）...
git push -u origin main
echo.
echo 推送完成！等待约 30~60 秒刷新线上网页即可看到最新版。
pause
