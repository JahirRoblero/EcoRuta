import { useEffect, useState } from "react";
import { Link } from "react-router";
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

interface Tarjeta {
  etiqueta: string;
  valor: number;
  icono: NombreIcono;
  detalle?: string;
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
              <circle
                key={s.clave}
                cx="55"
                cy="55"
                r={RADIO}
                stroke={s.color}
                strokeDasharray={`${s.largo} ${CIRCUNFERENCIA}`}
                strokeDashoffset={-s.inicio}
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

  const tarjetas: Tarjeta[] = datos
    ? [
        {
          etiqueta: "Usuarios activos",
          valor: datos.usuariosActivos,
          icono: "usuarios",
        },
        {
          etiqueta: "Conductores activos",
          valor: datos.usuariosPorRol.CONDUCTOR ?? 0,
          icono: "volante",
        },
        {
          etiqueta: "Rutas activas",
          valor: datos.rutasActivas,
          icono: "ruta",
          detalle: `de ${datos.rutasTotales} registradas`,
        },
        {
          etiqueta: "Incidencias abiertas",
          valor: datos.incidenciasAbiertas,
          icono: "alerta",
        },
      ]
    : [];

  return (
    <div className={styles.pagina}>
      <header className={styles.encabezado}>
        <div>
          <h1>Inicio</h1>
          <p>{fechaDeHoy()}</p>
        </div>
        <button
          type="button"
          className={styles.botonActualizar}
          onClick={actualizar}
          disabled={cargando}
        >
          <Icono nombre="actualizar" tamano={17} />
          {cargando ? "Actualizando..." : "Actualizar"}
        </button>
      </header>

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
          <section className={styles.tarjetas}>
            {tarjetas.map((tarjeta) => (
              <article key={tarjeta.etiqueta} className={styles.tarjeta}>
                <span className={styles.icono}>
                  <Icono nombre={tarjeta.icono} tamano={22} />
                </span>
                <span className={styles.valor}>{tarjeta.valor}</span>
                <span className={styles.etiqueta}>{tarjeta.etiqueta}</span>
                {tarjeta.detalle && (
                  <span className={styles.detalle}>{tarjeta.detalle}</span>
                )}
              </article>
            ))}
          </section>

          <div className={styles.paneles}>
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
          </div>

          <p className={styles.franja}>
            <Icono nombre="camion" tamano={20} />
            <span>
              <strong>Hoy:</strong> {datos.recorridosHoy}{" "}
              {datos.recorridosHoy === 1
                ? "recorrido programado"
                : "recorridos programados"}
              . {datos.recorridosEnCurso}{" "}
              {datos.recorridosEnCurso === 1 ? "recorrido" : "recorridos"} en
              curso.
            </span>
          </p>
        </>
      )}
    </div>
  );
}
