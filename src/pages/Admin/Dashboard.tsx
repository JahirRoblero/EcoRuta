import { useEffect, useState } from "react";
import { Link } from "react-router";
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "motion/react";
import type { Variants } from "motion/react";
import styles from "./Dashboard.module.css";
import Icono from "./IconosInicio";
import type { NombreIcono } from "./IconosInicio";
import { obtenerEstadisticas } from "../../services/adminEstadisticasApi";

interface Estadisticas {
  usuariosActivos: number;
  usuariosPorRol: Record<string, number>;
  rutasActivas: number;
  rutasTotales: number;
  reportesPorEstado: Record<string, number>;
  recorridosHoy: number;
  recorridosEnCurso: number;
  incidenciasAbiertas: number;
}

interface Dato {
  etiqueta: string;
  valor: number;
  sufijo?: string;
  detalle: string;
  tono?: "alerta" | "ok";
}

const ESTADOS_REPORTE = [
  { clave: "PENDIENTE", nombre: "Pendientes", color: "#b38e5d" },
  { clave: "EN_PROCESO", nombre: "En proceso", color: "#d4a017" },
  { clave: "ATENDIDO", nombre: "Atendidos", color: "#2e7d32" },
  { clave: "RECHAZADO", nombre: "Rechazados", color: "#c0392b" },
];

const ACCESOS: { ruta: string; etiqueta: string; icono: NombreIcono }[] = [
  { ruta: "/admin/rutas", etiqueta: "Administrar rutas", icono: "ruta" },
  {
    ruta: "/admin/operadores",
    etiqueta: "Alta de conductor",
    icono: "altaUsuario",
  },
  {
    ruta: "/admin/asignaciones",
    etiqueta: "Asignar recorrido",
    icono: "calendario",
  },
  { ruta: "/admin/reportes", etiqueta: "Revisar reportes", icono: "lista" },
];

const RADIO = 42;
const CIRCUNFERENCIA = 2 * Math.PI * RADIO;

const FRANJA: Variants = {
  oculto: {},
  visible: { transition: { staggerChildren: 0.07, delayChildren: 0.1 } },
};

const CELDA: Variants = {
  oculto: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.3, ease: "easeOut" } },
};

function Contador({ valor }: { valor: number }) {
  const reducido = useReducedMotion();
  const cuenta = useMotionValue(0);
  const texto = useTransform(cuenta, (v) => Math.round(v));

  useEffect(() => {
    const control = animate(cuenta, valor, {
      duration: reducido ? 0 : 0.9,
      ease: "easeOut",
    });
    return () => control.stop();
  }, [cuenta, valor, reducido]);

  return <motion.span>{texto}</motion.span>;
}

function mensajeDeError(error: unknown): string {
  const estado = (error as { status?: number } | null)?.status;
  if (estado === 403) return "No tienes permisos para ver las estadísticas.";
  return "No se pudieron cargar las estadísticas. Intenta de nuevo.";
}

