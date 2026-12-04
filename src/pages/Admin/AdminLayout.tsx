import { Outlet, useLocation } from "react-router";
import { MotionConfig, motion } from "motion/react";
import BarraLateralAdmin from "../../components/Admin/BarraLateralAdmin";
import styles from "./AdminLayout.module.css";

export default function AdminLayout() {
  const { pathname } = useLocation();

  return (
    <MotionConfig reducedMotion="user">
      <div className={styles.layout}>
        <BarraLateralAdmin />

        <main className={styles.contenido}>
          {/* Solo opacidad: un transform aquí rompería los modales con position: fixed. */}
          <motion.div
            key={pathname}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
          >
            <Outlet />
          </motion.div>
        </main>
      </div>
    </MotionConfig>
  );
}
