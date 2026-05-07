# Build a ZIP for Shopify Admin upload: zip root = assets, config, layout, locales, sections, snippets, templates
# Run: powershell -NoProfile -ExecutionPolicy Bypass -File .\pack-theme-for-shopify.ps1

$ErrorActionPreference = 'Stop'
$themeRoot = $PSScriptRoot
$includeDirs = @(
    'assets',
    'config',
    'layout',
    'locales',
    'sections',
    'snippets',
    'templates'
)

$stamp = Get-Date -Format 'yyyyMMdd-HHmmss'
$zipName = "shopify-theme-upload-$stamp.zip"
$zipPath = Join-Path $themeRoot $zipName
$temp = Join-Path ([System.IO.Path]::GetTempPath()) "shopify-theme-pack-$stamp"

try {
    New-Item -ItemType Directory -Path $temp -Force | Out-Null
    foreach ($dir in $includeDirs) {
        $src = Join-Path $themeRoot $dir
        if (Test-Path -LiteralPath $src) {
            Copy-Item -LiteralPath $src -Destination (Join-Path $temp $dir) -Recurse -Force
        }
    }

    if (-not (Test-Path -LiteralPath (Join-Path $temp 'config'))) {
        throw 'Missing config folder. Run this script from the theme root (same folder as config).'
    }

    if (Test-Path -LiteralPath $zipPath) {
        Remove-Item -LiteralPath $zipPath -Force
    }

    # Compress-Archive uses backslashes in entry names; Shopify expects "layout/theme.liquid" (forward slashes).
    Add-Type -AssemblyName System.IO.Compression
    $zipStream = [IO.File]::Open($zipPath, [IO.FileMode]::Create, [IO.FileAccess]::Write)
    $zipArchive = [System.IO.Compression.ZipArchive]::new($zipStream, [System.IO.Compression.ZipArchiveMode]::Create)
    try {
        Get-ChildItem -LiteralPath $temp -Recurse -File | ForEach-Object {
            $fullPath = $_.FullName
            $relative = $fullPath.Substring($temp.Length).TrimStart([char]0x005C, [char]0x002F)
            $entryName = $relative -replace '\\', '/'
            $entry = $zipArchive.CreateEntry(
                $entryName,
                [System.IO.Compression.CompressionLevel]::Optimal
            )
            $entryStream = $entry.Open()
            try {
                $fileStream = [IO.File]::OpenRead($fullPath)
                try {
                    $fileStream.CopyTo($entryStream)
                } finally {
                    $fileStream.Dispose()
                }
            } finally {
                $entryStream.Dispose()
            }
        }
    } finally {
        $zipArchive.Dispose()
        $zipStream.Dispose()
    }

    Write-Host ''
    Write-Host "Created: $zipPath" -ForegroundColor Green
    Write-Host 'Upload this ZIP in Shopify Admin. Unzipped first level should be config, layout, templates, ...' -ForegroundColor Cyan
}
finally {
    if (Test-Path -LiteralPath $temp) {
        Remove-Item -LiteralPath $temp -Recurse -Force -ErrorAction SilentlyContinue
    }
}
