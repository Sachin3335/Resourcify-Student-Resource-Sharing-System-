Param(
    [string] $DbFile = "database.sqlite",
    [string] $BackupDir = "backups"
)

# Ensure running from project root where the DB file exists
if (-not (Test-Path -Path $DbFile)) {
    Write-Error "Database file '$DbFile' not found in current directory: $(Get-Location)"
    exit 1
}

if (-not (Test-Path -Path $BackupDir)) {
    New-Item -ItemType Directory -Path $BackupDir | Out-Null
}

$timestamp = Get-Date -Format "yyyyMMdd-HHmmss"
$dest = Join-Path $BackupDir ("database-$timestamp.sqlite")

Copy-Item -Path $DbFile -Destination $dest -ErrorAction Stop
Write-Output "Backup created: $dest"
