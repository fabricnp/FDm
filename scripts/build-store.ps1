[CmdletBinding()]
param(
    [Parameter(Mandatory)] [string] $UnpackedRoot,
    [Parameter(Mandatory)] [string] $OutputRoot,
    [Parameter(Mandatory)] [ValidatePattern('^\d+\.\d+\.\d+\.0$')] [string] $StoreVersion,
    [string] $SdkRoot = 'C:\Program Files (x86)\Windows Kits\10\bin\10.0.22621.0\x64'
)
$ErrorActionPreference = 'Stop'
$UnpackedRoot = (Resolve-Path -LiteralPath $UnpackedRoot).ProviderPath
$OutputRoot = [IO.Path]::GetFullPath($OutputRoot)
if (Test-Path -LiteralPath $OutputRoot) { throw 'Choose a new output directory.' }
$null = New-Item -Path $OutputRoot -ItemType Directory
$bundleInput = Join-Path $OutputRoot 'bundle-input'
$null = New-Item -Path $bundleInput -ItemType Directory
$repoRoot = Split-Path $PSScriptRoot -Parent
$languageSource = [IO.File]::ReadAllText((Join-Path $repoRoot 'src\shared\languages.ts'))
$languages = [regex]::Matches($languageSource, "locale: '([^']+)'") | ForEach-Object { $_.Groups[1].Value }
if ($languages.Count -ne 56) { throw 'Review the Store language inventory before packaging.' }
# Windows requires Serbian resource languages to declare a script subtag. Keep the app's
# general locale as sr-RS, and use its Cyrillic Windows resource tag in the package manifest.
$resourceLanguageOverrides = @{ 'sr-RS' = 'sr-Cyrl-RS' }
$resourceLanguages = $languages | ForEach-Object {
    if ($resourceLanguageOverrides.ContainsKey($_)) { $resourceLanguageOverrides[$_] } else { $_ }
}
if (($resourceLanguages | Sort-Object -Unique).Count -ne $resourceLanguages.Count) {
    throw 'The Windows Store resource language list contains duplicates.'
}
$resources = ($resourceLanguages | ForEach-Object { '<Resource Language="{0}" />' -f $_ }) -join ''
Add-Type -AssemblyName System.Drawing
foreach ($architecture in 'x64', 'arm64') {
    $folder = if ($architecture -eq 'x64') { 'win-unpacked' } else { 'win-arm64-unpacked' }
    $source = Join-Path $UnpackedRoot $folder
    if (!(Test-Path -LiteralPath (Join-Path $source 'FDm.exe'))) { throw "Missing $architecture app." }
    $stage = Join-Path $OutputRoot $architecture
    Copy-Item -LiteralPath $source -Destination $stage -Recurse
    $assets = Join-Path $stage 'Assets'
    $null = New-Item -Path $assets -ItemType Directory
    $icon = [Drawing.Image]::FromFile((Join-Path $repoRoot 'build\icon.png'))
    try {
        foreach ($entry in @(@('Square44x44Logo.png', 44), @('Square150x150Logo.png', 150), @('StoreLogo.png', 50))) {
            $bitmap = [Drawing.Bitmap]::new([int]$entry[1], [int]$entry[1], [Drawing.Imaging.PixelFormat]::Format32bppArgb)
            try {
                $graphics = [Drawing.Graphics]::FromImage($bitmap)
                try {
                    $graphics.Clear([Drawing.Color]::Transparent)
                    $graphics.InterpolationMode = [Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
                    $graphics.DrawImage($icon, 0, 0, [int]$entry[1], [int]$entry[1])
                } finally { $graphics.Dispose() }
                $bitmap.Save((Join-Path $assets $entry[0]), [Drawing.Imaging.ImageFormat]::Png)
            } finally { $bitmap.Dispose() }
        }
    } finally { $icon.Dispose() }
    $manifest = @"
<?xml version="1.0" encoding="utf-8"?>
<Package xmlns="http://schemas.microsoft.com/appx/manifest/foundation/windows10" xmlns:uap="http://schemas.microsoft.com/appx/manifest/uap/windows10" xmlns:rescap="http://schemas.microsoft.com/appx/manifest/foundation/windows10/restrictedcapabilities" IgnorableNamespaces="uap rescap">
  <Identity Name="FabricPlay.FabricDownloadManager-FDm" Publisher="CN=4029F008-77B0-436E-B6A8-805F007DD40F" Version="$StoreVersion" ProcessorArchitecture="$architecture" />
  <Properties><DisplayName>Fabric Download Manager - FDm</DisplayName><PublisherDisplayName>FabricPlay</PublisherDisplayName><Description>Fabric Download Manager</Description><Logo>Assets\StoreLogo.png</Logo></Properties>
  <Resources>$resources</Resources>
  <Dependencies><TargetDeviceFamily Name="Windows.Desktop" MinVersion="10.0.19045.0" MaxVersionTested="10.0.22621.0" /></Dependencies>
  <Applications><Application Id="FDm" Executable="FDm.exe" EntryPoint="Windows.FullTrustApplication">
    <uap:VisualElements DisplayName="Fabric Download Manager - FDm" Description="Fabric Download Manager" BackgroundColor="transparent" Square150x150Logo="Assets\Square150x150Logo.png" Square44x44Logo="Assets\Square44x44Logo.png" />
    <Extensions><uap:Extension Category="windows.protocol"><uap:Protocol Name="fabricdownloadmanager" /></uap:Extension></Extensions>
  </Application></Applications>
  <Capabilities><rescap:Capability Name="runFullTrust" /></Capabilities>
</Package>
"@
    [IO.File]::WriteAllText((Join-Path $stage 'AppxManifest.xml'), $manifest, [Text.UTF8Encoding]::new($false))
    & (Join-Path $PSScriptRoot 'prepare-msix-icons.ps1') -PackageRoot $stage -MakePriPath (Join-Path $SdkRoot 'makepri.exe')
    & (Join-Path $SdkRoot 'makeappx.exe') pack /d $stage /p (Join-Path $bundleInput "FDm-$architecture.msix") /o *> (Join-Path $OutputRoot "$architecture-pack.log")
    if ($LASTEXITCODE -ne 0) { throw "MakeAppx $architecture validation failed. Inspect its pack log." }
    Write-Output "Validated $architecture MSIX with $($languages.Count) language declarations."
}
$bundle = Join-Path $OutputRoot "FDm-$StoreVersion.msixbundle"
& (Join-Path $SdkRoot 'makeappx.exe') bundle /d $bundleInput /p $bundle /bv $StoreVersion /o *> (Join-Path $OutputRoot 'bundle.log')
if ($LASTEXITCODE -ne 0) { throw 'MakeAppx bundle validation failed. Inspect bundle.log.' }
Get-FileHash -LiteralPath $bundle -Algorithm SHA256 | Format-List
Write-Output "Store upload: $bundle"
