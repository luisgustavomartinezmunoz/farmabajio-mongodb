// =====================================================================
// PUNTO 3 (parte B) - Indice para encontrar rapido las recetas de un paciente
// Se mide la MISMA consulta antes y despues de crear el indice.
// =====================================================================

const PACIENTE = 318;   // paciente que vamos a buscar

// La prueba debe poder repetirse: si el indice ya existe, se elimina
// para volver a medir primero el escenario SIN indice.
db.recetas.getIndexes().forEach(function (i) {
  if (i.name === "idx_paciente_fecha") { db.recetas.dropIndex(i.name); }
});

function medir() {
  const exp = db.recetas.find({ "paciente._id": PACIENTE })
                        .sort({ fecha: -1 })
                        .explain("executionStats");
  const st  = exp.executionStats;
  const txt = JSON.stringify(exp.queryPlanner.winningPlan);
  return {
    plan:   txt.indexOf("IXSCAN") >= 0 ? "IXSCAN  (usa el indice)" : "COLLSCAN (escaneo completo)",
    sort:   txt.indexOf('"SORT"') >= 0 ? "SI" : "NO",
    ret:    st.nReturned,
    claves: st.totalKeysExamined,
    docs:   st.totalDocsExamined,
    ms:     st.executionTimeMillis
  };
}

function mostrar(m) {
  print("  Plan ganador .............. " + m.plan);
  print("  Etapa SORT en memoria ..... " + m.sort);
  print("  Documentos devueltos ...... " + m.ret);
  print("  Documentos examinados ..... " + m.docs);
  print("  Tiempo de ejecucion ....... " + m.ms + " ms");
}

print("==============================================");
print("  PUNTO 3-B - BUSQUEDA ANTES Y DESPUES DEL INDICE");
print("==============================================\n");
print("Total de recetas: " + db.recetas.countDocuments());
print('Consulta: db.recetas.find({ "paciente._id": ' + PACIENTE + ' }).sort({ fecha: -1 })');

print("\n--- A N T E S   D E L   I N D I C E ---");
const antes = medir();
mostrar(antes);

print("\n--- S E   C R E A   E L   I N D I C E ---");
print('  db.recetas.createIndex({ "paciente._id": 1, "fecha": -1 })');
const nombre = db.recetas.createIndex({ "paciente._id": 1, "fecha": -1 },
                                      { name: "idx_paciente_fecha" });
print("  Indice creado: " + nombre + "   (compuesto: filtra y ademas deja ordenada la fecha)");

print("\n--- D E S P U E S   D E L   I N D I C E ---");
const despues = medir();
mostrar(despues);

const reduccion = (100 - (despues.docs * 100 / antes.docs)).toFixed(2);
print("\n--- C O M P A R A C I O N ---");
print("                            ANTES        DESPUES");
print("  Documentos examinados     " + String(antes.docs).padEnd(13) + despues.docs);
print("  Tiempo de ejecucion (ms)  " + String(antes.ms).padEnd(13) + despues.ms);
print("  Claves examinadas         " + String(antes.claves).padEnd(13) + despues.claves);
print("  Reduccion de documentos leidos: " + reduccion + " %");
print("\nQUE CAMBIO: antes MongoDB recorria las 10,000 recetas una por una (COLLSCAN) y luego");
print("  las ordenaba en memoria (SORT). Con el indice compuesto va directo a las claves del");
print("  paciente " + PACIENTE + ", ya ordenadas por fecha (IXSCAN), y solo examina los " + despues.docs + " que devuelve.");
print("\n[OK] Punto 3-B terminado");
