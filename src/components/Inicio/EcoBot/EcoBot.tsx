import { useEffect, useRef, useState } from "react";
import { enviarMensajeEcoBot } from "../../../services/api";
import styles from "./EcoBot.module.css";

type Mensaje = {
  rol: "usuario" | "asistente";
  texto: string;
};

const BIENVENIDA: Mensaje = {
  rol: "asistente",
  texto:
    "¡Hola! Soy EcoBot, tu asistente de EcoRuta Oaxaca. Puedo ayudarte con rutas de recolección, puntos de acopio y separación de residuos. ¿Qué necesitas saber?",
};

const SUGERENCIAS = [
  "¿Cuál es mi horario de recolección?",
  "¿Dónde hay puntos de acopio?",
  "¿Cómo puedo crear un reporte?",
];

export default function EcoBot() {
  const [abierto, setAbierto] = useState(false);
  const [mensajes, setMensajes] = useState<Mensaje[]>([BIENVENIDA]);
  const [entrada, setEntrada] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState("");
  const mensajesRef = useRef<HTMLDivElement | null>(null);
  const entradaRef = useRef<HTMLTextAreaElement | null>(null);
  const controladorRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (abierto) entradaRef.current?.focus();
  }, [abierto]);

  useEffect(() => {
    if (abierto && mensajesRef.current) {
      mensajesRef.current.scrollTop = mensajesRef.current.scrollHeight;
    }
  }, [abierto, mensajes, enviando, error]);

  useEffect(() => {
    return () => controladorRef.current?.abort();
  }, []);

  const enviar = async (pregunta: string) => {
    const texto = pregunta.trim();
    if (!texto || enviando || texto.length > 600) return;

    const historial = mensajes.slice(1).slice(-8);
    setMensajes((anteriores) => [...anteriores, { rol: "usuario", texto }]);
    setEntrada("");
    setError("");
    setEnviando(true);

    const controlador = new AbortController();
    controladorRef.current = controlador;

    try {
      const datos = await enviarMensajeEcoBot(texto, historial, {
        signal: controlador.signal,
      });
      if (typeof datos?.respuesta !== "string" || !datos.respuesta.trim()) {
        throw new Error("EcoBot devolvió una respuesta vacía.");
      }
      setMensajes((anteriores) => [
        ...anteriores,
        { rol: "asistente", texto: datos.respuesta },
      ]);
    } catch (fallo) {
      if (fallo instanceof Error && fallo.name === "AbortError") return;
      const estado =
        typeof fallo === "object" && fallo !== null && "status" in fallo
          ? fallo.status
          : null;
      setError(
        estado === 429
          ? "EcoBot recibió demasiadas solicitudes. Espera unos segundos y vuelve a intentarlo."
          : estado === 503
            ? "EcoBot no está disponible por el momento. Inténtalo más tarde."
            : "No pudimos enviar tu mensaje. Revisa tu conexión e inténtalo de nuevo.",
      );
    } finally {
      controladorRef.current = null;
      setEnviando(false);
    }
  };

  return (
    <div className={styles.flotante}>
      {abierto && (
        <section
          id="panel-ecobot"
          className={styles.ventana}
          aria-label="Asistente virtual EcoBot"
          onKeyDown={(evento) => {
            if (evento.key === "Escape") setAbierto(false);
          }}
        >
          <header className={styles.cabecera}>
            <div className={styles.identidad}>
              <div className={styles.avatar} aria-hidden="true">E</div>
              <div>
                <h2>EcoBot</h2>
                <p>Asistente de EcoRuta Oaxaca</p>
              </div>
            </div>
            <button
              type="button"
              className={styles.cerrar}
              aria-label="Cerrar EcoBot"
              onClick={() => setAbierto(false)}
            >
              ×
            </button>
          </header>

          <div ref={mensajesRef} className={styles.mensajes} aria-live="polite" aria-relevant="additions">
            {mensajes.map((mensaje, indice) => (
              <div
                key={indice}
                className={
                  mensaje.rol === "usuario"
                    ? styles.burbujaUsuario
                    : styles.burbujaAsistente
                }
              >
                {mensaje.texto}
              </div>
            ))}
            {mensajes.length === 1 && (
              <div className={styles.sugerencias}>
                {SUGERENCIAS.map((pregunta) => (
                  <button
                    type="button"
                    key={pregunta}
                    onClick={() => void enviar(pregunta)}
                    disabled={enviando}
                  >
                    {pregunta}
                  </button>
                ))}
              </div>
            )}
            {enviando && (
              <p className={styles.escribiendo} role="status">
                EcoBot está escribiendo…
              </p>
            )}
            {error && (
              <p className={styles.error} role="alert">{error}</p>
            )}
          </div>

          <form
            className={styles.formulario}
            onSubmit={(evento) => {
              evento.preventDefault();
              void enviar(entrada);
            }}
          >
            <label htmlFor="ecobot-mensaje" className={styles.oculto}>
              Escribe tu mensaje a EcoBot
            </label>
            <textarea
              id="ecobot-mensaje"
              ref={entradaRef}
              value={entrada}
              maxLength={600}
              rows={2}
              disabled={enviando}
              placeholder="Pregúntale a EcoBot..."
              onChange={(evento) => setEntrada(evento.target.value)}
              onKeyDown={(evento) => {
                if (evento.key === "Enter" && !evento.shiftKey) {
                  evento.preventDefault();
                  void enviar(entrada);
                }
              }}
            />
            <button
              type="submit"
              className={styles.enviar}
              disabled={enviando || !entrada.trim()}
              aria-label="Enviar mensaje"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" strokeWidth="2" strokeLinecap="round"
                strokeLinejoin="round" aria-hidden="true">
                <path d="m22 2-7 20-4-9-9-4Z" />
                <path d="M22 2 11 13" />
              </svg>
            </button>
          </form>
          <p className={styles.aviso}>
            No compartas contraseñas ni información personal. Las preguntas se
            procesan con Gemini.
          </p>
        </section>
      )}

      <button
        type="button"
        className={styles.lanzador}
        aria-label={abierto ? "Cerrar chat de EcoBot" : "Abrir chat de EcoBot"}
        aria-expanded={abierto}
        aria-controls="panel-ecobot"
        onClick={() => setAbierto((anterior) => !anterior)}
      >
        {abierto ? (
          <span className={styles.iconoCerrar} aria-hidden="true">×</span>
        ) : (
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"
            strokeLinejoin="round" aria-hidden="true">
            <path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8A8.5 8.5 0 0 1 12.5 20a8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8A8.5 8.5 0 0 1 12.5 3 8.5 8.5 0 0 1 21 11.5Z"/>
            <path d="M8.5 11.5h8" />
            <path d="M8.5 14.5h5.5" />
          </svg>
        )}
        {!abierto && <span className={styles.etiqueta}>Pregúntale a EcoBot</span>}
      </button>
    </div>
  );
}
