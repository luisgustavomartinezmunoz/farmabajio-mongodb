// =====================================================================
// PUNTO 1 - Diseno del documento de receta medica
// FarmaBajio - Base: farmabajio
// Crea las colecciones de catalogo (lo que NO va dentro de la receta)
// y muestra como se veria un documento de receta.
// =====================================================================

print("\n==============================================");
print("  PUNTO 1 - DISENO DEL DOCUMENTO DE RECETA");
print("==============================================\n");

// ---------- Colecciones de catalogo (referenciadas) ----------
db.pacientes.drop();
db.medicos.drop();
db.sucursales.drop();
db.medicamentos.drop();

// --- Sucursales: las tres de FarmaBajio ---
db.sucursales.insertMany([
  { _id: 1, nombre: "FarmaBajio Aguascalientes Centro", ciudad: "Aguascalientes" },
  { _id: 2, nombre: "FarmaBajio Zacatecas Guadalupe",   ciudad: "Zacatecas" },
  { _id: 3, nombre: "FarmaBajio Guadalajara Chapalita", ciudad: "Jalisco" }
]);

// --- Medicos ---
const especialidades = ["Medicina general","Medicina interna","Pediatria","Cardiologia","Geriatria"];
const nombresMedicos = ["Jorge Medina","Ana Lucia Prieto","Raul Cervantes","Monica Estrada",
                        "Hector Villalobos","Sofia Rangel","Ernesto Duarte","Claudia Ibarra"];
let medicos = [];
for (let i = 1; i <= 40; i++) {
  medicos.push({
    _id: i,
    nombre: "Dr(a). " + nombresMedicos[i % nombresMedicos.length] + " " + i,
    cedula: String(7000000 + i),
    especialidad: especialidades[i % especialidades.length]
  });
}
db.medicos.insertMany(medicos);

// --- Pacientes ---
const nombresPac = ["Maria Fernanda Rivas","Luis Gustavo Martinez","Carmen Delgado","Oscar Nunez",
                    "Patricia Alvarado","Ricardo Fuentes","Gabriela Soto","Javier Oropeza",
                    "Elena Zamudio","Arturo Barrios"];
let pacientes = [];
for (let i = 1; i <= 500; i++) {
  pacientes.push({
    _id: i,
    nombre: nombresPac[i % nombresPac.length] + " " + i,
    fecha_nacimiento: new Date(1950 + (i % 55), i % 12, (i % 27) + 1),
    telefono: "449-" + String(1000000 + i).slice(-7)
  });
}
db.pacientes.insertMany(pacientes);

// --- Catalogo de medicamentos ---
const base = [
  ["Amoxicilina","Amoxicilina trihidratada","Capsulas 500 mg"],
  ["Paracetamol","Paracetamol","Tabletas 750 mg"],
  ["Metformina","Clorhidrato de metformina","Tabletas 850 mg"],
  ["Losartan","Losartan potasico","Tabletas 50 mg"],
  ["Omeprazol","Omeprazol","Capsulas 20 mg"],
  ["Ibuprofeno","Ibuprofeno","Tabletas 400 mg"],
  ["Insulina glargina","Insulina glargina","Solucion inyectable 100 UI/mL"],
  ["Warfarina","Warfarina sodica","Tabletas 5 mg"],
  ["Salbutamol","Sulfato de salbutamol","Inhalador 100 mcg"],
  ["Clonazepam","Clonazepam","Tabletas 2 mg"]
];
let meds = [];
for (let i = 0; i < 60; i++) {
  const b = base[i % base.length];
  meds.push({
    _id: i + 1,
    nombre: b[0] + " " + (i + 1),
    principio_activo: b[1],
    presentacion: b[2],
    requiere_receta: (i % 3 === 0),
    refrigerado: (i % 7 === 0)
  });
}
db.medicamentos.insertMany(meds);

print("Colecciones de catalogo creadas:");
print("  sucursales  : " + db.sucursales.countDocuments());
print("  medicos     : " + db.medicos.countDocuments());
print("  pacientes   : " + db.pacientes.countDocuments());
print("  medicamentos: " + db.medicamentos.countDocuments());

// ---------- Ejemplo del documento de receta ----------
const ejemplo = {
  folio: "REC-2026-000001",
  fecha: new Date("2026-12-12T10:30:00Z"),
  estado: "surtida",
  paciente: { _id: 318, nombre: "Maria Fernanda Rivas", telefono: "449-1000318" },
  medico:   { _id: 12, nombre: "Dr(a). Monica Estrada 12", cedula: "7000012",
              especialidad: "Medicina interna" },
  sucursal: { _id: 1, nombre: "FarmaBajio Aguascalientes Centro", ciudad: "Aguascalientes" },
  medicamentos: [
    { medicamento_id: 1, nombre: "Amoxicilina 1", dosis: "1 capsula cada 8 horas",
      duracion_dias: 7, cantidad: 21 },
    { medicamento_id: 2, nombre: "Paracetamol 2", dosis: "1 tableta cada 6 horas si hay fiebre",
      duracion_dias: 3, cantidad: 12 }
  ],
  observaciones: "Tomar con alimentos."
};

print("\n--- Documento de receta propuesto ---");
printjson(ejemplo);

print("\nQue va EMBEBIDO : medicamentos recetados (con su dosis), y los datos minimos");
print("                  de paciente, medico y sucursal (_id + nombre).");
print("Que va REFERENCIADO: pacientes, medicos, sucursales y el catalogo de");
print("                  medicamentos viven en sus propias colecciones.");
print("\n[OK] Punto 1 terminado\n");
