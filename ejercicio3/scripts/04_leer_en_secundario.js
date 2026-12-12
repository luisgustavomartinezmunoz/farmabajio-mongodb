// =====================================================================
// EJERCICIO 3 - Punto 2 (parte B): comprobar que las recetas tambien
// estan en un SECUNDARIO
// =====================================================================
const h = db.hello();
print("Nodo actual  : " + h.me);
print("Es primario  : " + h.isWritablePrimary);
print("Es secundario: " + (h.secondary === true));
print("");

// Por omision un secundario rechaza las lecturas; hay que pedirlas de forma explicita
db.getMongo().setReadPref("secondaryPreferred");
print("Se activo la lectura en secundarios con setReadPref('secondaryPreferred')");
print("");

print("Recetas que este secundario ya tiene replicadas:");
db.recetas.find({}, { _id: 0, folio: 1, sucursal: 1, paciente: 1 }).forEach(function (d) {
  print("   " + d.folio + "  " + d.sucursal.padEnd(16) + d.paciente);
});
print("");
print("Total leido desde el secundario: " + db.recetas.countDocuments());
print("");
print("Si el numero coincide con el del primario, la replicacion funciono.");
