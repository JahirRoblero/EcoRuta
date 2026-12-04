import { AnimatePresence, motion } from "motion/react";
import styles from "./ModalConfirmacion.module.css";

interface ModalConfirmacionProps {
  abierto: boolean;
  titulo: string;
  mensaje: string;
  textoConfirmar?: string;
  textoCancelar?: string;
  onConfirmar: () => void;
  onCancelar: () => void;
}

export default function ModalConfirmacion({
  abierto,
  titulo,
  mensaje,
  textoConfirmar = "Confirmar",
  textoCancelar = "Cancelar",
  onConfirmar,
  onCancelar,
}: ModalConfirmacionProps) {
  return (
    <AnimatePresence>
      {abierto && (
        <motion.div
          className={styles.fondo}
          onClick={onCancelar}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
        >
          <motion.div
            className={styles.modal}
            role="dialog"
            aria-modal="true"
            onClick={(evento) => evento.stopPropagation()}
            initial={{ opacity: 0, scale: 0.95, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 8 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
          >
            <h2 className={styles.titulo}>{titulo}</h2>
            <p className={styles.mensaje}>{mensaje}</p>

            <div className={styles.acciones}>
              <button className={styles.botonCancelar} onClick={onCancelar}>
                {textoCancelar}
              </button>
              <button className={styles.botonConfirmar} onClick={onConfirmar}>
                {textoConfirmar}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
