# Builds web-optimised images from the full-size PNG masters in public/images.
# Uses only the .NET imaging that ships with Windows (no npm dependency).
# Run from the repo root:  powershell -ExecutionPolicy Bypass -File scripts/optimize-images.ps1
Add-Type -AssemblyName System.Drawing
$ErrorActionPreference = 'Stop'
$img = Join-Path (Get-Location) 'public\images'
$jpeg = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' }

function Save-Resized($srcPath, $dstPath, $w, $h, $quality, $srcRect = $null, $bg = $null) {
  $src = [System.Drawing.Image]::FromFile($srcPath)
  try {
    if (-not $srcRect) { $srcRect = New-Object System.Drawing.Rectangle 0, 0, $src.Width, $src.Height }
    $bmp = New-Object System.Drawing.Bitmap $w, $h
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.InterpolationMode = 'HighQualityBicubic'; $g.SmoothingMode = 'HighQuality'; $g.PixelOffsetMode = 'HighQuality'
    if ($bg) { $g.Clear($bg) }
    $g.DrawImage($src, (New-Object System.Drawing.Rectangle 0, 0, $w, $h), $srcRect, 'Pixel')
    $g.Dispose()
    if ($dstPath -like '*.png') { $bmp.Save($dstPath, [System.Drawing.Imaging.ImageFormat]::Png) }
    else {
      $p = New-Object System.Drawing.Imaging.EncoderParameters 1
      $p.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter ([System.Drawing.Imaging.Encoder]::Quality), ([long]$quality)
      $bmp.Save($dstPath, $jpeg, $p)
    }
    $bmp.Dispose()
  } finally { $src.Dispose() }
  '{0,-38} {1,7:N0} KB' -f (Split-Path $dstPath -Leaf), ((Get-Item $dstPath).Length / 1KB)
}

# 1536x1024 card / section images -> 768x512 JPEG
$cards = 'Ant','Bed-Bug','Bird','Cockroach','Dog-ticks','Fly','General-Pest-Control','Lizard','Mosquito','Rodent',
         'Silverfish','Snake','Spider','Stored-Product','Termite','Wasp-Bee',
         'commercial-pest-control','ecofriendly-pest-control','herbal-pest-control','residential-pest-control'
foreach ($n in $cards) { Save-Resized "$img\$n.png" "$img\$n.jpg" 768 512 80 }

# Portrait about image (1024x1536) -> 600x900
Save-Resized "$img\about.png" "$img\about.jpg" 600 900 80


# Social share image 1200x630 (centre crop of the general pest control artwork)
$crop = New-Object System.Drawing.Rectangle 0, 109, 1536, 806
Save-Resized "$img\General-Pest-Control.png" "$img\og-image.jpg" 1200 630 82 $crop

# Favicons from the shield mark on the left of the logo
$shield = New-Object System.Drawing.Rectangle 0, 4, 193, 193
$white = [System.Drawing.Color]::White
Save-Resized "$img\logo.png" "$img\favicon-16x16.png" 16 16 0 $shield $white
Save-Resized "$img\logo.png" "$img\favicon-32x32.png" 32 32 0 $shield $white
Save-Resized "$img\logo.png" "$img\favicon-48x48.png" 48 48 0 $shield $white
Save-Resized "$img\logo.png" "$img\apple-touch-icon.png" 180 180 0 $shield $white
Save-Resized "$img\logo.png" "$img\icon-192.png" 192 192 0 $shield $white
Save-Resized "$img\logo.png" "$img\icon-512.png" 512 512 0 (New-Object System.Drawing.Rectangle 0, 4, 193, 193) $white

# favicon.ico (PNG-in-ICO container, 48x48) at site root
$png = [IO.File]::ReadAllBytes("$img\favicon-48x48.png")
$ms = New-Object IO.MemoryStream; $bw = New-Object IO.BinaryWriter $ms
$bw.Write([uint16]0); $bw.Write([uint16]1); $bw.Write([uint16]1)
$bw.Write([byte]48); $bw.Write([byte]48); $bw.Write([byte]0); $bw.Write([byte]0)
$bw.Write([uint16]1); $bw.Write([uint16]32); $bw.Write([uint32]$png.Length); $bw.Write([uint32]22)
$bw.Write($png); $bw.Flush()
[IO.File]::WriteAllBytes((Join-Path (Get-Location) 'public\favicon.ico'), $ms.ToArray())
'favicon.ico written'
