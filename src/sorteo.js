const azar = (n) => crypto.getRandomValues(new Uint32Array(1))[0] % n;

function mezclar(lista) {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = azar(i + 1);
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

// Devuelve { quienRegala: quienRecibe } respetando las parejas fijas
export function sortear(participantes, fijos) {
  const tomados = Object.values(fijos);
  if (new Set(tomados).size !== tomados.length)
    throw new Error("Dos personas no pueden regalarle a la misma persona.");
  if (Object.entries(fijos).some(([de, para]) => de === para))
    throw new Error("Nadie puede regalarse a sí mismo.");

  const dan = participantes.filter((p) => !(p in fijos));
  const reciben = participantes.filter((p) => !tomados.includes(p));

  for (let intento = 0; intento < 10000; intento++) {
    const mezcla = mezclar(reciben);
    if (dan.every((de, i) => de !== mezcla[i]))
      return { ...fijos, ...Object.fromEntries(dan.map((de, i) => [de, mezcla[i]])) };
  }
  throw new Error("No hay un sorteo posible con esas parejas fijas.");
}

// El link lleva solo la pareja de una persona, codificada para que no se lea a simple vista
export function codificar(de, para) {
  const bytes = new TextEncoder().encode(JSON.stringify([de, para]));
  return btoa(String.fromCharCode(...bytes)).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
}

export function decodificar(texto) {
  try {
    const binario = atob(texto.replaceAll("-", "+").replaceAll("_", "/"));
    const [de, para] = JSON.parse(new TextDecoder().decode(Uint8Array.from(binario, (c) => c.charCodeAt(0))));
    return de && para ? { de, para } : null;
  } catch {
    return null;
  }
}
