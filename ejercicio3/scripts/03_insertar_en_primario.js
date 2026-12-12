// =====================================================================
// EJERCICIO 3 - Punto 2 (parte A): guardar recetas en el PRIMARIO
// =====================================================================
const soyPrimario = db.hello().isWritablePrimary;
print("Nodo actual  : " + db.hello().me);
print("Es primario  : " + soyPrimario);
if (!soyPrimario) {
  print("\nEste nodo no es el primario: en un replica set solo el primario acepta escrituras.");
  quit(1);
}

db.recetas.drop();

const r = db.recetas.insertMany([
  { folio: "REC-RS-0001", fecha: new Date(), sucursal: "Aguascalientes",
    paciente: "Maria Fernanda Rivas", medicamentos: ["Amoxicilina 500 mg", "Paracetamol 750 mg"] },
  { folio: "REC-RS-0002", fecha: new Date(), sucursal: "Zacatecas",
    paciente: "Oscar Nunez",          medicamentos: ["Metformina 850 mg"] },
  { folio: "REC-RS-0003", fecha: new Date(), sucursal: "Jalisco",
    paciente: "Carmen Delgado",       medicamentos: ["Losartan 50 mg", "Omeprazol 20 mg"] },
  { folio: "REC-RS-0004", fecha: new Date(), sucursal: "Aguascalientes",
    paciente: "Ricardo Fuentes",      medicamentos: ["Salbutamol inhalador"] },
  { folio: "REC-RS-0005", fecha: new Date(), sucursal: "Jalisco",
    paciente: "Gabriela Soto",        medicamentos: ["Insulina glargina", "Ibuprofeno 400 mg"] }
], { writeConcern: { w: "majority" } });

print("");
print("Recetas guardadas en el primario: " + Object.keys(r.insertedIds).length);
print("Se uso writeConcern { w: 'majority' }: la escritura se confirma hasta que");
print("la mayoria de los nodos del conjunto la recibio.");
print("");
db.recetas.find({}, { _id: 0, folio: 1, sucursal: 1, paciente: 1 }).forEach(function (d) {
  print("   " + d.folio + "  " + d.sucursal.padEnd(16) + d.paciente);
});
print("");
print("Total en el primario: " + db.recetas.countDocuments());
