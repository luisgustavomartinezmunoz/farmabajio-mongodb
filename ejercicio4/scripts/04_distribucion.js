// =====================================================================
// EJERCICIO 4 - Punto 2 (parte B): cuantas ventas quedaron en cada shard
// Se ejecuta en el router mongos.
// =====================================================================
print("==============================================================");
print("  COMO QUEDARON REPARTIDAS LAS 50,000 VENTAS");
print("==============================================================");
print("");

const total = db.ventas.countDocuments();
const dist = db.getSiblingDB("admin")
               .aggregate([{ $shardedDataDistribution: {} }])
               .toArray()
               .filter(function (d) { return d.ns === "farmabajio.ventas"; });

print("  SHARD        VENTAS      PORCENTAJE   TAMANIO");
print("  ------------ ----------- ------------ ----------");
let suma = 0;
dist.forEach(function (d) {
  d.shards.forEach(function (s) {
    const pct = (s.numOwnedDocuments * 100 / total).toFixed(2) + " %";
    const mb  = (s.ownedSizeBytes / 1048576).toFixed(2) + " MB";
    print("  " + s.shardName.padEnd(13) +
          String(s.numOwnedDocuments).padEnd(12) +
          pct.padEnd(13) + mb);
    suma += s.numOwnedDocuments;
  });
});
print("  ------------ ----------- ------------ ----------");
print("  TOTAL        " + String(suma));
print("");

const cfg = db.getSiblingDB("config");
const col = cfg.collections.findOne({ _id: "farmabajio.ventas" });
print("  Shard key : " + JSON.stringify(col.key));
print("  Chunks    : " + cfg.chunks.countDocuments({ uuid: col.uuid }) + " bloques repartidos entre los shards");
print("");
print("  El reparto es parejo porque el shard key usa hash: el folio pasa por");
print("  una funcion hash y ese valor, no el folio en si, decide el shard.");
print("");
