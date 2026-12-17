# Muestra sintetica de PowerShell para inspeccion visual de Zed Carbon Theme
[CmdletBinding()]
param(
    [Parameter(Mandatory = $true)]
    [string]$TargetFolder,

    [int]$MaxDepth = 2
)

$ErrorActionPreference = 'Stop'
$sampleCount = 0

function Get-SampleManifest {
    param(
        [string]$RootPath,
        [int]$DepthLimit
    )

    # Cmdlets en oro ambar, parametros/flags en naranja terracota y strings en menta
    $entries = Get-ChildItem -Path $RootPath -Depth $DepthLimit -ErrorAction SilentlyContinue
    foreach ($entry in $entries) {
        $sampleCount += 1
        Write-Output "Entry #${sampleCount}: $($entry.Name)"
    }
}

Get-SampleManifest -RootPath $TargetFolder -DepthLimit $MaxDepth
