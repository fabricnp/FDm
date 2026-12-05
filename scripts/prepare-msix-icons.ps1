# Prepare each staged Store package before running MakeAppx pack.
[CmdletBinding()]
param(
    [Parameter(Mandatory)] [string] $PackageRoot,
    [Parameter(Mandatory)] [string] $MakePriPath
)

$ErrorActionPreference = 'Stop'
$PackageRoot = (Resolve-Path -LiteralPath $PackageRoot).ProviderPath
$MakePriPath = (Resolve-Path -LiteralPath $MakePriPath).ProviderPath
$manifestPath = Join-Path $PackageRoot 'AppxManifest.xml'
$assets = Join-Path $PackageRoot 'Assets'
$baseIcon = Join-Path $assets 'Square44x44Logo.png'

$manifest = [Xml.XmlDocument]::new()
$manifest.PreserveWhitespace = $true
$manifest.Load($manifestPath)
$namespaces = [Xml.XmlNamespaceManager]::new($manifest.NameTable)
$namespaces.AddNamespace('appx', 'http://schemas.microsoft.com/appx/manifest/foundation/windows10')
$namespaces.AddNamespace('uap', 'http://schemas.microsoft.com/appx/manifest/uap/windows10')
$visuals = $manifest.SelectSingleNode("//appx:Application[@Id='FDm']/uap:VisualElements", $namespaces)
if ($null -eq $visuals -or $visuals.Square44x44Logo -ine 'Assets\Square44x44Logo.png' -or
    -not (Test-Path -LiteralPath $baseIcon -PathType Leaf)) {
    throw 'The staged FDm manifest must reference Assets\Square44x44Logo.png.'
}
if ($visuals.BackgroundColor -ine 'transparent') {
    $visuals.SetAttribute('BackgroundColor', 'transparent')
    $manifest.Save($manifestPath)
}

Add-Type -AssemblyName System.Drawing
$source = [Drawing.Image]::FromFile((Join-Path $PSScriptRoot '..\build\icon.png'))
$sizes = 16, 20, 24, 30, 32, 36, 40, 44, 48, 60, 64, 72, 80, 96, 256
try {
    foreach ($size in $sizes) {
        $bitmap = [Drawing.Bitmap]::new($size, $size, [Drawing.Imaging.PixelFormat]::Format32bppArgb)
        try {
            $graphics = [Drawing.Graphics]::FromImage($bitmap)
            try {
                $graphics.InterpolationMode = [Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
                $graphics.CompositingMode = [Drawing.Drawing2D.CompositingMode]::SourceCopy
                $graphics.Clear([Drawing.Color]::Transparent)
                $graphics.DrawImage($source, [Drawing.Rectangle]::new(0, 0, $size, $size))
            } finally {
                $graphics.Dispose()
            }
            foreach ($form in '', '_altform-unplated', '_altform-lightunplated') {
                $filename = "Square44x44Logo.targetsize-$size$form.png"
                $bitmap.Save((Join-Path $assets $filename), [Drawing.Imaging.ImageFormat]::Png)
            }
        } finally {
            $bitmap.Dispose()
        }
    }
} finally {
    $source.Dispose()
}

$tempBase = Join-Path ([IO.Path]::GetTempPath()) ([guid]::NewGuid().ToString())
$configPath = "$tempBase.xml"
$priPath = "$tempBase.pri"
$dumpPath = "$tempBase.dump.xml"
$fileList = Join-Path $PackageRoot ("fdm-icons-{0}.resfiles" -f [guid]::NewGuid())
try {
    & $MakePriPath createconfig /cf $configPath /dq en-US /o | Out-Null
    if ($LASTEXITCODE -ne 0) { throw "MakePri createconfig exited with $LASTEXITCODE." }
    [xml] $config = Get-Content -LiteralPath $configPath -Raw
    $index = $config.SelectSingleNode('/resources/index')
    $index.SetAttribute('startIndexAt', [IO.Path]::GetFileName($fileList))
    foreach ($indexer in @($index.SelectNodes('indexer-config'))) {
        $null = $index.RemoveChild($indexer)
    }
    $indexer = $config.CreateElement('indexer-config')
    $indexer.SetAttribute('type', 'resfiles')
    $indexer.SetAttribute('qualifierDelimiter', '.')
    $null = $index.AppendChild($indexer)
    $config.Save($configPath)
    Get-ChildItem -LiteralPath $assets -File -Filter '*.png' | Sort-Object Name |
        ForEach-Object { "Assets\$($_.Name)" } | Set-Content -LiteralPath $fileList -Encoding utf8
    & $MakePriPath new /pr $PackageRoot /cf $configPath /mn $manifestPath /of $priPath /o | Out-Null
    if ($LASTEXITCODE -ne 0) { throw "MakePri new exited with $LASTEXITCODE." }
    & $MakePriPath dump /if $priPath /of $dumpPath /dt detailed /o | Out-Null
    if ($LASTEXITCODE -ne 0) { throw "MakePri dump exited with $LASTEXITCODE." }
    [xml] $dump = Get-Content -LiteralPath $dumpPath -Raw
    foreach ($logo in 'Square44x44Logo.png', 'Square150x150Logo.png', 'StoreLogo.png') {
        $resource = $dump.SelectSingleNode("//NamedResource[@name='$logo']")
        if ($null -eq $resource -or -not $resource.GetAttribute('uri').EndsWith("/Files/Assets/$logo")) {
            throw "The resource index must resolve Assets\$logo at its manifest path."
        }
    }
    $taskbarResource = $dump.SelectSingleNode("//NamedResource[@name='Square44x44Logo.png']")
    foreach ($size in $sizes) {
        foreach ($form in 'unplated', 'lightunplated') {
            $candidate = $taskbarResource.SelectSingleNode(
                "Candidate[QualifierSet/Qualifier[@name='TargetSize' and @value='$size'] and " +
                "QualifierSet/Qualifier[@name='AlternateForm' and @value='$($form.ToUpperInvariant())']]"
            )
            $expectedPath = "Assets\Square44x44Logo.targetsize-$($size)_altform-$form.png"
            if ($null -eq $candidate -or $candidate.Value -cne $expectedPath) {
                throw "The resource index is missing the transparent taskbar variant $expectedPath."
            }
        }
    }
    Copy-Item -LiteralPath $priPath -Destination (Join-Path $PackageRoot 'resources.pri') -Force
} finally {
    [IO.File]::Delete($configPath)
    [IO.File]::Delete($priPath)
    [IO.File]::Delete($dumpPath)
    [IO.File]::Delete($fileList)
}

Write-Output "Prepared $($sizes.Count) unplated icon sizes and resources.pri in $PackageRoot."
