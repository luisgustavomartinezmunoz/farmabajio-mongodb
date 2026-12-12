// =====================================================================
// EJERCICIO 4 - Punto 2: coleccion 'ventas' repartida entre los dos
// shards, usando el folio con hash como shard key, y carga de 50,000
// ventas de prueba. Se ejecuta en el router mongos.
// =====================================================================

print("==============================================================");
print("  CARGA DE 50,000 VENTAS REPARTIDAS ENTRE LOS DOS SHARDS");
print("==============================================================");
print("");

const admin = db.getSiblingDB("admin");

// 1) Permitir sharding en la base
try { admin.runCommand({ enableSharding: "farmabajio" }); } catch (e) {}
print("1) Sharding habilitado en la base 'farmabajio'");

// 2) Empezar de cero
db.ventas.drop();

// 3) Repartir la coleccion usando el folio con hash
admin.runCommand({ shardCollection: "farmabajio.ventas", key: { folio: "hashed" } });
print("2) Coleccion 'ventas' repartida con shard key { folio: 'hashed' }");
print("   El hash del folio decide en que shard cae cada venta, lo que");
print("   reparte parejo aunque los folios sean consecutivos.");
print("");

// 4) Cargar 50,000 ventas
const TOTAL = 50000, LOTE = 5000;
const sucursales = ["Aguascalientes", "Zacatecas", "Jalisco"];
const clientes = ["Maria Rivas","Oscar Nunez","Carmen Delgado","Ricardo Fuentes","Gabriela Soto",
                  "Javier Oropeza","Elena Zamudio","Arturo Barrios","Patricia Alvarado","Luis Martinez"];

print("3) Insertando " + TOTAL + " ventas en lotes de " + LOTE + "...");
const inicio = new Date();

for (let l = 0; l < TOTAL / LOTE; l++) {
  let docs = [];
  for (let i = 0; i < LOTE; i++) {
    const n = l * LOTE + i + 1;
    docs.push({
      folio:    "V-" + String(n).padStart(6, "0"),
      sucursal: sucursales[n % sucursales.length],
      fecha:    new Date(Date.now() - Math.floor(Math.random() * 365) * 86400000),
      cliente:  clientes[Math.floor(Math.random() * clientes.length)],
      total:    Math.round((50 + Math.random() * 1950) * 100) / 100
    });
  }
  db.ventas.insertMany(docs, { ordered: false });
  print("   lote " + (l + 1) + "/" + (TOTAL / LOTE) + "  (" + ((l + 1) * LOTE) + " ventas)");
}

print("");
print("Ventas insertadas: " + db.ventas.countDocuments());
print("Tiempo de carga  : " + (new Date() - inicio) + " ms");
print("");
