# Ejercicio 2 — Recetas médicas en MongoDB

## Levantar el servidor

```bash
docker compose up -d
```

Queda escuchando en `localhost:27019`. Usé el 27019 porque el 27017 y el 27018 ya estaban
ocupados por otros contenedores en mi compu; si en la tuya están libres, puedes cambiarlo
en el `docker-compose.yml`.

## Correr los scripts (en este orden)

```bash
docker exec farmabajio-mongo mongosh farmabajio --quiet --file /scripts/01_diseno.js
docker exec farmabajio-mongo mongosh farmabajio --quiet --file /scripts/02_validacion.js
docker exec farmabajio-mongo mongosh farmabajio --quiet --file /scripts/05_esquema.js
docker exec farmabajio-mongo mongosh farmabajio --quiet --file /scripts/03_carga.js
docker exec farmabajio-mongo mongosh farmabajio --quiet --file /scripts/04_indice.js
```

## Qué hace cada script

- `01_diseno.js` — crea los catálogos (pacientes, médicos, sucursales, medicamentos) y
  muestra cómo queda el documento de una receta.
- `02_validacion.js` — crea la colección `recetas` con el validador y prueba a insertar
  cinco recetas: una buena y cuatro incompletas que MongoDB rechaza.
- `05_esquema.js` — muestra el validador que quedó guardado en la base.
- `03_carga.js` — carga 10,000 recetas de prueba.
- `04_indice.js` — mide la misma consulta antes y después de crear el índice.

Se pueden volver a correr las veces que quieras: cada uno limpia lo suyo antes de empezar.

## Entrar a la consola de MongoDB

```bash
docker exec -it farmabajio-mongo mongosh farmabajio
```

## Apagar

```bash
docker compose down       # los datos se quedan
docker compose down -v    # borra también los datos
```
