import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { codificar, decodificar, sortear } from "./sorteo.js";
import Navidad from "./Navidad.jsx";
import "@fontsource/cinzel/latin-700.css";
import "@fontsource/eb-garamond/latin-400.css";
import "@fontsource/eb-garamond/latin-600.css";
import "@fontsource/pinyon-script/latin-400.css";
import "./estilos.css";

const CLAVE_CONFIG = "amigo-secreto:config";
const CLAVE = "amigo-secreto";

const TRAZOS = {
  regalo: "M4 11h16v9H4zM3 7h18v4H3zM12 7v13M12 7C10 2 5 4 8 7M12 7c2-5 7-3 4 0",
  quitar: "M6 6l12 12M18 6L6 18",
  mas: "M12 5v14M5 12h14",
  copiar: "M9 9h11v11H9zM5 15H4V4h11v1",
  listo: "M5 13l4 4L19 7",
  candado: "M6 11h12v9H6zM8 11V8a4 4 0 0 1 8 0v3",
};

function Icono({ de }) {
  return (
    <svg className="icono" viewBox="0 0 24 24" aria-hidden="true">
      <path d={TRAZOS[de]} />
    </svg>
  );
}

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
    <main className="revelar">
      {muestra && <p className="aviso">Esto es una muestra</p>}
      <div className={`sello ${estado}`}>
        <Icono de={estado === "usado" ? "candado" : "regalo"} />
      </div>
      <h1>Hola, {de}</h1>
      <div aria-live="polite">
        {estado === "cerrado" && (
          <>
            <p>Solo puedes abrirlo <strong>una vez</strong>. Que nadie mire tu pantalla.</p>
            <button className="principal" onClick={abrir}>Ver mi amigo secreto</button>
          </>
        )}
        {estado === "abierto" && (
          <>
            <p>Tu amigo secreto es</p>
            <p className="nombre">{para}</p>
            <button className="principal" onClick={() => setEstado("usado")}>Listo, ya lo memoricé</button>
          </>
        )}
        {estado === "usado" && <p>Este link ya fue abierto.</p>}
      </div>
      {muestra && <p><a href="#">Volver</a></p>}
    </main>
  );
}

