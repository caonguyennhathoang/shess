@echo off
cd /d "%~dp0"
call node_modules\.bin\esbuild.cmd app.js --bundle --outfile=public/app.js --alias:@=./upstream/src
