# ARK Image Renamer Script
# Run this script to rename images to English names

$assets = "D:\Desktop\网页界面 - 副本 - 副本\assets"
Set-Location $assets

# Get all image files (excluding system files)
$images = Get-ChildItem | Where-Object { 
    $_.Extension -match "\.(jpg|jpeg|png|webp|gif)$" -and 
    $_.Name -notmatch "^(country-flags|password-page)"
}

Write-Host "Found $($images.Count) images to rename" -ForegroundColor Green
Write-Host ""

# Define mapping based on filename patterns and file sizes
$mapping = @{
    # tuned-bass-champions.png - already correct name
    "tuned-bass-champions.png" = "tuned-bass-champions.png"
}

# Process each file
foreach ($img in $images) {
    $oldName = $img.Name
    $sizeKB = [math]::Round($img.Length / 1KB, 2)
    $newName = $null
    
    # Identify by filename patterns
    switch -Regex ($oldName) {
        "tuned-bass-champions" { 
            $newName = "tuned-bass-champions.png" 
        }
        "ǩ" {  # 签名
            if ($oldName -match "2") { $newName = "signature-2.png" }
            else { $newName = "signature.png" }
        }
        "ͼ" {  # 主图
            $newName = "hero-bg.jpg"
        }
        "ﱳ" {  # 背景
            if ($sizeKB -gt 2000) { $newName = "video-poster.jpg" }
            else { $newName = "angler-hero.jpg" }
        }
        "ҳ" {  # 详情页
            $newName = "lifestyle-banner.png"
        }
        "Ϊս" {  # 为战而生
            $newName = "perform-title.png"
        }
        "Ƶ" {  # 视频
            $newName = "perform-bg.jpg"
        }
        "^\." {  # 只有一个特殊字符开头的
            if ($sizeKB -gt 5000) { $newName = "product-main.jpg" }
            elseif ($sizeKB -gt 3000) { $newName = "product-1.jpg" }
            elseif ($sizeKB -gt 2000) { $newName = "product-2.jpg" }
            elseif ($sizeKB -gt 1000) { $newName = "product-3.jpg" }
            else { $newName = "product-4.jpg" }
        }
        "2\.(jpg|png)" {  # 以2结尾的
            if ($oldName -match "bc") { $newName = "category-reels.jpg" }
            else { $newName = "product-4.jpg" }
        }
        "1\." {  # 以1结尾的
            $newName = "promo-2.png"
        }
        "bc" {  # 包含bc的
            if ($oldName -match "2") { $newName = "category-reels.jpg" }
            else { $newName = "category-rods.jpg" }
        }
        default {
            # Assign by size if pattern not recognized
            if ($sizeKB -gt 5000) { $newName = "product-main.jpg" }
            elseif ($sizeKB -gt 3000) { $newName = "promo-1.png" }
            elseif ($sizeKB -gt 2000) { $newName = "promo-3.png" }
            elseif ($sizeKB -gt 1000) { $newName = "promo-4.png" }
            elseif ($sizeKB -gt 500) { $newName = "promo-5.png" }
            else { $newName = "promo-6.png" }
        }
    }
    
    if ($newName -and ($oldName -ne $newName)) {
        Write-Host "Renaming: $oldName ($sizeKB KB) -> $newName" -ForegroundColor Yellow
        try {
            Rename-Item $oldName $newName -Force
            Write-Host "  ✓ Success" -ForegroundColor Green
        } catch {
            Write-Host "  ✗ Failed: $_" -ForegroundColor Red
        }
    } else {
        Write-Host "Keeping: $oldName ($sizeKB KB)" -ForegroundColor Cyan
    }
}

Write-Host ""
Write-Host "Renaming complete!" -ForegroundColor Green
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Yellow
Write-Host "1. Refresh your browser at http://127.0.0.1:9292" -ForegroundColor White
Write-Host "2. Check if images display correctly" -ForegroundColor White
Write-Host "3. If some images are wrong, manually rename them in the assets folder" -ForegroundColor White
