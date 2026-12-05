import styles from "./ActualizarContrasena.module.css";
import { Typewriter } from "react-simple-typewriter";
import logoEcorruta from "../../assets/img/LogoEcorrutaBlanco.png";
import iconoVer from "../../assets/img/icono-ver.svg";
import iconoNover from "../../assets/img/icono-nover.svg";
import { useState } from "react";

function ActualizarContrasena() {
  const [mostrarContrasena, setMostrarContrasena] = useState(false);
  const [contrasena, setContrasena] = useState("");
  const [confirmarContrasena, setConfirmarContrasena] = useState("");
  const [error, setError] = useState("");

  function controlarEnvio(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (contrasena.length < 8) {
      setError("La contraseña debe tener al menos 8 caracteres");
      return;
    }

    if (contrasena !== confirmarContrasena) {
      setError("Las contraseñas no coinciden");
      return;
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
          <button className={styles.formularioButton} type="submit">
            Actualizar Contraseña
          </button>
        </div>
      </form>
    </div>
  );
}

export default ActualizarContrasena;
