<#
.SYNOPSIS
    ProManage Restore Script (DESTRUCTIVE)
.DESCRIPTION
    Restore database dari file .sql.gz. Overwrite semua data di target.
.PARAMETER BackupFile
    Path ke file .sql.gz atau .sql
.PARAMETER TargetUrl
    Optional. Default = baca dari .env.backup (production).
    Untuk restore ke local test: postgresql://postgres:postgres@localhost:5432/promanage_test
.EXAMPLE
    .\restore-manual.ps1 -BackupFile .\backups\production_2026-10-08_230000.sql.gz
    .\restore-manual.ps1 -BackupFile .\backups\latest.sql.gz -TargetUrl "postgresql://postgres:postgres@localhost:5432/test"
#>

param(
    [Parameter(Mandatory=$true)]
    [string]$BackupFile,

    [string]$TargetUrl = ''
)

$ErrorActionPreference = 'Stop'
$utf8 = New-Object System.Text.UTF8Encoding $false

function Write-Info { param([string]$msg) Write-Host "[INFO] $msg" -ForegroundColor Cyan }
function Write-OK { param([string]$msg) Write-Host "[OK] $msg" -ForegroundColor Green }
function Write-Err { param([string]$msg) Write-Host "[ERR] $msg" -ForegroundColor Red }
function Write-Warn { param([string]$msg) Write-Host "[WARN] $msg" -ForegroundColor Yellow }

# 1. Resolve BackupFile
if (-not [System.IO.Path]::IsPathRooted($BackupFile)) {
    $BackupFile = Join-Path (Get-Location) $BackupFile
}

if (-not (Test-Path -LiteralPath $BackupFile)) {
    Write-Err "File tidak ditemukan: $BackupFile"
    exit 1
}

$fileInfo = Get-Item -LiteralPath $BackupFile
Write-Info "File    : $($fileInfo.Name)"
Write-Info "Size    : $([Math]::Round($fileInfo.Length / 1MB, 2)) MB"
Write-Info "Created : $($fileInfo.LastWriteTime)"

# 2. Resolve TargetUrl
$SCRIPT_DIR = Split-Path -Parent $MyInvocation.MyCommand.Path
$ROOT = Split-Path -Parent (Split-Path -Parent $SCRIPT_DIR)
$ENV_FILE = Join-Path $ROOT '.env.backup'

if (-not $TargetUrl) {
    if (-not (Test-Path -LiteralPath $ENV_FILE)) {
        Write-Err ".env.backup tidak ditemukan. Setup dulu atau berikan -TargetUrl."
        exit 1
    }
    $envContent = [System.IO.File]::ReadAllText($ENV_FILE, $utf8)
    foreach ($line in $envContent -split "`r?`n") {
        $t = $line.Trim()
        if ($t -match '^SUPABASE_DB_URL\s*=\s*"?([^"]+)"?$') {
            $TargetUrl = $matches[1].Trim()
            break
        }
    }
}

if (-not $TargetUrl) {
    Write-Err "TargetUrl tidak dapat di-resolve."
    exit 1
}

# 3. Detect production + confirm
$isProduction = $TargetUrl -match 'supabase\.co'
if ($isProduction) {
    Write-Host ""
    Write-Warn "======================================================="
    Write-Warn "  WARNING: TARGET = PRODUCTION"
    Write-Warn "  Semua data di production akan DI-OVERWRITE."
    Write-Warn "======================================================="
    Write-Host ""
    $confirm = Read-Host "Ketik 'RESTORE TO PRODUCTION' untuk lanjut"
    if ($confirm -ne 'RESTORE TO PRODUCTION') {
        Write-Err "Dibatalkan."
        exit 1
    }
} else {
    Write-Info "Target (non-production): OK"
}

# 4. Decompress if .gz
$sqlFile = $BackupFile
if ($BackupFile -match '\.gz$') {
    Write-Info "Decompressing..."
    $tempSql = [System.IO.Path]::GetTempFileName() + '.sql'

    $inStream = [System.IO.File]::OpenRead($BackupFile)
    $gzStream = New-Object System.IO.Compression.GZipStream($inStream, [System.IO.Compression.CompressionMode]::Decompress)
    $outStream = [System.IO.File]::Create($tempSql)
    try {
        $gzStream.CopyTo($outStream)
    } finally {
        $outStream.Close()
        $gzStream.Close()
        $inStream.Close()
    }
    $sqlFile = $tempSql
    $tempSize = (Get-Item -LiteralPath $sqlFile).Length
    Write-Info "Decompressed: $([Math]::Round($tempSize / 1MB, 2)) MB"
}

# 5. Check psql available
try {
    $v = & psql --version 2>&1
    Write-Info "Found: $v"
} catch {
    Write-Err "psql tidak ditemukan di PATH."
    if ($sqlFile -ne $BackupFile) { Remove-Item -LiteralPath $sqlFile -Force -ErrorAction SilentlyContinue }
    exit 1
}

# 6. Run restore
Write-Info "Running psql restore..."
Write-Host ""

& psql $TargetUrl -f $sqlFile

if ($LASTEXITCODE -ne 0) {
    Write-Err "Restore gagal (exit code $LASTEXITCODE)"
    if ($sqlFile -ne $BackupFile) { Remove-Item -LiteralPath $sqlFile -Force -ErrorAction SilentlyContinue }
    exit 1
}

# Cleanup temp
if ($sqlFile -ne $BackupFile) { Remove-Item -LiteralPath $sqlFile -Force -ErrorAction SilentlyContinue }

Write-Host ""
Write-OK "=== RESTORE SELESAI ==="
Write-Host ""
Write-Info "Verify dengan query berikut:"
Write-Host "  psql `"<target-url>`" -c `"SELECT COUNT(*) FROM tasks;`""
Write-Host "  psql `"<target-url>`" -c `"SELECT COUNT(*) FROM evm_snapshots;`""
Write-Host "  psql `"<target-url>`" -c `"SELECT COUNT(*) FROM variance_narratives;`""
Write-Host ""