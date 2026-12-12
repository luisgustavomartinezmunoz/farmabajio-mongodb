// =====================================================================
// EJERCICIO 4 - Punto 1: el cluster reconoce los dos shards
// Se ejecuta en el router mongos.
// =====================================================================
const cfg = db.getSiblingDB("config");

print("==============================================================");
print("  CLUSTER CON SHARDING DE FARMABAJIO");
print("==============================================================");
print("");
print("Conectado a : " + db.adminCommand({ hello: 1 }).msg + "   (msg 'isdbgrid' = es un router mongos)");
print("");

print("SERVIDOR DE CONFIGURACION (guarda el mapa de que dato vive en que shard):");
print("   " + db.adminCommand({ getShardMap: 1 }).map.config);
print("");

print("SHARDS REGISTRADOS (cada uno guarda una parte de los datos):");
cfg.shards.find().sort({ _id: 1 }).forEach(function (s) {
  print("   " + s._id.padEnd(10) + " -> " + s.host + "   estado: " + (s.state === 1 ? "activo" : s.state));
});
print("");
print("Total de shards en el cluster: " + cfg.shards.countDocuments());
print("");

print("BASES DE DATOS Y SU SHARD PRIMARIO:");
cfg.databases.find().forEach(function (d) {
  print("   " + String(d._id).padEnd(14) + " shard primario: " + String(d.primary).padEnd(10) +
        " sharding habilitado: " + (d.partitioned === false ? "no" : "si"));
});
print("");

const col = cfg.collections.findOne({ _id: "farmabajio.ventas" });
if (col) {
  print("COLECCION REPARTIDA:");
  print("   " + col._id + "   shard key: " + JSON.stringify(col.key));
  print("   chunks (bloques en que se partio): " + cfg.chunks.countDocuments({ uuid: col.uuid }));
} else {
  print("COLECCION REPARTIDA: todavia no se reparte ninguna coleccion.");
}
print("");
