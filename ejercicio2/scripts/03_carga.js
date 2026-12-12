// =====================================================================
// PUNTO 3 (parte A) - Carga de 10,000 recetas de prueba
// Se insertan en lotes de 1,000 usando bulkWrite.
// La coleccion ya tiene la validacion del punto 2 activa, asi que
// todas las recetas generadas deben cumplir el esquema.
// =====================================================================

print("\n==============================================");
print("  PUNTO 3-A - CARGA DE 10,000 RECETAS");
print("==============================================\n");

const TOTAL = 10000;
const LOTE  = 1000;

const pacientes = db.pacientes.find({}, { nombre: 1, telefono: 1 }).toArray();
const medicos   = db.medicos.find({}, { nombre: 1, cedula: 1, especialidad: 1 }).toArray();
const sucursales= db.sucursales.find({}).toArray();
const medicamentos = db.medicamentos.find({}, { nombre: 1 }).toArray();

if (pacientes.length === 0) {
  print("ERROR: primero hay que correr 01_diseno.js para crear los catalogos.");
  quit(1);
}

print("Catalogos disponibles -> pacientes: " + pacientes.length +
      " | medicos: " + medicos.length +
      " | sucursales: " + sucursales.length +
      " | medicamentos: " + medicamentos.length);

const dosisPosibles = [
  "1 tableta cada 8 horas", "1 capsula cada 12 horas", "2 tabletas cada 24 horas",
  "1 tableta cada 6 horas si hay dolor", "5 mL cada 8 horas", "1 aplicacion cada 12 horas"
];
const estados = ["surtida", "pendiente", "cancelada"];

function aleatorio(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

// La carga debe poder repetirse: se limpian las recetas previas.
// Se usa deleteMany (no drop) para NO perder la validacion del punto 2.
const previas = db.recetas.countDocuments();
if (previas > 0) {
  db.recetas.deleteMany({});
  print("Se limpiaron " + previas + " receta(s) de corridas anteriores.");
}

const inicio = new Date();
let insertadas = 0;

for (let lote = 0; lote < TOTAL / LOTE; lote++) {
  let docs = [];
  for (let i = 0; i < LOTE; i++) {
    const n   = lote * LOTE + i + 1;
    const pac = aleatorio(pacientes);
    const med = aleatorio(medicos);
    const suc = aleatorio(sucursales);

    // de 1 a 4 medicamentos por receta
    const cuantos = 1 + Math.floor(Math.random() * 4);
    let listaMeds = [];
    for (let k = 0; k < cuantos; k++) {
      const m = aleatorio(medicamentos);
      listaMeds.push({
        medicamento_id: m._id,
        nombre: m.nombre,
        dosis: aleatorio(dosisPosibles),
        duracion_dias: 3 + Math.floor(Math.random() * 12),
        cantidad: 5 + Math.floor(Math.random() * 40)
      });
    }

    // fechas repartidas en los ultimos 2 anios
    const fecha = new Date(Date.now() - Math.floor(Math.random() * 730) * 86400000);

    docs.push({
      folio: "REC-2026-" + String(n).padStart(6, "0"),
      fecha: fecha,
      estado: aleatorio(estados),
      paciente: { _id: pac._id, nombre: pac.nombre, telefono: pac.telefono },
      medico:   { _id: med._id, nombre: med.nombre, cedula: med.cedula, especialidad: med.especialidad },
      sucursal: { _id: suc._id, nombre: suc.nombre, ciudad: suc.ciudad },
      medicamentos: listaMeds
    });
  }
  const r = db.recetas.insertMany(docs, { ordered: false });
  insertadas += r.insertedIds ? Object.keys(r.insertedIds).length : LOTE;
  print("  lote " + (lote + 1) + "/" + (TOTAL / LOTE) + " insertado  (acumulado: " + insertadas + ")");
}

const ms = new Date() - inicio;

print("\n-----------------------------------------------------------");
print("Recetas insertadas en esta corrida : " + insertadas);
print("Total de documentos en 'recetas'   : " + db.recetas.countDocuments());
print("Tiempo de carga                    : " + ms + " ms");
print("-----------------------------------------------------------");
const muestra = db.recetas.findOne({ folio: "REC-2026-005000" });
print("\nEjemplo de una receta ya cargada (folio REC-2026-005000):");
print("  paciente     : " + muestra.paciente._id + " - " + muestra.paciente.nombre);
print("  medico       : " + muestra.medico.nombre + " (cedula " + muestra.medico.cedula + ")");
print("  sucursal     : " + muestra.sucursal.nombre);
print("  fecha        : " + muestra.fecha.toISOString().slice(0,10));
print("  estado       : " + muestra.estado);
print("  medicamentos : " + muestra.medicamentos.length + " -> " +
      muestra.medicamentos.map(function (m) { return m.nombre + " (" + m.dosis + ")"; }).join(" | "));
print("\n[OK] Punto 3-A terminado\n");
