<#
.SYNOPSIS
    ProManage Manual Backup Script
.DESCRIPTION
    Backup Supabase database production ke file .sql.gz lokal.
    Retention otomatis: hapus backup > RETENTION_DAYS (default 30).
.EXAMPLE
    .\backup-manual.ps1
#>

$ErrorActionPreference = 'Stop'
$utf8 = New-Object System.Text.UTF8Encoding $false

$SCRIPT_DIR = Split-Path -Parent $MyInvocation.MyCommand.Path
$ROOT = Split-Path -Parent (Split-Path -Parent $SCRIPT_DIR)
$ENV_FILE = Join-Path $ROOT '.env.backup'
$BACKUP_DIR = Join-Path $ROOT 'backups'

function Write-Info { param([string]$msg) Write-Host "[INFO] $msg" -ForegroundColor Cyan }
function Write-OK { param([string]$msg) Write-Host "[OK] $msg" -ForegroundColor Green }
function Write-Err { param([string]$msg) Write-Host "[ERR] $msg" -ForegroundColor Red }

Write-Info "Checking pg_dump..."
try {
    $v = & pg_dump --version 2>&1
    Write-Info "Found: $v"
} catch {
    Write-Err "pg_dump tidak ditemukan di PATH."
    Write-Err "Install: choco install postgresql16 --params '/Password:postgres'"
    exit 1
}

if (-not (Test-Path -LiteralPath $ENV_FILE)) {
    Write-Err ".env.backup tidak ditemukan."
    Write-Err "Copy dulu: Copy-Item scripts\backup\.env.backup.template .env.backup"
    exit 1
}

Write-Info "Loading .env.backup..."
$envContent = [System.IO.File]::ReadAllText($ENV_FILE, $utf8)
$DB_URL = $null
$RETENTION_DAYS = 30

foreach ($line in $envContent -split "`r?`n") {
    $t = $line.Trim()
    if ($t -eq '') { continue }
    if ($t.StartsWith('#')) { continue }
    if ($t -match '^SUPABASE_DB_URL\s*=\s*"?([^"]+)"?$') { $DB_URL = $matches[1].Trim() }
    if ($t -match '^RETENTION_DAYS\s*=\s*(\d+)$') { $RETENTION_DAYS = [int]$matches[1] }
}

if (-not $DB_URL) {
    Write-Err "SUPABASE_DB_URL belum di-set atau masih placeholder."
    exit 1
}

if (-not (Test-Path -LiteralPath $BACKUP_DIR)) {
    [System.IO.Directory]::CreateDirectory($BACKUP_DIR) | Out-Null
}

$timestamp = Get-Date -Format 'yyyy-MM-dd_HHmmss'
$sqlFile = Join-Path $BACKUP_DIR "production_$timestamp.sql"
$gzFile = "$sqlFile.gz"

Write-Info "Running pg_dump..."
& pg_dump --no-owner --no-privileges --clean --if-exists --no-comments $DB_URL | Out-File -FilePath $sqlFile -Encoding UTF8

if ($LASTEXITCODE -ne 0) {
    Write-Err "pg_dump gagal (exit code $LASTEXITCODE)"
    exit 1
}

$sqlSize = (Get-Item -LiteralPath $sqlFile).Length
Write-Info "SQL dump size: $([Math]::Round($sqlSize / 1MB, 2)) MB"

if ($sqlSize -lt 100000) {
    Write-Err "SQL dump terlalu kecil (< 100 KB). Kemungkinan gagal."
    Remove-Item -LiteralPath $sqlFile -Force
    exit 1
}

Write-Info "Compressing..."
$inStream = [System.IO.File]::OpenRead($sqlFile)
$outStream = [System.IO.File]::Create($gzFile)
$gzip = New-Object System.IO.Compression.GZipStream($outStream, [System.IO.Compression.CompressionMode]::Compress)
try {
    $inStream.CopyTo($gzip)
} finally {
    $gzip.Close()
    $outStream.Close()
    $inStream.Close()
}
Remove-Item -LiteralPath $sqlFile -Force

$gzSize = (Get-Item -LiteralPath $gzFile).Length
Write-OK "Backup saved: backups\production_$timestamp.sql.gz ($([Math]::Round($gzSize / 1MB, 2)) MB)"

Write-Info "Retention cleanup (> $RETENTION_DAYS hari)..."
$cutoff = (Get-Date).AddDays(-$RETENTION_DAYS)
$oldFiles = Get-ChildItem -Path $BACKUP_DIR -Filter 'production_*.sql.gz' | Where-Object { $_.LastWriteTime -lt $cutoff }
foreach ($f in $oldFiles) { Remove-Item -LiteralPath $f.FullName -Force }
Write-Info "Deleted: $($oldFiles.Count) file lama"

$allBackups = Get-ChildItem -Path $BACKUP_DIR -Filter 'production_*.sql.gz'
$totalSize = ($allBackups | Measure-Object -Property Length -Sum).Sum

Write-Host ""
Write-OK "=== BACKUP SELESAI ==="
Write-Host "  File     : backups\production_$timestamp.sql.gz"
Write-Host "  Size     : $([Math]::Round($gzSize / 1MB, 2)) MB"
Write-Host "  Total    : $($allBackups.Count) backup ($([Math]::Round($totalSize / 1MB, 2)) MB)"
Write-Host "  Retention: $RETENTION_DAYS hari"
Write-Host ""