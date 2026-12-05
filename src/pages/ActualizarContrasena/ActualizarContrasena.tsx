import styles from "./ActualizarContrasena.module.css";
import { Typewriter } from "react-simple-typewriter";
import logoEcorruta from "../../assets/img/LogoEcorrutaBlanco.png";
function ActualizarContrasena() {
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

      <form className={styles.formulario}>
        <div className={styles.formularioGrupo}>
          <label htmlFor="password">Contraseña:</label>
          <input
            id="password"
            type="password"
            autoComplete="current-password"
            placeholder="Ingresa tu nueva contraseña"
          />
        </div>
        <div className={styles.formularioGrupo}>
          <label htmlFor="confirmPassword">Confirma Contraseña:</label>
          <input
            id="confirmPassword"
            type="password"
            autoComplete="current-password"
            placeholder="Ingresa tu nueva contraseña"
          />
           <button className={styles.formularioButton} type="submit">Actualizar Contraseña</button>
        </div>

       
      </form>
    </div>
  );
}

export default ActualizarContrasena;
