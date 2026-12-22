import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { codificar, decodificar, sortear } from "./sorteo.js";
import "./estilos.css";

const NOMBRES_INICIALES = ["Andrea", "Victor", "José", "Ken", "Nicole", "Armando", "Yuris", "Anthony", "Gabriel", "Jimmy"];
const YA_COMPRARON = ["Armando", "Nicole"];
const CLAVE_CONFIG = "amigo-secreto:config";
const CLAVE = "amigo-secreto";

// Lo que ve cada persona al abrir su link
// Se puede abrir una sola vez por navegador. La muestra no gasta nada.
function Revelar({ de, para, muestra = false }) {
  const marca = `${CLAVE}:visto:${codificar(de, para)}`;
  const [estado, setEstado] = useState(() => (!muestra && localStorage.getItem(marca) ? "usado" : "cerrado"));

  function abrir() {
    if (!muestra) localStorage.setItem(marca, "1");
    setEstado("abierto");
  }

  return (
    <main>
      {muestra && <p className="aviso">Esto es una muestra</p>}
      <h1>🎁 Hola, {de}</h1>
      {estado === "cerrado" && (
        <>
          <p>Solo puedes abrirlo <strong>una vez</strong>. Que nadie mire tu pantalla 👀</p>
          <button onClick={abrir}>Ver mi amigo secreto</button>
        </>
      )}
      {estado === "abierto" && (
        <>
          <p>Tu amigo secreto es:</p>
          <p className="nombre">{para}</p>
          <button onClick={() => setEstado("usado")}>Listo, ya lo memoricé</button>
        </>
      )}
      {estado === "usado" && <p>Este link ya fue abierto 🔒</p>}
      {muestra && <p><a href="#">← Volver</a></p>}
    </main>
  );
}

// Lo que ve quien organiza: hace el sorteo y reparte los links
function Organizar() {
  const [config, setConfig] = useState(
    () =>
      JSON.parse(localStorage.getItem(CLAVE_CONFIG)) ?? {
        nombres: NOMBRES_INICIALES.join("\n"),
        fijos: YA_COMPRARON.map((de) => ({ de, para: "" })),
      },
  );
  useEffect(() => localStorage.setItem(CLAVE_CONFIG, JSON.stringify(config)), [config]);
  const participantes = [...new Set(config.nombres.split("\n").map((n) => n.trim()).filter(Boolean))];

  function cambiarFijo(i, cambio) {
    setConfig({ ...config, fijos: config.fijos.map((f, j) => (i === j ? { ...f, ...cambio } : f)) });
  }
  const [oculto, setOculto] = useState(true);
  const [sorteo, setSorteo] = useState(() => JSON.parse(localStorage.getItem(CLAVE)));
  const [copiado, setCopiado] = useState("");
  const [error, setError] = useState("");
  const [pestana, setPestana] = useState(sorteo ? "links" : "config");

  function hacerSorteo() {
    if (participantes.length < 3) return setError("Pon al menos 3 participantes.");
    if (!config.fijos.every((f) => participantes.includes(f.de) && participantes.includes(f.para)))
      return setError("Completa (o quita) las parejas de quienes ya compraron.");
    if (new Set(config.fijos.map((f) => f.de)).size !== config.fijos.length)
      return setError("Hay una persona repetida en quienes ya compraron.");
    if (sorteo && !confirm("Ya hay un sorteo. Si haces otro, los links anteriores quedan desactualizados. ¿Seguir?")) return;
    try {
      const nuevo = sortear(participantes, Object.fromEntries(config.fijos.map((f) => [f.de, f.para])));
      localStorage.setItem(CLAVE, JSON.stringify(nuevo));
      setSorteo(nuevo);
      setCopiado("");
      setError("");
      setPestana("links");
    } catch (e) {
      setError(e.message);
    }
  }

  async function copiar(nombre) {
    const link = `${location.origin}${location.pathname}#${codificar(nombre, sorteo[nombre])}`;
    try {
      await navigator.clipboard.writeText(link);
      setCopiado(nombre);
    } catch {
      prompt(`Copia el link de ${nombre}:`, link);
    }
  }

  return (
    <main>
      <h1>🎁 Amigo Secreto</h1>
      <nav>
        <button aria-pressed={pestana === "links"} onClick={() => setPestana("links")}>Participantes</button>
        <button aria-pressed={pestana === "config"} onClick={() => setPestana("config")}>⚙️ Configuración</button>
      </nav>

      {pestana === "config" && (
        <>
          <h2>Participantes (uno por línea)</h2>
          <textarea
            rows={10}
            aria-label="Participantes"
            value={config.nombres}
            onChange={(e) => setConfig({ ...config, nombres: e.target.value })}
          />

          <h2>Ya compraron: se quedan con su persona</h2>
          {config.fijos.map((fijo, i) => (
            <div className="fila" key={i}>
              <select aria-label="Quién compró" value={fijo.de} onChange={(e) => cambiarFijo(i, { de: e.target.value })}>
                <option value="">Quién…</option>
                {participantes.map((p) => (
                  <option key={p}>{p}</option>
                ))}
              </select>
              →
              <select
                aria-label="A quién le regala"
                className={oculto ? "oculto" : ""}
                value={fijo.para}
                onChange={(e) => cambiarFijo(i, { para: e.target.value })}
              >
                <option value="">A quién…</option>
                {participantes.filter((p) => p !== fijo.de).map((p) => (
                  <option key={p}>{p}</option>
                ))}
              </select>
              <button aria-label="Quitar" onClick={() => setConfig({ ...config, fijos: config.fijos.filter((_, j) => j !== i) })}>
                ✕
              </button>
            </div>
          ))}
          <button onClick={() => setConfig({ ...config, fijos: [...config.fijos, { de: "", para: "" }] })}>
            + Agregar pareja
          </button>
          <label className="check">
            <input type="checkbox" checked={oculto} onChange={(e) => setOculto(e.target.checked)} />
            Ocultar nombres 🙈
          </label>
          <button onClick={hacerSorteo}>🎲 Sortear</button>
          {error && <p role="alert">{error}</p>}
        </>
      )}

      {pestana === "links" && (
        <>
          {sorteo ? (
            <>
              <h2>Envía a cada uno su link</h2>
              <ul>
                {Object.keys(sorteo).map((nombre) => (
                  <li key={nombre}>
                    {nombre}
                    <button onClick={() => copiar(nombre)}>{copiado === nombre ? "Copiado ✓" : "Copiar link"}</button>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p>Primero haz el sorteo en Configuración.</p>
          )}
          <p><a href="#muestra">👀 Ver muestra de lo que verá cada participante</a></p>
        </>
      )}
    </main>
  );
}

function App() {
  const [hash, setHash] = useState(location.hash);
  useEffect(() => {
    const actualizar = () => setHash(location.hash);
    addEventListener("hashchange", actualizar);
    return () => removeEventListener("hashchange", actualizar);
  }, []);

  if (!hash.slice(1)) return <Organizar />;
  if (hash === "#muestra") return <Revelar de="Participante" para="Nombre de ejemplo" muestra />;
  const pareja = decodificar(hash.slice(1));
  return pareja ? <Revelar key={hash} {...pareja} /> : <main>Este link no es válido 😕</main>;
}

createRoot(document.getElementById("root")).render(<App />);
