import { useEffect, useState } from "react";
import { NavLink, useNavigate } from "react-router";
import { motion } from "motion/react";
import { useAuth } from "../../context/AuthContext";
import Icono from "../../pages/Admin/IconosInicio";
import logoOaxaca from "../../assets/img/logoOaxacaOficial.png";
import styles from "./BarraLateralAdmin.module.css";

const OPCIONES = [
  { ruta: "/admin", etiqueta: "Inicio", exacto: true },
  { ruta: "/admin/usuarios", etiqueta: "Usuarios" },
  { ruta: "/admin/operadores", etiqueta: "Operadores" },
  { ruta: "/admin/rutas", etiqueta: "Rutas" },
  { ruta: "/admin/reportes", etiqueta: "Reportes" },
  { ruta: "/admin/asignaciones", etiqueta: "Asignaciones" },
];

export default function BarraLateralAdmin() {
  const { cerrarSesion } = useAuth();
  const navegar = useNavigate();
  // En celular el menú empieza oculto y se abre con el botón de hamburguesa.
  const [menuAbierto, setMenuAbierto] = useState(false);
  const cerrarMenu = () => setMenuAbierto(false);

  useEffect(() => {
    if (!menuAbierto) return;

    const alPresionarTecla = (evento: KeyboardEvent) => {
      if (evento.key === "Escape") setMenuAbierto(false);
    };

    window.addEventListener("keydown", alPresionarTecla);
    return () => window.removeEventListener("keydown", alPresionarTecla);
  }, [menuAbierto]);

  const salir = () => {
    cerrarSesion();
    navegar("/login", { replace: true });
  };

  return (
    <aside className={styles.barra}>
      <div className={styles.encabezado}>
        <img src={logoOaxaca} alt="Logo Oaxaca" className={styles.logo} />
        <div>
          <h2>Ecorruta</h2>
          <p>Panel de administrador</p>
        </div>
        <button
          type="button"
          className={styles.hamburguesa}
          onClick={() => setMenuAbierto((abierto) => !abierto)}
          aria-expanded={menuAbierto}
          aria-controls="menu-admin"
          aria-label={menuAbierto ? "Cerrar menú" : "Abrir menú"}
        >
          <Icono nombre={menuAbierto ? "cerrar" : "menu"} tamano={26} />
        </button>
      </div>

      {menuAbierto && (
        <div className={styles.fondo} onClick={cerrarMenu} aria-hidden="true" />
      )}

      <div
        id="menu-admin"
        className={`${styles.panel} ${menuAbierto ? styles.panelAbierto : ""}`}
      >
        <nav className={styles.menu}>
          {OPCIONES.map((opcion) => (
            <NavLink
              key={opcion.ruta}
              to={opcion.ruta}
              end={opcion.exacto}
              onClick={cerrarMenu}
              className={styles.opcion}
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <motion.span
                      layoutId="indicador-menu-admin"
                      className={styles.indicador}
                      transition={{ type: "spring", stiffness: 420, damping: 38 }}
                    />
                  )}
                  <span className={styles.textoOpcion}>{opcion.etiqueta}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className={styles.pie}>
          <button type="button" className={styles.salir} onClick={salir}>
            <Icono nombre="salir" tamano={18} />
            Cerrar sesión
          </button>
        </div>
      </div>
    </aside>
  );
}