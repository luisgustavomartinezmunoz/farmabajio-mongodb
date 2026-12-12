# =====================================================================
# EJERCICIO 4 - Punto 1: armar el cluster
# Inicia los replica sets del servidor de configuracion y de cada shard,
# y despues registra los dos shards en el router mongos.
# Uso:  powershell -ExecutionPolicy Bypass -File scripts\01_iniciar_cluster.ps1
# =====================================================================

function Esperar($c) {
  for ($i = 0; $i -lt 40; $i++) {
    docker exec $c mongosh --quiet --eval "db.adminCommand('ping').ok" *> $null
    if ($LASTEXITCODE -eq 0) { return $true }
    Start-Sleep -Seconds 2
  }
  return $false
}

Write-Host "1) Esperando a que respondan los servidores..."
foreach ($c in @("fb-config","fb-shard1","fb-shard2")) {
  if (Esperar $c) { Write-Host "   $c  listo" } else { Write-Host "   $c  NO responde"; exit 1 }
}
Write-Host ""

Write-Host "2) Iniciando el replica set de cada componente..."
docker exec fb-config  mongosh --quiet --eval "try { rs.status() } catch (e) { rs.initiate({_id:'csrs',     configsvr:true, members:[{_id:0,host:'configsvr:27017'}]}) }" | Out-Null
Write-Host "   csrs      (servidor de configuracion)  iniciado"
docker exec fb-shard1  mongosh --quiet --eval "try { rs.status() } catch (e) { rs.initiate({_id:'shard1rs', members:[{_id:0,host:'shard1:27017'}]}) }" | Out-Null
Write-Host "   shard1rs  (shard 1)                    iniciado"
docker exec fb-shard2  mongosh --quiet --eval "try { rs.status() } catch (e) { rs.initiate({_id:'shard2rs', members:[{_id:0,host:'shard2:27017'}]}) }" | Out-Null
Write-Host "   shard2rs  (shard 2)                    iniciado"
Start-Sleep -Seconds 8
Write-Host ""

Write-Host "3) Reiniciando el router mongos para que vea la configuracion..."
docker restart fb-mongos | Out-Null
if (Esperar "fb-mongos") { Write-Host "   fb-mongos listo" } else { Write-Host "   fb-mongos NO responde"; exit 1 }
Write-Host ""

Write-Host "4) Registrando los shards en el cluster..."
docker exec fb-mongos mongosh --quiet --eval "try { sh.addShard('shard1rs/shard1:27017'); print('   shard1rs agregado') } catch (e) { print('   shard1rs: ' + e.codeName) }"
docker exec fb-mongos mongosh --quiet --eval "try { sh.addShard('shard2rs/shard2:27017'); print('   shard2rs agregado') } catch (e) { print('   shard2rs: ' + e.codeName) }"
Write-Host ""
Write-Host "Cluster armado."
