Param(
    [string] $BackupFile,
    [string] $DbFile = "database.sqlite"
)

if (-not $BackupFile) {
    Write-Error "Please specify the backup file to restore. Example: .\restore-db.ps1 -BackupFile backups\database-20250101-120000.sqlite"
    exit 1
}

if (-not (Test-Path -Path $BackupFile)) {
    Write-Error "Backup file '$BackupFile' not found."
    exit 1
}

Copy-Item -Path $BackupFile -Destination $DbFile -Force -ErrorAction Stop
Write-Output "Restored backup '$BackupFile' to '$DbFile'"
