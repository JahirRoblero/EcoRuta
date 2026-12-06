import { useEffect, useState } from "react";
import type { FormEvent } from "react";

import Barra from "../../components/Inicio/Barra/Barra";
import BarraLateral from "../../components/Inicio/BarraLateral/BarraLateral";
import Footer from "../../components/Inicio/Footer/Footer";

import { obtenerDatosPrivados, actualizarDatosPrivados, obtenerColoniasPerfil } from "../../services/api";
import styles from "./MiPerfil.module.css";

interface DatosPerfil {
  nombre: string;
  apellidoPaterno: string;
  apellidoMaterno: string | null;
  usuario: string;
  colonia: string | null;
  codigoPostal: string | null;
  fechaRegistro: string | null;
}

interface ColoniaPerfil {
  nombre: string;
  codigoPostal: string;
}

function MiPerfil() {
  const [estaAbierto, setEstaAbierto] = useState(false);

  const [perfil, setPerfil] = useState<DatosPerfil | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [edicion, setEdicion] = useState<DatosPerfil | null>(null);
  const [colonias, setColonias] = useState<ColoniaPerfil[]>([]);
  const [cargandoColonias, setCargandoColonias] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [errorEdicion, setErrorEdicion] = useState("");
  const [mensaje, setMensaje] = useState("");

  const iniciarEdicion = async () => {
    if (!perfil) return;
    setEdicion({ ...perfil });
    setMensaje("");
    setErrorEdicion("");
    setCargandoColonias(true);
    try {
      const datos: ColoniaPerfil[] = await obtenerColoniasPerfil();
      setColonias(datos);
    } catch {
      setErrorEdicion("No se pudieron consultar las colonias. Puedes conservar tu domicilio actual.");
    } finally {
      setCargandoColonias(false);
    }
  };

  const guardarPerfil = async (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault();
    if (!edicion || guardando) return;
    setErrorEdicion("");
    if (!edicion.nombre.trim() || !edicion.apellidoPaterno.trim()) {
      setErrorEdicion("El nombre y el apellido paterno son obligatorios.");
      return;
    }
    if (Boolean(edicion.codigoPostal) !== Boolean(edicion.colonia)) {
      setErrorEdicion("Selecciona un código postal y una colonia.");
      return;
    }
    setGuardando(true);
    try {
      const actualizado: DatosPerfil = await actualizarDatosPrivados({
        nombre: edicion.nombre.trim(),
        apellidoPaterno: edicion.apellidoPaterno.trim(),
        apellidoMaterno: edicion.apellidoMaterno?.trim() || null,
        codigoPostal: edicion.codigoPostal || null,
        coloniaNombre: edicion.colonia || null,
      });
      setPerfil(actualizado);
      setEdicion(null);
      setMensaje("Tus datos se actualizaron correctamente.");
    } catch (err) {
      const estado = (err as Error & { status?: number }).status;
      setErrorEdicion(estado === 422 ? "Selecciona una colonia disponible en EcoRuta." :
        estado === 400 ? "Revisa los datos capturados." : "No se pudo actualizar tu perfil. Inténtalo de nuevo.");
    } finally {
      setGuardando(false);
    }
  };

  const opcionesColonias = perfil?.colonia && perfil.codigoPostal &&
    !colonias.some(c => c.nombre === perfil.colonia && c.codigoPostal === perfil.codigoPostal)
    ? [...colonias, { nombre: perfil.colonia, codigoPostal: perfil.codigoPostal }]
    : colonias;
  const codigosPostales = [...new Set(opcionesColonias.map(c => c.codigoPostal))].sort();


  useEffect(() => {
    let activo = true;

    obtenerDatosPrivados()
      .then((datos: DatosPerfil) => {
        if (activo) {
          setPerfil(datos);
        }
      })
      .catch((err: Error) => {
        if (activo) {
          setError(
            err.message || "No se pudieron cargar los datos del perfil.",
          );
        }
      })
      .finally(() => {
        if (activo) {
          setCargando(false);
        }
      });

    return () => {
      activo = false;
    };
  }, []);

  const formatearFecha = (fecha: string | null) => {
    if (!fecha) return "No disponible";

    const fechaConvertida = new Date(fecha);

    if (Number.isNaN(fechaConvertida.getTime())) {
      return "No disponible";
    }

    return fechaConvertida.toLocaleDateString("es-MX", {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "America/Mexico_City",
    });
  };

  const nombreCompleto = perfil
    ? [perfil.nombre, perfil.apellidoPaterno, perfil.apellidoMaterno]
        .filter(Boolean)
        .join(" ")
    : "";


  return (
    <div className={styles.pagina}>
      <Barra estaAbierto={estaAbierto} alCerrar={() => setEstaAbierto(true)} />

      {estaAbierto && (
        <div
          className={styles.fondoOscuro}
          onClick={() => setEstaAbierto(false)}
        />
      )}

      <main className={styles.contenedor}>
        <h1 className={styles.titulo}>Mi perfil</h1>

        <p className={styles.subtitulo}>
          Tus datos privados registrados en Ecorruta
        </p>

        {cargando && (
          <div className={styles.estado} role="status">
            Cargando información de tu perfil...
          </div>
        )}

        {error && (
          <div className={styles.error} role="alert">
            {error}
          </div>
        )}

        {mensaje && <div className={styles.exito} role="status">{mensaje}</div>}

        {!cargando && !error && perfil && edicion && (
          <form className={styles.tarjeta} onSubmit={guardarPerfil}>
            <h2 className={styles.nombre}>Editar perfil</h2>
            <h3 className={styles.tituloSeccion}>Información personal</h3>
            <fieldset className={styles.camposEdicion} disabled={guardando}>
              <div className={styles.cuadricula}>
                {([
                  ["nombre", "Nombre"],
                  ["apellidoPaterno", "Apellido paterno"],
                  ["apellidoMaterno", "Apellido materno"],
                ] as const).map(([campo, etiqueta]) => (
                  <label className={styles.campo} key={campo}>
                    <span className={styles.etiqueta}>{etiqueta}</span>
                    <input className={styles.entrada} value={edicion[campo] ?? ""}
                      maxLength={60} required={campo !== "apellidoMaterno"}
                      onChange={e => setEdicion(actual => actual ? { ...actual, [campo]: e.target.value } : actual)} />
                  </label>
                ))}
                <label className={styles.campo}>
                  <span className={styles.etiqueta}>Correo electrónico (solo lectura)</span>
                  <input className={styles.entrada} type="email" value={edicion.usuario} readOnly />
                </label>
              </div>
              <h3 className={styles.tituloSeccion}>Información de domicilio</h3>
              <div className={styles.cuadricula}>
                <label className={styles.campo}>
                  <span className={styles.etiqueta}>Código postal</span>
                  <select className={styles.entrada} value={edicion.codigoPostal ?? ""}
                    disabled={cargandoColonias}
                    onChange={e => setEdicion(actual => actual ? { ...actual, codigoPostal: e.target.value || null, colonia: null } : actual)}>
                    <option value="">Selecciona un código postal</option>
                    {codigosPostales.map(cp => <option key={cp} value={cp}>{cp}</option>)}
                  </select>
                </label>
                <label className={styles.campo}>
                  <span className={styles.etiqueta}>Colonia</span>
                  <select className={styles.entrada} value={edicion.colonia ?? ""}
                    disabled={cargandoColonias || !edicion.codigoPostal}
                    required={Boolean(edicion.codigoPostal)}
                    onChange={e => setEdicion(actual => actual ? { ...actual, colonia: e.target.value || null } : actual)}>
                    <option value="">Selecciona una colonia</option>
                    {opcionesColonias.filter(c => c.codigoPostal === edicion.codigoPostal).map(c =>
                      <option key={c.nombre} value={c.nombre}>{c.nombre}</option>)}
                  </select>
                </label>
              </div>
              {cargandoColonias && <p role="status">Cargando colonias...</p>}
            </fieldset>
            {errorEdicion && <div className={styles.error} role="alert">{errorEdicion}</div>}
            <div className={styles.acciones}>
              <button className={styles.botonSecundario} type="button" disabled={guardando || cargandoColonias} onClick={() => setEdicion(null)}>Cancelar</button>
              <button className={styles.botonPrimario} type="submit" disabled={guardando || cargandoColonias}>{guardando ? "Guardando..." : "Guardar cambios"}</button>
            </div>
          </form>
        )}

        {!cargando && !error && perfil && !edicion && (
          <section className={styles.tarjeta}>
            <div className={styles.cabeceraTarjeta}>
              <div className={styles.informacionPrincipal}>
                <h2 className={styles.nombre}>{nombreCompleto}</h2>
                <p className={styles.correo}>{perfil.usuario}</p>
              </div>
              <button className={styles.botonPrimario} type="button" onClick={iniciarEdicion}>Editar perfil</button>
            </div>

            <div className={styles.separador}></div>

            <h3 className={styles.tituloSeccion}>Información personal</h3>

            <div className={styles.cuadricula}>
              <div className={styles.campo}>
                <span className={styles.etiqueta}>Nombre</span>
                <span className={styles.valor}>{perfil.nombre}</span>
              </div>

              <div className={styles.campo}>
                <span className={styles.etiqueta}>Apellido paterno</span>
                <span className={styles.valor}>{perfil.apellidoPaterno}</span>
              </div>

              <div className={styles.campo}>
                <span className={styles.etiqueta}>Apellido materno</span>
                <span className={styles.valor}>
                  {perfil.apellidoMaterno || "No registrado"}
                </span>
              </div>

              <div className={styles.campo}>
                <span className={styles.etiqueta}>Correo electrónico</span>
                <span className={styles.valor}>{perfil.usuario}</span>
              </div>
            </div>

            <h3 className={styles.tituloSeccion}>Información de domicilio</h3>

            <div className={styles.cuadricula}>
              <div className={styles.campo}>
                <span className={styles.etiqueta}>Colonia</span>
                <span className={styles.valor}>
                  {perfil.colonia || "No registrada"}
                </span>
              </div>

              <div className={styles.campo}>
                <span className={styles.etiqueta}>Código postal</span>
                <span className={styles.valor}>
                  {perfil.codigoPostal || "No registrado"}
                </span>
              </div>
            </div>

            <h3 className={styles.tituloSeccion}>Información de la cuenta</h3>

            <div className={styles.cuadricula}>
              <div className={styles.campo}>
                <span className={styles.etiqueta}>Fecha de registro</span>
                <span className={styles.valor}>
                  {formatearFecha(perfil.fechaRegistro)}
                </span>
              </div>
            </div>
          </section>
        )}
      </main>

      <Footer />

      <BarraLateral
        estaAbierto={estaAbierto}
        alCerrar={() => setEstaAbierto(false)}
      />
    </div>
  );
}

export default MiPerfil;
