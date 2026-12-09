#Requires -Version 7.0
<#
.SYNOPSIS
    Verificacion completa: unica fuente de "en verde" para agentes y CI.
.DESCRIPTION
    Template-Version: 2.3.0. Anillo 1 de verificacion (local y CI): pruebas, calidad y seguridad estatica (Secretos, SAST, SCA).
    Arquitectura reemplaza cada paso por el comando del stack definido en
    AGENTS.md (seccion Comandos). Un paso sin adaptar falla a proposito: nunca hay "verde" por omision.
    Con -DocsOnly ejecuta unicamente el control de Secretos (util para PR puramente documentales como
    la aprobacion de un ADR antes de que exista codigo ejecutable).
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

function Stop-Unadapted {
    param([Parameter(Mandatory)][string]$Step)
    throw "Paso sin adaptar: '$Step'. Definirlo segun AGENTS.md (Comandos)."
}

# 1. Siempre obligatorio (tambien en modo -DocsOnly). Arquitectura lo adapta en Fase 3.
Invoke-Step 'Secretos' { Stop-Unadapted 'Secretos' }                 # Ej. gitleaks git --redact

if ($DocsOnly) {
    Write-Host 'Verificacion documental (-DocsOnly): OK'
    exit 0
}

# 2. Pasos de codigo y stack (Arquitectura adapta o elimina solo los marcados "No aplica: motivo" en AGENTS.md).
Invoke-Step 'Lint y formato' { Stop-Unadapted 'Lint y formato' }
Invoke-Step 'Tipos' { Stop-Unadapted 'Tipos' }                       # Eliminar solo si AGENTS.md declara "No aplica"
Invoke-Step 'Pruebas' { Stop-Unadapted 'Pruebas' }                   # Siempre obligatorio (pruebas o validacion funcional)
Invoke-Step 'SAST' { Stop-Unadapted 'SAST' }                         # Ej. semgrep scan --error
Invoke-Step 'Dependencias' { Stop-Unadapted 'Dependencias' }         # Ej. osv-scanner o auditoria del gestor
# (opcional) Si el proyecto versiona artefactos generados, descomentar y adaptar para verificar cero deriva:
# Invoke-Step 'Artefactos generados sin deriva' { Stop-Unadapted 'Generados' } # Ej. <cmd-generar>; git diff --exit-code

Write-Host 'Verificacion completa: OK'
