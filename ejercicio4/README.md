# Ejercicio 4 — Sharding

Un clúster chico que reparte la colección `ventas` entre dos servidores.

| Pieza | Contenedor | Puerto | Para qué es |
|---|---|---|---|
| Router | `fb-mongos` | 27030 | Por aquí te conectas; reparte las consultas |
| Configuración | `fb-config` | 27031 | Guarda el mapa de qué dato está en qué shard |
| Shard 1 | `fb-shard1` | 27032 | Guarda una parte de las ventas |
| Shard 2 | `fb-shard2` | 27033 | Guarda la otra parte |

## Levantar y armar el clúster

```bash
docker compose up -d
```

```powershell
powershell -ExecutionPolicy Bypass -File scripts\01_iniciar_cluster.ps1
```

Ese script inicia cada pieza y registra los dos shards. Se puede volver a correr sin que
pase nada.

## Correr lo demás

```bash
docker exec fb-mongos mongosh --quiet --file /scripts/02_estado_cluster.js
docker exec fb-mongos mongosh farmabajio --quiet --file /scripts/03_cargar_ventas.js
docker exec fb-mongos mongosh farmabajio --quiet --file /scripts/04_distribucion.js
docker exec fb-mongos mongosh farmabajio --quiet --file /scripts/05_consultas.js
```

- `02_estado_cluster.js` — muestra las piezas y los dos shards.
- `03_cargar_ventas.js` — reparte la colección con la shard key `{folio: "hashed"}` y
  carga 50,000 ventas.
- `04_distribucion.js` — cuántas ventas quedaron en cada shard.
- `05_consultas.js` — compara buscar por folio contra buscar por sucursal.

## Apagar

```bash
docker compose down -v
```
