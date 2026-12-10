#Requires -Version 7.0
<#
.SYNOPSIS
    Verificacion completa: unica fuente de "en verde" para agentes y CI.
.DESCRIPTION
    Template-Version: 2.4.0. Anillo 1 de verificacion (local y CI): pruebas, calidad y seguridad estatica (Secretos, SAST, SCA).
    El control de Secretos (gitleaks) funciona de serie desde el primer commit. Arquitectura reemplaza los pasos de stack
    por los comandos definidos en AGENTS.md (seccion Comandos). Un paso de stack sin adaptar falla a proposito cuando ya
    existe codigo en el repositorio: nunca hay "verde" por omision.
    Con -DocsOnly ejecuta unicamente el control de Secretos (usado automaticamente por CI antes del primer codigo y en PR
    puramente documentales).
#>
[CmdletBinding()]
param(
    [switch]$DocsOnly
)

$ErrorActionPreference = 'Stop'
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

function Assert-NodeVersion {
    if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
        throw "No se encontro 'node' en PATH. Se requiere Node.js >= 22.13.0."
    }
    $rawVersion = (node --version).Trim().TrimStart('v')
    if ([version]$rawVersion -lt [version]'22.13.0') {
        throw "Node.js v$rawVersion no cumple el minimo requerido (>= 22.13.0)."
    }
}

# 1. Siempre obligatorio (tambien en modo -DocsOnly). Funciona de serie con gitleaks.
Invoke-Step 'Secretos' {
    if (-not (Get-Command gitleaks -ErrorAction SilentlyContinue)) {
        throw "No se encontro 'gitleaks' en PATH. Instalalo con: winget install Gitleaks.Gitleaks"
    }
    gitleaks git . --redact --no-banner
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
    if ($LASTEXITCODE -ne 0) {
        return
    }
    git diff --exit-code -- themes/
}

Write-Host 'Verificacion completa: OK'