// Lo que ve quien organiza: hace el sorteo y reparte los links
function Organizar() {
  const [config, setConfig] = useState(
    () =>
      JSON.parse(localStorage.getItem(CLAVE_CONFIG)) ?? {
        nombres: "",
        fijos: [],
      },
  );
  useEffect(() => localStorage.setItem(CLAVE_CONFIG, JSON.stringify(config)), [config]);
  const participantes = [...new Set(config.nombres.split("\n").map((n) => n.trim()).filter(Boolean))];

  function cambiarFijo(i, cambio) {
    setConfig({ ...config, fijos: config.fijos.map((f, j) => (i === j ? { ...f, ...cambio } : f)) });
  }
  const [oculto, setOculto] = useState(true);
  const [sorteo, setSorteo] = useState(() => JSON.parse(localStorage.getItem(CLAVE)));
  const [copiados, setCopiados] = useState([]);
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
      setCopiados([]);
      setError("");
      setPestana("links");
    } catch (e) {
      setError(e.message);
    }
  }

  function borrarTodo() {
    if (!confirm("Se borran el sorteo, los participantes y las parejas. ¿Seguir?")) return;
    localStorage.removeItem(CLAVE);
    setSorteo(null);
    setConfig({ nombres: "", fijos: [] });
    setCopiados([]);
    setError("");
    setPestana("config");
  }

  async function copiar(nombre) {
    const link = `${location.origin}${location.pathname}#${codificar(nombre, sorteo[nombre])}`;
    try {
      await navigator.clipboard.writeText(link);
      setCopiados((antes) => [...new Set([...antes, nombre])]);
    } catch {
      prompt(`Copia el link de ${nombre}:`, link);
    }
  }

  return (
    <main>
      <header>
        <Icono de="regalo" />
        <h1>Amigo Secreto</h1>
      </header>
      <nav aria-label="Secciones">
        <button aria-pressed={pestana === "links"} onClick={() => setPestana("links")}>Participantes</button>
        <button aria-pressed={pestana === "config"} onClick={() => setPestana("config")}>Configuración</button>
      </nav>

      {pestana === "config" && (
        <>
          <section>
            <div className="titulo">
              <h2><label htmlFor="nombres">Participantes</label></h2>
              <span>{participantes.length} en total</span>
            </div>
            <p className="ayuda">Un nombre por línea.</p>
            <textarea
              id="nombres"
              rows={Math.max(5, config.nombres.split("\n").length)}
              spellCheck={false}
              placeholder="Escribe o pega los nombres aquí"
              value={config.nombres}
              onChange={(e) => setConfig({ ...config, nombres: e.target.value })}
            />
          </section>

          <section>
            <h2>Ya compraron regalo</h2>
            <p className="ayuda">Se quedan con la misma persona en el sorteo.</p>
            {config.fijos.map((fijo, i) => (
              <div className="fila" key={i}>
                <select aria-label="Quién compró" value={fijo.de} onChange={(e) => cambiarFijo(i, { de: e.target.value })}>
                  <option value="">Quién</option>
                  {participantes.map((p) => (
                    <option key={p}>{p}</option>
                  ))}
                </select>
                <span>le da a</span>
                <select
                  aria-label="A quién le regala"
                  className={oculto && fijo.para ? "oculto" : ""}
                  value={fijo.para}
                  onChange={(e) => cambiarFijo(i, { para: e.target.value })}
                >
                  <option value="">Elegir</option>
                  {participantes.filter((p) => p !== fijo.de).map((p) => (
                    <option key={p}>{p}</option>
                  ))}
                </select>
                <button
                  className="quitar"
                  aria-label={`Quitar pareja ${i + 1}`}
                  onClick={() => setConfig({ ...config, fijos: config.fijos.filter((_, j) => j !== i) })}
                >
                  <Icono de="quitar" />
                </button>
              </div>
            ))}
            <div className="titulo">
              <button className="texto" onClick={() => setConfig({ ...config, fijos: [...config.fijos, { de: "", para: "" }] })}>
                <Icono de="mas" /> Agregar pareja
              </button>
              <label className="check">
                <input type="checkbox" checked={oculto} onChange={(e) => setOculto(e.target.checked)} />
                Ocultar nombres
              </label>
            </div>
          </section>

          {error && <p role="alert">{error}</p>}
          <button className="principal" onClick={hacerSorteo}>Sortear</button>
        </>
      )}

      {pestana === "links" && (
        <section>
          {sorteo ? (
            <>
              <div className="titulo">
                <h2>Envía a cada uno su link</h2>
                <span>{copiados.length} de {Object.keys(sorteo).length} copiados</span>
              </div>
              <p className="ayuda">Mándalo por privado y no lo abras tú.</p>
              <ul>
                {Object.keys(sorteo).map((nombre) => (
                  <li key={nombre}>
                    {nombre}
                    <button className={copiados.includes(nombre) ? "copiar hecho" : "copiar"} onClick={() => copiar(nombre)}>
                      <Icono de={copiados.includes(nombre) ? "listo" : "copiar"} />
                      {copiados.includes(nombre) ? "Copiado" : "Copiar link"}
                    </button>
                  </li>
                ))}
              </ul>
              <button className="borrar" onClick={borrarTodo}>Borrar sorteo y empezar de cero</button>
            </>
          ) : (
            <>
              <p>Todavía no hay sorteo.</p>
              <button className="principal" onClick={() => setPestana("config")}>Configurar y sortear</button>
            </>
          )}
          <p className="pie"><a href="#muestra">Ver lo que verá cada participante</a></p>
        </section>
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
  return pareja ? <Revelar key={hash} {...pareja} /> : <main className="revelar">Este link no es válido. Pide uno nuevo a quien organiza.</main>;
}

createRoot(document.getElementById("root")).render(
  <>
    <Navidad />
    <App />
  </>,
);
