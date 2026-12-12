// =====================================================================
// EJERCICIO 3 - Punto 1 (parte A): iniciar el replica set rs0
// Se ejecuta UNA sola vez, desde cualquiera de los tres nodos.
// =====================================================================

try {
  const est = rs.status();
  print("El replica set '" + est.set + "' ya estaba iniciado.");
} catch (e) {
  print("Iniciando el replica set rs0 con los tres servidores...");
  rs.initiate({
    _id: "rs0",
    members: [
      { _id: 0, host: "mongo1:27017" },
      { _id: 1, host: "mongo2:27017" },
      { _id: 2, host: "mongo3:27017" }
    ]
  });
  // Esperar a que la eleccion termine y haya un primario
  let intentos = 0;
  while (intentos < 60) {
    const h = db.hello();
    if (h.isWritablePrimary || h.secondary) { break; }
    sleep(1000);
    intentos++;
  }
  print("Replica set iniciado.");
}

print("");
print("Configuracion:");
rs.conf().members.forEach(function (m) {
  print("   _id " + m._id + "  host " + m.host + "  prioridad " + m.priority + "  votos " + m.votes);
});
