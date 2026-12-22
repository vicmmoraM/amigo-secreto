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

function Arbol() {
  return (
    <svg className="arbol" viewBox="0 0 200 260">
      <path d="M88 220h24v28H88z" fill="#6b4226" />
      <path d="M100 32 50 104h24L32 164h28L14 224h172l-46-60h28l-42-60h24Z" fill="#1f6b45" stroke="#2f8a5e" strokeWidth="3" strokeLinejoin="round" />
      <path d="M68 100q34 20 62-2M50 158q52 30 100-4M36 212q66 28 128-6" fill="none" stroke="#e2b857" strokeWidth="4" strokeLinecap="round" />
      {[[96, 80], [118, 128], [78, 140], [104, 178], [62, 196], [140, 194]].map(([x, y], i) => (
        <circle key={i} className="foco" cx={x} cy={y} r="8" fill={COLORES[i % COLORES.length]} style={{ animationDelay: `${i * 0.4}s` }} />
      ))}
      <path d="m100 6 8 18 20 2-15 13 5 20-18-11-18 11 5-20-15-13 20-2Z" fill="#ffd45e" />
    </svg>
  );
}

function Muneco() {
  return (
    <svg className="muneco" viewBox="0 0 160 220">
      <path d="M46 122 12 96M114 122l34-30" stroke="#6b4226" strokeWidth="5" strokeLinecap="round" />
      <circle cx="80" cy="164" r="52" fill="#f4f8ff" />
      <circle cx="80" cy="86" r="36" fill="#f4f8ff" />
      <path d="M48 112q32 18 64 0l4 16q-36 18-72 0Z" fill="#b01d33" />
      <path d="M100 124l14 40-18 4-8-42Z" fill="#8e1f2f" />
      <path d="M52 54h56v10H52zM60 18h40v38H60z" fill="#14100e" />
      <path d="M60 44h40v10H60z" fill="#b01d33" />
      <path d="m80 88 30 8-30 6Z" fill="#f28c28" />
      {[[68, 78], [92, 78], [80, 148], [80, 168], [80, 188]].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="4.5" fill="#14100e" />
      ))}
    </svg>
  );
}

function Regalos() {
  return (
    <svg className="regalos" viewBox="0 0 200 120">
      {[[8, 52, 70, 64, "#8e1f2f", "#e2b857"], [84, 72, 56, 44, "#2f8a5e", "#f6ecd2"], [146, 40, 48, 76, "#e2b857", "#8e1f2f"]].map(([x, y, w, h, caja, cinta]) => (
        <g key={x}>
          <path d={`M${x} ${y}h${w}v${h}h-${w}z`} fill={caja} />
          <path d={`M${x + w / 2 - 5} ${y}h10v${h}h-10zM${x - 3} ${y}h${w + 6}v12h-${w + 6}z`} fill={cinta} />
          <path d={`M${x + w / 2} ${y}c-30-6-18-28 0 0c18-28 30-6 0 0`} fill="none" stroke={cinta} strokeWidth="5" />
        </g>
      ))}
    </svg>
  );
}

function Baston({ className }) {
  return (
    <svg className={`baston ${className}`} viewBox="0 0 60 140" fill="none" strokeWidth="13" strokeLinecap="round">
      <path d="M16 130V36a15 15 0 0 1 30 0v12" stroke="#f6ecd2" />
      <path d="M16 130V36a15 15 0 0 1 30 0v12" stroke="#b01d33" strokeDasharray="10 16" />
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
      <svg className="monte" viewBox="0 0 1200 100" preserveAspectRatio="none">
        <path d="M0 55Q200 5 420 48T820 42T1200 35V100H0Z" fill="#e8f0fa" />
      </svg>
      <Arbol />
      <Muneco />
      <Regalos />
      <Baston className="izq" />
      <Baston className="der" />
      <Acebo className="izq" />
      <Acebo className="der" />
      <Nieve />
    </div>
  );
}
