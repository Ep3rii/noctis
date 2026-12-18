# Gera todos os PNGs do Noctis: lua crescente sobre um disco.
# Os nomes de arquivo dr_*.png são mantidos porque o código herdado
# (manifest e icon-manager) os referencia; só o desenho é do Noctis.
#
# Uso: powershell -ExecutionPolicy Bypass -File tasks/noctis/generate-noctis-icons.ps1

param(
    [string]$ExtensionIconsDir = (Join-Path $PSScriptRoot '..\..\src\icons'),
    [string]$UiImagesDir = (Join-Path $PSScriptRoot '..\..\src\ui\assets\images'),
    [string]$NightColorHex = '#16213E',
    [string]$MoonlightColorHex = '#F4E7B4'
)

$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing

# Abaixo deste tamanho a estrela vira ruído; só a lua é desenhada.
$MinimumIconSizeForStar = 38

function Write-NoctisIconLog([string]$EventName, [hashtable]$Fields) {
    $Fields['event'] = $EventName
    Write-Output ($Fields | ConvertTo-Json -Compress)
}

function New-NoctisCrescentRegion([float]$IconSize) {
    $moonDiameter = $IconSize * 0.62
    $moonX = ($IconSize - $moonDiameter) / 2 - $IconSize * 0.04
    $moonY = ($IconSize - $moonDiameter) / 2
    $moonPath = New-Object System.Drawing.Drawing2D.GraphicsPath
    $moonPath.AddEllipse([float]$moonX, [float]$moonY, [float]$moonDiameter, [float]$moonDiameter)
    $moonRegion = New-Object System.Drawing.Region($moonPath)
    # O recorte deslocado para cima/direita forma a crescente.
    $shadowOffset = $moonDiameter * 0.34
    $shadowPath = New-Object System.Drawing.Drawing2D.GraphicsPath
    $shadowPath.AddEllipse([float]($moonX + $shadowOffset), [float]($moonY - $shadowOffset * 0.45), [float]$moonDiameter, [float]$moonDiameter)
    $moonRegion.Exclude($shadowPath)
    return $moonRegion
}

function Add-NoctisStar([System.Drawing.Graphics]$Graphics, [float]$IconSize, [System.Drawing.Brush]$StarBrush) {
    $centerX = $IconSize * 0.70
    $centerY = $IconSize * 0.34
    $outerRadius = $IconSize * 0.075
    $innerRadius = $outerRadius * 0.32
    $starPoints = for ($pointIndex = 0; $pointIndex -lt 8; $pointIndex++) {
        $angle = [Math]::PI / 4 * $pointIndex - [Math]::PI / 2
        $radius = if ($pointIndex % 2 -eq 0) { $outerRadius } else { $innerRadius }
        New-Object System.Drawing.PointF(($centerX + $radius * [Math]::Cos($angle)), ($centerY + $radius * [Math]::Sin($angle)))
    }
    $Graphics.FillPolygon($StarBrush, [System.Drawing.PointF[]]$starPoints)
}

function New-NoctisIcon([int]$IconSize, [string]$DiscColorHex, [string]$MoonColorHex, [string]$DestinationPath) {
    $canvas = New-Object System.Drawing.Bitmap($IconSize, $IconSize)
    $graphics = [System.Drawing.Graphics]::FromImage($canvas)
    try {
        $graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
        $discBrush = New-Object System.Drawing.SolidBrush([System.Drawing.ColorTranslator]::FromHtml($DiscColorHex))
        $moonBrush = New-Object System.Drawing.SolidBrush([System.Drawing.ColorTranslator]::FromHtml($MoonColorHex))
        $graphics.FillEllipse($discBrush, 0, 0, ($IconSize - 1), ($IconSize - 1))
        $graphics.FillRegion($moonBrush, (New-NoctisCrescentRegion -IconSize $IconSize))
        if ($IconSize -ge $MinimumIconSizeForStar) {
            Add-NoctisStar -Graphics $graphics -IconSize $IconSize -StarBrush $moonBrush
        }
        $canvas.Save($DestinationPath, [System.Drawing.Imaging.ImageFormat]::Png)
    } finally {
        $graphics.Dispose()
        $canvas.Dispose()
    }
    Write-NoctisIconLog 'noctis_icon_generated' @{ size = $IconSize; destination = (Split-Path $DestinationPath -Leaf) }
}

# Variante "light": usada pelo icon-manager quando a página fica em tema claro.
$iconSpecs = @(
    @{ fileName = 'dr_16.png'; size = 16; disc = $NightColorHex; moon = $MoonlightColorHex; folder = $ExtensionIconsDir },
    @{ fileName = 'dr_48.png'; size = 48; disc = $NightColorHex; moon = $MoonlightColorHex; folder = $ExtensionIconsDir },
    @{ fileName = 'dr_128.png'; size = 128; disc = $NightColorHex; moon = $MoonlightColorHex; folder = $ExtensionIconsDir },
    @{ fileName = 'dr_active_19.png'; size = 19; disc = $NightColorHex; moon = $MoonlightColorHex; folder = $ExtensionIconsDir },
    @{ fileName = 'dr_active_38.png'; size = 38; disc = $NightColorHex; moon = $MoonlightColorHex; folder = $ExtensionIconsDir },
    @{ fileName = 'dr_active_light_19.png'; size = 19; disc = $MoonlightColorHex; moon = $NightColorHex; folder = $ExtensionIconsDir },
    @{ fileName = 'dr_active_light_38.png'; size = 38; disc = $MoonlightColorHex; moon = $NightColorHex; folder = $ExtensionIconsDir },
    @{ fileName = 'noctis-icon-256.png'; size = 256; disc = $NightColorHex; moon = $MoonlightColorHex; folder = $UiImagesDir }
)

foreach ($iconSpec in $iconSpecs) {
    if (-not (Test-Path $iconSpec.folder)) {
        throw "Pasta de destino do ícone '$($iconSpec.fileName)' não encontrada: '$($iconSpec.folder)'."
    }
    New-NoctisIcon -IconSize $iconSpec.size -DiscColorHex $iconSpec.disc -MoonColorHex $iconSpec.moon -DestinationPath (Join-Path $iconSpec.folder $iconSpec.fileName)
}
