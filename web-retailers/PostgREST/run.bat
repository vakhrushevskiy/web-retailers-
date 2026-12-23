@echo off
setlocal
cd /d "%~dp0"

rem PostgreSQL 18 is used in the development environment.
rem If PostgreSQL is installed in another folder/version, update PG_BIN.
set "PG_BIN=C:\Program Files\PostgreSQL\18\bin"
if exist "%PG_BIN%\libpq.dll" set "PATH=%PG_BIN%;%PATH%"

postgrest postgrest.conf
if errorlevel 1 pause
