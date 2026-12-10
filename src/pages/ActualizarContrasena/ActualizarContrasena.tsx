import styles from "./ActualizarContrasena.module.css";
import { Typewriter } from "react-simple-typewriter";
import logoEcorruta from "../../assets/img/LogoEcorrutaBlanco.png";
import iconoVer from "../../assets/img/icono-ver.svg";
import iconoNover from "../../assets/img/icono-nover.svg";
import { useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { actualizarContrasena } from "../../services/api";

function ActualizarContrasena() {
  const location = useLocation();
  const navigate = useNavigate();
  const token = location.state?.token;
  const [mostrarContrasena, setMostrarContrasena] = useState(false);
  const [contrasena, setContrasena] = useState("");
  const [confirmarContrasena, setConfirmarContrasena] = useState("");
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [tokenInvalido, setTokenInvalido] = useState(false);

  async function controlarEnvio(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (enviando || tokenInvalido) return;
    setError("");

    if (typeof token !== "string" || !token.trim()) {
      navigate("/recuperar-contrasena", { replace: true });
      return;
    }

    if (contrasena.length < 8) {
      setError("La contraseña debe tener al menos 8 caracteres");
      return;
    }

    if (contrasena !== confirmarContrasena) {
      setError("Las contraseñas no coinciden");
      return;
    }

    setEnviando(true);

    try {
      await actualizarContrasena(contrasena, token);

      navigate("/login", {
        replace: true,
        state: { mensaje: "Contraseña actualizada correctamente. Ya puedes iniciar sesión." },
      });
    } catch (err: unknown) {
      const fallo = err as Error & { status?: number };

      if (fallo.status === 401 || fallo.status === 403) {
        setTokenInvalido(true);
        setError("No se pudo autorizar la recuperación. Solicita un código nuevo.");
      } else {
        setError("No se pudo actualizar la contraseña. Inténtalo de nuevo.");
      }
    } finally {
      setEnviando(false);
    }
  }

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

      <form className={styles.formulario} onSubmit={controlarEnvio}>
        <div className={styles.formularioGrupo}>
          <label htmlFor="password">Contraseña:</label>
          <div className={styles.contenedorContrasena}>
            <input
              id="password"
              type={mostrarContrasena ? "text" : "password"}
              autoComplete="new-password"
              value={contrasena}
              placeholder="Ingresa tu nueva contraseña"
              onChange={(e) => setContrasena(e.target.value)}
              required
              disabled={enviando || tokenInvalido}
            />
            <button
              className={styles.botonVerContrasena}
              type="button"
              onClick={() => setMostrarContrasena(!mostrarContrasena)}
            >
              <img
                src={mostrarContrasena ? iconoVer : iconoNover}
                alt="icono ver"
              />
            </button>
          </div>
        </div>
        <div className={styles.formularioGrupo}>
          <label htmlFor="confirmPassword">Confirma Contraseña:</label>
          <div className={styles.contenedorContrasena}>
            <input
              id="confirmPassword"
              type={mostrarContrasena ? "text" : "password"}
              autoComplete="new-password"
              value={confirmarContrasena}
              placeholder="Confirma tu nueva contraseña"
              onChange={(e) => setConfirmarContrasena(e.target.value)}
              disabled={enviando || tokenInvalido}
              required
            />
            <button
              className={styles.botonVerContrasena}
              onClick={() => setMostrarContrasena(!mostrarContrasena)}
              type="button"
            >
              <img
                src={mostrarContrasena ? iconoVer : iconoNover}
                alt="icono ver"
              />
            </button>
          </div>
          {error && <p role="alert">{error}</p>}
          {tokenInvalido ? (
            <button
              className={styles.formularioButton}
              type="button"
              onClick={() => navigate("/recuperar-contrasena", { replace: true })}
            >
              Solicitar otro código
            </button>
          ) : (
            <button
              className={styles.formularioButton}
              type="submit"
              disabled={enviando}
            >
              {enviando ? "Actualizando..." : "Actualizar Contraseña"}
            </button>
          )}
        </div>
      </form>
    </div>
  );
}

export default ActualizarContrasena;
