// =====================================================================
// EJERCICIO 4 - Punto 3: consulta dirigida a un shard contra consulta
// que tiene que preguntarle a todos. Se ejecuta en el router mongos.
// =====================================================================

function shardsDe(exp) {
  const nombres = [];
  JSON.stringify(exp).replace(/"shardName":"([^"]+)"/g, function (m, n) {
    if (nombres.indexOf(n) === -1) { nombres.push(n); }
    return m;
  });
  return nombres.sort();
}

function medir(titulo, filtro) {
  const exp = db.ventas.find(filtro).explain("executionStats");
  const st  = exp.executionStats;
  const sh  = shardsDe(exp);
  print("-----------------------------------------------------------");
  print(titulo);
  print("   Filtro ................. " + JSON.stringify(filtro));
  print("   Shards consultados ..... " + sh.length + "  ->  " + sh.join(", "));
  print("   Documentos devueltos ... " + st.nReturned);
  print("   Documentos examinados .. " + st.totalDocsExamined);
  print("   Claves examinadas ...... " + st.totalKeysExamined);
  print("   Tiempo ................. " + st.executionTimeMillis + " ms");
  print("");
  return { shards: sh.length, ret: st.nReturned, ms: st.executionTimeMillis };
}

print("==============================================================");
print("  BUSQUEDA POR FOLIO CONTRA BUSQUEDA POR SUCURSAL");
print("==============================================================");
print("");

const a = medir("A) Buscar UNA venta por su folio (el folio es el shard key)",
                { folio: "V-024680" });

const b = medir("B) Buscar TODAS las ventas de una sucursal (no es el shard key)",
                { sucursal: "Zacatecas" });

print("==============================================================");
print("  A QUE SE DEBE LA DIFERENCIA");
print("==============================================================");
print("  La busqueda por folio fue a " + a.shards + " shard: mongos aplica el hash al folio,");
print("  sabe exactamente en que shard vive esa venta y le pregunta solo a el.");
print("  Es una consulta dirigida (targeted).");
print("");
print("  La busqueda por sucursal fue a " + b.shards + " shards: la sucursal no forma parte del");
print("  shard key, asi que mongos no puede saber donde estan esas ventas y le");
print("  tiene que preguntar a todos los shards y juntar las respuestas.");
print("  Es una consulta dispersa (scatter-gather) y cuesta mas conforme");
print("  crece el numero de shards.");
print("");
