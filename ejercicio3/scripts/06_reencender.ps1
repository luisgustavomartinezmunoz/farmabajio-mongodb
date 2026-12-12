# =====================================================================
# EJERCICIO 3 - Punto 3 (parte B)
# Vuelve a encender el servidor que se apago y observa con que rol
# se reincorpora al conjunto.
# Uso:  powershell -ExecutionPolicy Bypass -File scripts\06_reencender.ps1
# =====================================================================

$apagado = (docker ps -a --filter "name=fb-rs" --filter "status=exited" --format "{{.Names}}" | Select-Object -First 1)
if (-not $apagado) { Write-Host "No hay ningun nodo apagado."; exit }

Write-Host "1) Volviendo a encender $apagado ..."
docker start $apagado | Out-Null

Write-Host "2) Esperando a que se reincorpore al conjunto..."
$cron = [Diagnostics.Stopwatch]::StartNew()
$rol = ""
while ($cron.Elapsed.TotalSeconds -lt 90) {
  $r = docker exec $apagado mongosh --quiet --eval "try { var h = db.hello(); h.isWritablePrimary ? 'PRIMARY' : (h.secondary ? 'SECONDARY' : '') } catch (e) { '' }" 2>$null
  $rol = ($r | Out-String).Trim()
  if ($rol -eq "PRIMARY" -or $rol -eq "SECONDARY") { break }
  Start-Sleep -Milliseconds 500
}
$cron.Stop()

Write-Host ("   Se reincorporo en {0:N1} segundos con el rol: {1}" -f $cron.Elapsed.TotalSeconds, $rol)
Write-Host ""
Write-Host "3) Estado final del replica set:"
docker exec $apagado mongosh --quiet --file /scripts/02_estado.js
