# =====================================================================
# EJERCICIO 3 - Punto 3 (parte A)
# Apaga el servidor PRIMARIO y mide cuanto tarda el conjunto en elegir
# uno nuevo.
# Uso:  powershell -ExecutionPolicy Bypass -File scripts\05_failover.ps1
# =====================================================================

param([switch]$Abrupto)   # -Abrupto simula una caida subita (docker kill) en vez de un apagado ordenado

$mapa = @{ "mongo1:27017" = "fb-rs1"; "mongo2:27017" = "fb-rs2"; "mongo3:27017" = "fb-rs3" }

function Get-Primario($c) {
  $r = docker exec $c mongosh --quiet --eval "try { rs.hello().primary || '' } catch (e) { '' }" 2>$null
  return ($r | Out-String).Trim()
}

# --- 1. Quien manda ahora ---
$vivo = "fb-rs1"
$prim = Get-Primario $vivo
if ($prim -eq "") { $vivo = "fb-rs2"; $prim = Get-Primario $vivo }

$contPrim = $mapa[$prim]
$testigo  = @("fb-rs1","fb-rs2","fb-rs3") | Where-Object { $_ -ne $contPrim } | Select-Object -First 1

Write-Host "1) Antes de la falla"
Write-Host "   Primario   : $prim  (contenedor $contPrim)"
Write-Host "   Observador : $testigo"
Write-Host ""

# --- 2. Apagar el primario ---
if ($Abrupto) {
  Write-Host "2) Simulando una caida SUBITA del primario (docker kill)..."
  $inicio = Get-Date
  docker kill $contPrim | Out-Null
  Write-Host "   docker kill $contPrim  ->  muerto a las $($inicio.ToString('HH:mm:ss'))"
} else {
  Write-Host "2) Apagando el primario de forma ordenada (docker stop)..."
  $inicio = Get-Date
  docker stop $contPrim | Out-Null
  Write-Host "   docker stop $contPrim  ->  detenido a las $($inicio.ToString('HH:mm:ss'))"
}
Write-Host ""

# --- 3. Esperar la eleccion ---
Write-Host "3) Esperando a que el conjunto elija un primario nuevo..."
$cron = [Diagnostics.Stopwatch]::StartNew()
$nuevo = ""
while ($cron.Elapsed.TotalSeconds -lt 90) {
  $p = Get-Primario $testigo
  if ($p -ne "" -and $p -ne $prim) { $nuevo = $p; break }
  Start-Sleep -Milliseconds 400
}
$cron.Stop()

if ($nuevo -eq "") {
  Write-Host "   No se eligio un primario nuevo en 90 segundos."
} else {
  Write-Host "   NUEVO PRIMARIO: $nuevo"
  Write-Host ("   Tardo aproximadamente {0:N1} segundos en tomar su lugar." -f $cron.Elapsed.TotalSeconds)
}
Write-Host ""

# --- 4. Estado del conjunto con un servidor caido ---
Write-Host "4) Estado del replica set con un servidor caido:"
docker exec $testigo mongosh --quiet --file /scripts/02_estado.js
