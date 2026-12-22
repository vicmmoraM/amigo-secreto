import { useEffect, useRef } from "react";

const COLORES = ["#ff4b4b", "#ffd45e", "#5cf0a0", "#6cc4ff", "#ff8fd1"];

// Guirnalda de luces colgando de lado a lado
function Luces({ ancho = 1920, ondas = 12 }) {
  const paso = ancho / ondas;
  return (
    <svg className="luces" viewBox={`0 0 ${ancho} 96`} width={ancho} height="96">
      {Array.from({ length: ondas }, (_, i) => {
        const x0 = i * paso;
        return (
          <g key={i}>
            <path d={`M${x0} 4 Q${x0 + paso / 2} 76 ${x0 + paso} 4`} stroke="#0c1a14" strokeWidth="3" fill="none" />
            {[1, 2, 3, 4].map((b) => {
              const t = b / 5;
              const x = x0 + paso * t;
              const y = 4 + 144 * t * (1 - t);
              const n = i * 4 + b;
              return (
                <g key={b} className="foco" style={{ animationDelay: `${(n % 7) * 0.35}s` }}>
                  <rect x={x - 3} y={y - 1} width="6" height="7" rx="1" fill="#1b2a22" />
                  <path d={`M${x - 6} ${y + 6} Q${x - 7} ${y + 23} ${x} ${y + 24} Q${x + 7} ${y + 23} ${x + 6} ${y + 6}Z`} fill={COLORES[n % COLORES.length]} />
                </g>
              );
            })}
          </g>
        );
      })}
    </svg>
  );
}

function Acebo({ className }) {
  return (
    <svg className={`acebo ${className}`} viewBox="-80 -60 160 120">
      {[-150, -30, 90].map((giro) => (
        <path key={giro} transform={`rotate(${giro})`} fill="#1f6b45" stroke="#e2b857" strokeWidth="1"
          d="M0 0Q12-20 24-12Q30-26 42-14Q52-20 66 0Q52 20 42 14Q30 26 24 12Q12 20 0 0Z" />
      ))}
      {[[-6, -2], [8, 4], [-2, 12]].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r="11" fill="#b01d33" stroke="#6e0f1e" strokeWidth="1.5" />
      ))}
    </svg>
  );
}

// Nieve que cae. No se anima si el sistema pide reducir movimiento.
function Nieve() {
  const ref = useRef(null);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lienzo = ref.current;
    const cx = lienzo.getContext("2d");
    const medir = () => {
      lienzo.width = innerWidth;
      lienzo.height = innerHeight;
    };
    medir();
    addEventListener("resize", medir);
    const copos = Array.from({ length: 70 }, () => ({
      x: Math.random() * innerWidth, y: Math.random() * innerHeight,
      r: Math.random() * 2.2 + 0.8, v: Math.random() * 0.6 + 0.25,
      o: Math.random() * 6.28, a: Math.random() * 0.45 + 0.3,
    }));
    let cuadro;
    const pintar = () => {
      cx.clearRect(0, 0, lienzo.width, lienzo.height);
      for (const c of copos) {
        c.y += c.v;
        c.o += 0.012;
        c.x += Math.sin(c.o) * 0.35;
        if (c.y > lienzo.height + 5) {
          c.y = -5;
          c.x = Math.random() * lienzo.width;
        }
        cx.fillStyle = `rgba(255,255,255,${c.a})`;
        cx.beginPath();
        cx.arc(c.x, c.y, c.r, 0, 6.283);
        cx.fill();
      }
      cuadro = requestAnimationFrame(pintar);
    };
    pintar();
    return () => {
      cancelAnimationFrame(cuadro);
      removeEventListener("resize", medir);
    };
  }, []);
  return <canvas ref={ref} className="nieve" />;
}

export default function Navidad() {
  return (
    <div className="navidad" aria-hidden="true">
      <Luces />
      <Acebo className="izq" />
      <Acebo className="der" />
      <Nieve />
    </div>
  );
}
