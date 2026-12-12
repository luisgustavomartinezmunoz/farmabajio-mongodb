// =====================================================================
// PUNTO 2 (apoyo) - Muestra el validador que quedo guardado en MongoDB
// =====================================================================
const info = db.getCollectionInfos({ name: "recetas" })[0];
const esq  = info.options.validator["$jsonSchema"];

print("\n=== VALIDADOR ACTIVO EN LA COLECCION 'recetas' ===\n");
print("validationLevel  : " + info.options.validationLevel);
print("validationAction : " + info.options.validationAction);
print("");
print("Campos obligatorios de la receta:");
print("   " + esq.required.join(", "));
print("");
print("paciente -> campos obligatorios : " + esq.properties.paciente.required.join(", "));
print("medico   -> campos obligatorios : " + esq.properties.medico.required.join(", "));
print("sucursal -> campos obligatorios : " + esq.properties.sucursal.required.join(", "));
print("");
print("medicamentos -> tipo      : " + esq.properties.medicamentos.bsonType);
print("medicamentos -> minItems  : " + esq.properties.medicamentos.minItems + "  (no acepta arreglo vacio)");
print("medicamentos -> cada item : " + esq.properties.medicamentos.items.required.join(", "));
print("");
print("estado -> valores permitidos : " + esq.properties.estado.enum.join(", "));
print("");