function fechaDeHoy(): string {
  const texto = new Date().toLocaleDateString("es-MX", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

function saludo(): string {
  const hora = new Date().getHours();
  if (hora < 12) return "Buenos días";
  if (hora < 19) return "Buenas tardes";
  return "Buenas noches";
}

function textoHoy(datos: Estadisticas): string {
  const programados = `${datos.recorridosHoy} ${datos.recorridosHoy === 1 ? "programado" : "programados"}`;
  return `${programados} · ${datos.recorridosEnCurso} en curso`;
}

function construirDatos(datos: Estadisticas): Dato[] {
  const ciudadanos = datos.usuariosPorRol.CIUDADANO ?? 0;
  const administradores = datos.usuariosPorRol.ADMINISTRADOR ?? 0;
  const conductores = datos.usuariosPorRol.CONDUCTOR ?? 0;
  const hayIncidencias = datos.incidenciasAbiertas > 0;

  return [
    {
      etiqueta: "Usuarios activos",
      valor: datos.usuariosActivos,
      detalle: `${ciudadanos} ${ciudadanos === 1 ? "ciudadano" : "ciudadanos"} · ${administradores} admin.`,
    },
    {
      etiqueta: "Conductores activos",
      valor: conductores,
      detalle:
        datos.recorridosEnCurso > 0
          ? `${datos.recorridosEnCurso} en recorrido ahora`
          : "Ninguno en recorrido ahora",
    },
    {
      etiqueta: "Rutas activas",
      valor: datos.rutasActivas,
      sufijo: `/ ${datos.rutasTotales}`,
      detalle: "activas de las registradas",
    },
    {
      etiqueta: "Incidencias abiertas",
      valor: datos.incidenciasAbiertas,
      tono: hayIncidencias ? "alerta" : "ok",
      detalle: hayIncidencias ? "Requieren atención" : "Todo al día",
    },
  ];
}

function GrecaInicio() {
  return (
    <svg className={styles.greca} width="100%" height="14" aria-hidden="true">
      <defs>
        <pattern
          id="greca-inicio"
          width="20"
          height="14"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M0 11H4V7H8V3H12V7H16V11H20"
            fill="none"
            stroke="#b38e5d"
            strokeWidth="2"
          />
        </pattern>
      </defs>
      <rect width="100%" height="14" fill="url(#greca-inicio)" />
    </svg>
  );
}

function GraficaReportes({ conteos }: { conteos: Record<string, number> }) {
  const estados = ESTADOS_REPORTE.map((estado) => ({
    ...estado,
    cantidad: conteos[estado.clave] ?? 0,
  }));
  const total = estados.reduce((suma, e) => suma + e.cantidad, 0);

  const segmentos = estados.map((estado, indice) => {
    const previos = estados
      .slice(0, indice)
      .reduce((suma, e) => suma + e.cantidad, 0);
    return {
      ...estado,
      largo: total > 0 ? (estado.cantidad / total) * CIRCUNFERENCIA : 0,
      inicio: total > 0 ? (previos / total) * CIRCUNFERENCIA : 0,
    };
  });

  const descripcion = estados
    .map((e) => `${e.nombre}: ${e.cantidad}`)
    .join(", ");

  return (
    <div className={styles.grafica}>
      <svg
        className={styles.dona}
        viewBox="0 0 110 110"
        role="img"
        aria-label={`${total} reportes en total. ${descripcion}`}
      >
        <g transform="rotate(-90 55 55)" fill="none" strokeWidth="14">
          <circle cx="55" cy="55" r={RADIO} stroke="#efeaec" />
          {segmentos
            .filter((s) => s.largo > 0)
            .map((s) => (
              <motion.circle
                key={s.clave}
                cx="55"
                cy="55"
                r={RADIO}
                stroke={s.color}
                strokeDashoffset={-s.inicio}
                initial={{ strokeDasharray: `0 ${CIRCUNFERENCIA}` }}
                animate={{ strokeDasharray: `${s.largo} ${CIRCUNFERENCIA}` }}
                transition={{ duration: 0.8, ease: "easeOut", delay: 0.25 }}
              />
            ))}
        </g>
        <text x="55" y="56" textAnchor="middle" className={styles.donaTotal}>
          {total}
        </text>
        <text x="55" y="71" textAnchor="middle" className={styles.donaTexto}>
          {total === 1 ? "reporte" : "reportes"}
        </text>
      </svg>

      <ul className={styles.leyenda}>
        {estados.map((e) => (
          <li key={e.clave} className={styles.filaLeyenda}>
            <span className={styles.nombreLeyenda}>
              <span
                className={styles.punto}
                style={{ backgroundColor: e.color }}
              />
              {e.nombre}
            </span>
            <strong>{e.cantidad}</strong>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Dashboard() {
  const [datos, setDatos] = useState<Estadisticas | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [recarga, setRecarga] = useState(0);

  useEffect(() => {
    let vigente = true;

    obtenerEstadisticas()
      .then((respuesta: Estadisticas) => {
        if (!vigente) return;
        setDatos(respuesta);
        setError("");
      })
      .catch((err: unknown) => {
        if (vigente) setError(mensajeDeError(err));
      })
      .finally(() => {
        if (vigente) setCargando(false);
      });

    return () => {
      vigente = false;
    };
  }, [recarga]);

  const actualizar = () => {
    setCargando(true);
    setError("");
    setRecarga((n) => n + 1);
  };

  const fila: Dato[] = datos ? construirDatos(datos) : [];

  return (
    <div className={styles.pagina}>
      <motion.header
        className={styles.hero}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: "easeOut" }}
      >
        <div className={styles.heroContenido}>
          <div>
            <h1>{saludo()}, administrador</h1>
            <p>{fechaDeHoy()} · Panel de administración</p>
          </div>

          <div className={styles.heroLado}>
            {datos && (
              <div className={styles.hoy}>
                <span className={styles.hoyEtiqueta}>Hoy</span>
                <strong>{textoHoy(datos)}</strong>
              </div>
            )}
            <button
              type="button"
              className={styles.botonActualizar}
              onClick={actualizar}
              disabled={cargando}
            >
              <motion.span
                className={styles.iconoActualizar}
                animate={{ rotate: cargando ? 360 : 0 }}
                transition={
                  cargando
                    ? { repeat: Infinity, duration: 0.9, ease: "linear" }
                    : { duration: 0 }
                }
              >
                <Icono nombre="actualizar" tamano={17} />
              </motion.span>
              {cargando ? "Actualizando..." : "Actualizar"}
            </button>
          </div>
        </div>
        <GrecaInicio />
      </motion.header>

      {cargando && !datos && (
        <p className={styles.estado}>Cargando estadísticas...</p>
      )}

      {error && (
        <div className={styles.errorCaja} role="alert">
          <span>{error}</span>
          <button
            type="button"
            className={styles.botonReintentar}
            onClick={actualizar}
          >
            Reintentar
          </button>
        </div>
      )}

      {datos && (
        <>
          <motion.section
            className={styles.datos}
            aria-label="Resumen del sistema"
            variants={FRANJA}
            initial="oculto"
            animate="visible"
          >
            {fila.map((dato) => (
              <motion.article
                key={dato.etiqueta}
                variants={CELDA}
                className={`${styles.dato} ${
                  dato.tono === "alerta"
                    ? styles.tonoAlerta
                    : dato.tono === "ok"
                      ? styles.tonoOk
                      : ""
                }`}
              >
                <span className={styles.datoValor}>
                  <Contador valor={dato.valor} />
                  {dato.sufijo && (
                    <span className={styles.datoSufijo}>{dato.sufijo}</span>
                  )}
                </span>
                <span className={styles.datoEtiqueta}>{dato.etiqueta}</span>
                <span className={styles.datoDetalle}>{dato.detalle}</span>
              </motion.article>
            ))}
          </motion.section>

          <motion.div
            className={styles.paneles}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: "easeOut", delay: 0.3 }}
          >
            <section className={styles.panel}>
              <h2 className={styles.panelTitulo}>Reportes por estado</h2>
              <GraficaReportes conteos={datos.reportesPorEstado} />
            </section>

            <section className={styles.panel}>
              <h2 className={styles.panelTitulo}>Accesos rápidos</h2>
              <nav className={styles.accesos} aria-label="Accesos rápidos">
                {ACCESOS.map((acceso) => (
                  <Link
                    key={acceso.ruta}
                    to={acceso.ruta}
                    className={styles.acceso}
                  >
                    <Icono nombre={acceso.icono} tamano={18} />
                    {acceso.etiqueta}
                  </Link>
                ))}
              </nav>
            </section>
          </motion.div>
        </>
      )}
    </div>
  );
}
