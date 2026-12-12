// =====================================================================
// EJERCICIO 3 - Punto 1 (parte B): quien es el PRIMARIO y quienes
// los SECUNDARIOS
// =====================================================================
const est = rs.status();

print("==========================================================");
print("  REPLICA SET: " + est.set + "     (hora: " + new Date().toISOString().slice(11,19) + ")");
print("==========================================================");
print("");
print("  SERVIDOR          ROL           SALUD   SEGUNDOS DE RETRASO");
print("  ----------------- ------------- ------- -------------------");

const primario = est.members.filter(function (m) { return m.stateStr === "PRIMARY"; });
const refOp = primario.length ? primario[0].optimeDate : null;

est.members.forEach(function (m) {
  const vivo = (m.health === 1);
  const rol  = vivo ? m.stateStr : "SIN CONEXION";
  const retraso = (!vivo || m.stateStr === "PRIMARY" || !refOp || !m.optimeDate)
      ? "-" : Math.round((refOp - m.optimeDate) / 1000) + " s";
  print("  " + m.name.padEnd(18) +
        rol.padEnd(14) +
        (vivo ? "OK".padEnd(8) : "CAIDO".padEnd(8)) +
        retraso);
});

print("");
if (primario.length) {
  print("  PRIMARIO    : " + primario[0].name + "   (es el unico que acepta escrituras)");
} else {
  print("  PRIMARIO    : NINGUNO - el conjunto no tiene mayoria y esta en solo lectura");
}
const secundarios = est.members.filter(function (m) { return m.stateStr === "SECONDARY"; });
print("  SECUNDARIOS : " + (secundarios.length ? secundarios.map(function (m) { return m.name; }).join(", ")
                                               : "ninguno"));
print("");
