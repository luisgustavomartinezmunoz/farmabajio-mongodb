// =====================================================================
// PUNTO 2 - Coleccion "recetas" con validacion por JSON Schema
// MongoDB debe RECHAZAR una receta sin paciente o sin medicamentos.
// =====================================================================

print("\n==============================================");
print("  PUNTO 2 - VALIDACION DE LA COLECCION recetas");
print("==============================================\n");

db.recetas.drop();

db.createCollection("recetas", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      title: "Validacion de receta medica de FarmaBajio",
      required: ["folio", "fecha", "paciente", "medico", "sucursal", "medicamentos"],
      properties: {
        folio:  { bsonType: "string", description: "Folio obligatorio" },
        fecha:  { bsonType: "date",   description: "Fecha obligatoria y de tipo date" },
        estado: { enum: ["pendiente", "surtida", "cancelada"] },

        paciente: {
          bsonType: "object",
          required: ["_id", "nombre"],
          description: "La receta NO puede existir sin paciente",
          properties: {
            _id:      { bsonType: "number" },
            nombre:   { bsonType: "string" },
            telefono: { bsonType: "string" }
          }
        },

        medico: {
          bsonType: "object",
          required: ["_id", "nombre", "cedula"],
          properties: {
            _id:          { bsonType: "number" },
            nombre:       { bsonType: "string" },
            cedula:       { bsonType: "string" },
            especialidad: { bsonType: "string" }
          }
        },

        sucursal: {
          bsonType: "object",
          required: ["_id", "nombre"],
          properties: {
            _id:    { bsonType: "number" },
            nombre: { bsonType: "string" },
            ciudad: { bsonType: "string" }
          }
        },

        medicamentos: {
          bsonType: "array",
          minItems: 1,
          description: "Debe traer al menos un medicamento con su dosis",
          items: {
            bsonType: "object",
            required: ["medicamento_id", "nombre", "dosis"],
            properties: {
              medicamento_id: { bsonType: "number" },
              nombre:         { bsonType: "string" },
              dosis:          { bsonType: "string" },
              duracion_dias:  { bsonType: "number" },
              cantidad:       { bsonType: "number" }
            }
          }
        }
      }
    }
  },
  validationLevel: "strict",
  validationAction: "error"
});

print("Coleccion 'recetas' creada con validationLevel=strict y validationAction=error\n");

// ------------------ PRUEBAS ------------------
// Convierte el error de validacion de MongoDB en una explicacion corta.
function motivos(reglas, prefijo, salida) {
  reglas.forEach(function (r) {
    if (r.operatorName === "required" && r.missingProperties) {
      salida.push(prefijo + "falta el campo obligatorio '" + r.missingProperties.join(", ") + "'");
    }
    if (r.operatorName === "minItems") {
      salida.push(prefijo + "el arreglo debe traer al menos " + r.specifiedAs.minItems +
                  " elemento(s) y trae " + r.numberOfItems);
    }
    if (r.operatorName === "items" && r.details) {
      motivos(r.details, prefijo + "medicamento[" + r.itemIndex + "]: ", salida);
    }
    if (r.propertiesNotSatisfied) {
      r.propertiesNotSatisfied.forEach(function (pr) {
        if (pr.details) motivos(pr.details, prefijo + pr.propertyName + ": ", salida);
      });
    }
  });
  return salida;
}

function probar(titulo, doc) {
  print("-----------------------------------------------------------");
  print("PRUEBA: " + titulo);
  try {
    db.recetas.insertOne(doc);
    print("  >> RESULTADO: INSERTADA (cumple el esquema)");
  } catch (e) {
    print("  >> RESULTADO: RECHAZADA POR MONGODB  (error " + e.code + ": Document failed validation)");
    if (e.errInfo && e.errInfo.details) {
      motivos(e.errInfo.details.schemaRulesNotSatisfied, "", []).forEach(function (m) {
        print("     motivo -> " + m);
      });
    }
  }
  print("");
}

// 1) Receta COMPLETA -> debe pasar
probar("receta completa y correcta", {
  folio: "REC-2026-000001",
  fecha: new Date("2026-12-12T10:30:00Z"),
  estado: "surtida",
  paciente: { _id: 318, nombre: "Maria Fernanda Rivas 318", telefono: "449-1000318" },
  medico:   { _id: 12, nombre: "Dr(a). Monica Estrada 12", cedula: "7000012", especialidad: "Medicina interna" },
  sucursal: { _id: 1, nombre: "FarmaBajio Aguascalientes Centro", ciudad: "Aguascalientes" },
  medicamentos: [
    { medicamento_id: 1, nombre: "Amoxicilina 1", dosis: "1 capsula cada 8 horas", duracion_dias: 7, cantidad: 21 },
    { medicamento_id: 2, nombre: "Paracetamol 2", dosis: "1 tableta cada 6 horas", duracion_dias: 3, cantidad: 12 }
  ],
  observaciones: "Tomar con alimentos."
});

// 2) SIN PACIENTE -> debe rechazarse
probar("receta SIN paciente", {
  folio: "REC-2026-000002",
  fecha: new Date(),
  estado: "pendiente",
  medico:   { _id: 12, nombre: "Dr(a). Monica Estrada 12", cedula: "7000012" },
  sucursal: { _id: 1, nombre: "FarmaBajio Aguascalientes Centro" },
  medicamentos: [ { medicamento_id: 1, nombre: "Amoxicilina 1", dosis: "1 capsula cada 8 horas" } ]
});

// 3) SIN MEDICAMENTOS -> debe rechazarse
probar("receta SIN medicamentos", {
  folio: "REC-2026-000003",
  fecha: new Date(),
  estado: "pendiente",
  paciente: { _id: 7, nombre: "Oscar Nunez 7" },
  medico:   { _id: 12, nombre: "Dr(a). Monica Estrada 12", cedula: "7000012" },
  sucursal: { _id: 2, nombre: "FarmaBajio Zacatecas Guadalupe" }
});

// 4) ARREGLO DE MEDICAMENTOS VACIO -> debe rechazarse (minItems: 1)
probar("receta con medicamentos = [] (arreglo vacio)", {
  folio: "REC-2026-000004",
  fecha: new Date(),
  estado: "pendiente",
  paciente: { _id: 7, nombre: "Oscar Nunez 7" },
  medico:   { _id: 12, nombre: "Dr(a). Monica Estrada 12", cedula: "7000012" },
  sucursal: { _id: 2, nombre: "FarmaBajio Zacatecas Guadalupe" },
  medicamentos: []
});

// 5) MEDICAMENTO SIN DOSIS -> debe rechazarse
probar("receta con un medicamento SIN dosis", {
  folio: "REC-2026-000005",
  fecha: new Date(),
  estado: "pendiente",
  paciente: { _id: 7, nombre: "Oscar Nunez 7" },
  medico:   { _id: 12, nombre: "Dr(a). Monica Estrada 12", cedula: "7000012" },
  sucursal: { _id: 3, nombre: "FarmaBajio Guadalajara Chapalita" },
  medicamentos: [ { medicamento_id: 5, nombre: "Omeprazol 5" } ]
});

print("===========================================================");
print("Documentos en la coleccion despues de las pruebas: " + db.recetas.countDocuments());
print("Solo debe haber 1: la unica receta valida.");
print("[OK] Punto 2 terminado\n");
