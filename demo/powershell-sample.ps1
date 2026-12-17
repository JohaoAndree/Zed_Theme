# Synthetic PowerShell sample for Zed Carbon Theme visual inspection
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

    # Cmdlets in amber gold, parameters/flags in terracotta orange, strings in mint
    $entries = Get-ChildItem -Path $RootPath -Depth $DepthLimit -ErrorAction SilentlyContinue
    foreach ($entry in $entries) {
        $sampleCount += 1
        Write-Output "Entry #${sampleCount}: $($entry.Name)"
    }
}

Get-SampleManifest -RootPath $TargetFolder -DepthLimit $MaxDepth
