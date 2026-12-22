#Requires -Version 7.4
<#
.SYNOPSIS
    Verificacion completa: fuente local y CI de "en verde" para el Anillo 1.
.DESCRIPTION
    Template-Version: 2.5.0. Anillo 1 de verificacion (local y CI): pruebas, calidad y seguridad estatica (Secretos, SAST, SCA).
    El control de Secretos (gitleaks >= 8.19.0) funciona de serie desde el primer commit. Los pasos de stack ejecutan los
    comandos definidos en AGENTS.md (seccion Comandos), un comando nativo por Invoke-Step.
    Con -DocsOnly (reservado exclusivamente a ejecucion en CI) ejecuta unicamente el control de Secretos.
#>
[CmdletBinding()]
param(
    [switch]$DocsOnly
)

$ErrorActionPreference = 'Stop'
$PSNativeCommandUseErrorActionPreference = $true
Set-StrictMode -Version Latest
Set-Location -Path (Split-Path -Parent $PSScriptRoot)

function Invoke-Step {
    param(
        [Parameter(Mandatory)][string]$Name,
        [Parameter(Mandatory)][scriptblock]$Command
    )
    Write-Host "==> $Name"
    $global:LASTEXITCODE = 0
    & $Command
    if ($LASTEXITCODE -ne 0) {
        throw "Fallo en '$Name' (codigo $LASTEXITCODE)."
    }
}

function Assert-GitleaksVersion {
    $ciGitleaksVersion = [version]'8.30.1' # Mantener alineado con ci.yml
    $minGitleaksVersion = [version]'8.19.0' # Primera version con subcomando 'gitleaks git'
    if (-not (Get-Command gitleaks -ErrorAction SilentlyContinue)) {
        throw "No se encontro 'gitleaks' en PATH. Instalalo con: winget install Gitleaks.Gitleaks"
    }
    $versionOutput = (gitleaks version | Out-String).Trim()
    if ($versionOutput -notmatch '(\d+\.\d+\.\d+)') {
        throw "No se pudo interpretar la version de gitleaks: '$versionOutput'."
    }
    $localVersion = [version]$Matches[1]
    if ($localVersion -lt $minGitleaksVersion) {
        throw "gitleaks $localVersion no cumple el piso minimo requerido (>= $minGitleaksVersion para 'gitleaks git')."
    }
    if ($localVersion -ne $ciGitleaksVersion) {
        Write-Warning "gitleaks local ($localVersion) difiere de CI ($ciGitleaksVersion); las reglas pueden variar ligeramente."
    }
}

function Assert-NodeVersion {
    if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
        throw "No se encontro 'node' en PATH. Se requiere Node.js >= 22.13.0."
    }
    $rawVersion = (node --version).Trim().TrimStart('v')
    if ([version]$rawVersion -lt [version]'22.13.0') {
        throw "Node.js v$rawVersion no cumple el minimo requerido (>= 22.13.0)."
    }
}

if ($DocsOnly -and $env:CI -ne 'true') {
    throw "El parametro -DocsOnly esta reservado exclusivamente para ejecucion en CI."
}

# 1. Siempre obligatorio (tambien en modo -DocsOnly). Funciona de serie con gitleaks >= 8.19.0.
Invoke-Step 'Secretos' {
    Assert-GitleaksVersion
    $baseRef = $null
    if ($env:GITHUB_EVENT_NAME -ne 'push') {
        foreach ($candidate in @('origin/main', 'origin/HEAD')) {
            $oldPref = $PSNativeCommandUseErrorActionPreference
            $PSNativeCommandUseErrorActionPreference = $false
            try {
                git rev-parse --verify --quiet $candidate | Out-Null
                if ($LASTEXITCODE -eq 0) {
                    $baseRef = $candidate
                    break
                }
            } finally {
                $PSNativeCommandUseErrorActionPreference = $oldPref
            }
        }
    }

    if ($baseRef) {
        $ahead = [int](git rev-list --count "$baseRef..HEAD")
        if ($ahead -gt 0) {
            gitleaks git . --log-opts="$baseRef..HEAD" --redact --no-banner
        }
        gitleaks git --pre-commit --staged --redact --no-banner
    } else {
        gitleaks git . --redact --no-banner
    }
}

if ($DocsOnly) {
    Write-Host 'Verificacion documental (-DocsOnly): OK'
    exit 0
}

# 2. Pasos de codigo y stack (Node.js >= 22.13.0, TypeScript, ESLint, Vitest, SCA y no-deriva).
Assert-NodeVersion

Invoke-Step 'Lint y SAST' { npm run lint }
Invoke-Step 'Tipos' { npm run typecheck }
Invoke-Step 'Pruebas' { npm test }
Invoke-Step 'Dependencias (SCA)' { npm audit --audit-level=high }
Invoke-Step 'Artefactos generados sin deriva' {
    npm run build
    if (git status --porcelain -- themes/) {
        throw "Deriva detectada en artefactos generados (themes/)."
    }
}

Write-Host 'Verificacion completa: OK'
