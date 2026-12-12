# =====================================================================
# EJERCICIO 3 - Punto 4 (comprobacion opcional)
# Apaga DOS de los tres servidores y demuestra que el que queda no
# puede aceptar escrituras porque el conjunto perdio la mayoria.
# Uso:  powershell -ExecutionPolicy Bypass -File scripts\07_sin_mayoria.ps1
# =====================================================================

$mapa = @{ "mongo1:27017" = "fb-rs1"; "mongo2:27017" = "fb-rs2"; "mongo3:27017" = "fb-rs3" }

$prim = (docker exec fb-rs1 mongosh --quiet --eval "try { rs.hello().primary || '' } catch (e) { '' }" 2>$null | Out-String).Trim()
$contPrim = $mapa[$prim]
$otros = @("fb-rs1","fb-rs2","fb-rs3") | Where-Object { $_ -ne $contPrim }
$sobrevive = $otros[1]

Write-Host "1) Se apagan DOS de los tres servidores: $contPrim (primario) y $($otros[0])"
docker stop $contPrim $otros[0] | Out-Null
Start-Sleep -Seconds 12

Write-Host "2) Queda vivo solo $sobrevive. Su rol ahora:"
$rol = (docker exec $sobrevive mongosh --quiet --eval "var h = db.hello(); print(h.isWritablePrimary ? 'PRIMARY' : (h.secondary ? 'SECONDARY' : 'SIN ROL'))" 2>$null | Out-String).Trim()
Write-Host "   $rol   (1 de 3 votos no alcanza la mayoria, que es 2)"
Write-Host ""

Write-Host "3) Se intenta guardar una receta en el unico servidor que queda:"
docker exec $sobrevive mongosh farmabajio --quiet --eval "try { db.recetas.insertOne({ folio: 'REC-RS-9999', prueba: 'sin mayoria' }); print('   ESCRITURA ACEPTADA') } catch (e) { print('   ESCRITURA RECHAZADA -> ' + (e.codeName || e.code)); print('   ' + String(e.message).split('\n')[0].substring(0,95)) }"
Write-Host ""

Write-Host "4) Una lectura si funciona (pidiendo leer de secundarios):"
docker exec $sobrevive mongosh farmabajio --quiet --eval "db.getMongo().setReadPref('secondaryPreferred'); print('   Recetas que puede leer: ' + db.recetas.countDocuments())"
Write-Host ""

Write-Host "5) Se vuelven a encender los dos servidores apagados..."
docker start $contPrim $otros[0] | Out-Null
Start-Sleep -Seconds 12
docker exec $sobrevive mongosh --quiet --file /scripts/02_estado.js
