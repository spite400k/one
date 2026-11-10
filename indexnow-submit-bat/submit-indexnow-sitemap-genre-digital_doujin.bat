@echo off
pushd "%~dp0"
if not exist "indexnow-sitemap-genre-digital_doujin.json" (
  echo [ERROR] Missing: %~dp0indexnow-sitemap-genre-digital_doujin.json
  popd
  exit /b 1
)
echo Submitting %~dp0indexnow-sitemap-genre-digital_doujin.json to https://api.indexnow.org/IndexNow ...
curl.exe -sS -D - -X POST "https://api.indexnow.org/IndexNow" -H "Content-Type: application/json; charset=utf-8" --data-binary "@indexnow-sitemap-genre-digital_doujin.json"
set CURL_EXIT=%ERRORLEVEL%
echo.
if not %CURL_EXIT%==0 echo [ERROR] curl exit code: %CURL_EXIT%
popd
exit /b %CURL_EXIT%
