import styles from "./RecuperarContrasena.module.css";
import { Typewriter } from "react-simple-typewriter";
import logoEcorruta from "../../assets/img/LogoEcorrutaBlanco.png";
import { useEffect, useState } from "react";
import { enviarCodigoRecuperacion } from "../../services/api";
import { verificarCodigoRecuperacion } from "../../services/api";
import { useNavigate } from "react-router";
import { useLocation } from "react-router";
import { actualizarContrasena } from "../../services/api";

function RecuperarContrasena() {
  const navigate = useNavigate();
  const location = useLocation();

  const [codigoEnviado, setCodigoEnviado] = useState(false);
  const [codigoVerificacion, setCodigoVerificacion] = useState("");
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [segundosEspera, setSegundosEspera] = useState(0);
  const [correo, setCorreo] = useState("");

  const token = location.state?.token;
  useEffect(() => {
  if (!token) {
    navigate("/recuperar-contrasena", {
      replace: true,
    });
  }
}, [token, navigate]);
  useEffect(() => {
    if (segundosEspera <= 0) return;

    const temporizador = setTimeout(() => {
      setSegundosEspera((anterior) => anterior - 1);
    }, 1000);

    return () => clearTimeout(temporizador);
  }, [segundosEspera]);

  const solicitarCodigo = async () => {
    setError("");
    setMensaje("");

    const correoLimpio = correo.trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correoLimpio)) {
      setError("Ingresa un correo electrónico válido.");
      return;
    }

    if (enviando || segundosEspera > 0) return;

    setEnviando(true);

    try {
      await enviarCodigoRecuperacion(correoLimpio);

      setCodigoEnviado(true);
      setCodigoVerificacion("");
      setSegundosEspera(60);

      setMensaje(
        "Si existe una cuenta asociada a ese correo recibirás un código.",
      );
    } catch (err: unknown) {
      const fallo = err as Error & { status?: number };

      setError(
        fallo.status === 429
          ? "Espera antes de solicitar otro código (máximo 5 envíos por hora)."
          : "No se pudo completar la solicitud. Inténtalo de nuevo.",
      );
    } finally {
      setEnviando(false);
    }
  };

  const manejarEnvio = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    if (enviando) return;

    if (!codigoEnviado) {
      await solicitarCodigo();
      return;
    }

    if (codigoVerificacion.length !== 5) {
      setError("Ingresa un código de verificación válido de 5 dígitos.");
      return;
    }

    setEnviando(true);

    try {
      const respuesta = await verificarCodigoRecuperacion(
        correo.trim().toLowerCase(),
        codigoVerificacion,
      );

      if (!respuesta.token) {
        setError("No se recibió el token de recuperación.");
        return;
      }

      navigate("/actualizar-contrasena", {
        state: {
          token: respuesta.token,
        },
        replace: true,
      });
    } catch (err: unknown) {
      const fallo = err as Error & { status?: number };

      setError(
        fallo.status === 400
          ? "El código de verificación es inválido o ha expirado."
          : "No se pudo verificar el código. Inténtalo de nuevo.",
      );
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div>
      <nav className={styles.barraContenedor}>
        <div className={styles["contenedor-izquierdo"]}>
          <img className={styles.logoOaxaca} src={logoEcorruta}></img>

          <div className="titulo">
            <h1>Ecorruta</h1>

            <p>
              <Typewriter
                words={["POR UNA COLONIA MÁS LIMPIA", "EQUIPO 1 PRESENTE"]}
                loop={0}
                cursor
                cursorStyle="|"
                typeSpeed={100}
                deleteSpeed={50}
                delaySpeed={2000}
              />
            </p>
          </div>
        </div>
      </nav>

      <main className={styles.contenedorPrincipal}>
        <form className={styles.formulario} onSubmit={manejarEnvio}>
          <div className={styles.formularioGrupo}>
            <label htmlFor="correo">
              Ingresa tu correo electrónico para recuperar tu contraseña:
            </label>
            <input
              id="correo"
              type="email"
              autoComplete="email"
              placeholder="nombre@dominio.com"
              maxLength={254}
              value={correo}
              onChange={(e) => setCorreo(e.target.value)}
              disabled={enviando || codigoEnviado}
              required
            />
            {codigoEnviado && (
              <div className={styles.formularioGrupo}>
                <label htmlFor="codigoVerificacion">
                  Ingresa el código de verificación:
                </label>
                <input
                  id="codigoVerificacion"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  placeholder="00000"
                  maxLength={5}
                  value={codigoVerificacion}
                  onChange={(e) =>
                    setCodigoVerificacion(
                      e.target.value.replace(/\D/g, "").slice(0, 5),
                    )
                  }
                  required
                />
              </div>
            )}
            {error && (
              <p role="alert" className={styles.error}>
                {error}
              </p>
            )}

            {mensaje && (
              <p role="status" className={styles.mensaje}>
                {mensaje}
              </p>
            )}

            {codigoEnviado && <label>Ingresa el codigo</label>}

            <button type="submit" className={styles.boton} disabled={enviando}>
              {enviando
                ? "Enviando..."
                : codigoEnviado
                  ? "Verificar código"
                  : "Solicitar código"}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}

export default RecuperarContrasena;
