# Ejercicio 3 — Replica set (replicación)

Tres servidores de MongoDB que forman el replica set `rs0`, para que FarmaBajío no se
quede sin sistema si uno falla.

| Contenedor | Nombre en la red | Puerto |
|---|---|---|
| `fb-rs1` | `mongo1` | 27021 |
| `fb-rs2` | `mongo2` | 27022 |
| `fb-rs3` | `mongo3` | 27023 |

## Levantar e iniciar el conjunto

```bash
docker compose up -d
docker exec fb-rs1 mongosh --quiet --file /scripts/01_iniciar_replica.js
```

## Ver quién es el primario

```bash
docker exec fb-rs1 mongosh --quiet --file /scripts/02_estado.js
```

## Guardar en el primario y leer en un secundario

```bash
docker exec fb-rs1 mongosh farmabajio --quiet --file /scripts/03_insertar_en_primario.js
docker exec fb-rs2 mongosh farmabajio --quiet --file /scripts/04_leer_en_secundario.js
```

## Probar qué pasa si se cae el primario

```powershell
powershell -ExecutionPolicy Bypass -File scripts\05_failover.ps1            # apagado normal
powershell -ExecutionPolicy Bypass -File scripts\05_failover.ps1 -Abrupto   # caída de golpe
powershell -ExecutionPolicy Bypass -File scripts\06_reencender.ps1          # encenderlo otra vez
powershell -ExecutionPolicy Bypass -File scripts\07_sin_mayoria.ps1         # apagar dos de tres
```

Los scripts buscan solos cuál es el primario en ese momento, así que se pueden repetir.

## Apagar

```bash
docker compose down -v
```
