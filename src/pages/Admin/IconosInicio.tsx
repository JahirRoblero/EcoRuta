const TRAZOS = {
  usuarios: [
    "M9 7a4 4 0 1 0 0 8a4 4 0 1 0 0-8z",
    "M2 21v-1a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v1",
    "M16 4a4 4 0 0 1 0 7",
    "M22 21v-1a5 5 0 0 0-4-4.9",
  ],
  volante: [
    "M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18z",
    "M12 10a2 2 0 1 0 0 4a2 2 0 1 0 0-4z",
    "M3.2 11h6.9",
    "M13.9 11h6.9",
    "M12 14v7",
  ],
  ruta: [
    "M6 16a3 3 0 1 0 0 6a3 3 0 1 0 0-6z",
    "M18 2a3 3 0 1 0 0 6a3 3 0 1 0 0-6z",
    "M9 19h8a3.5 3.5 0 0 0 0-7H7a3.5 3.5 0 0 1 0-7h8",
  ],
  alerta: ["M12 4L2.5 20h19L12 4z", "M12 10v4", "M12 17h.01"],
  altaUsuario: [
    "M9 7a4 4 0 1 0 0 8a4 4 0 1 0 0-8z",
    "M2 21v-1a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v1",
    "M16 11h6",
    "M19 8v6",
  ],
  calendario: [
    "M4 7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z",
    "M16 3v4",
    "M8 3v4",
    "M4 11h16",
  ],
  lista: [
    "M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2",
    "M9 4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2H9z",
    "M9 12h6",
    "M9 16h6",
  ],
  camion: [
    "M3 6h11v11H3z",
    "M14 10h4l3 3v4h-7",
    "M7 15a2 2 0 1 0 0 4a2 2 0 1 0 0-4z",
    "M17 15a2 2 0 1 0 0 4a2 2 0 1 0 0-4z",
  ],
  actualizar: [
    "M20 11a8 8 0 0 0-14.9-3.9",
    "M4 4v4h4",
    "M4 13a8 8 0 0 0 14.9 3.9",
    "M20 20v-4h-4",
  ],
  menu: ["M4 6h16", "M4 12h16", "M4 18h16"],
  cerrar: ["M6 6l12 12", "M18 6L6 18"],
  salir: [
    "M15 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h7a2 2 0 0 0 2-2v-2",
    "M9 12h12",
    "M18 9l3 3-3 3",
  ],
};

export type NombreIcono = keyof typeof TRAZOS;

export default function Icono({
  nombre,
  tamano = 20,
}: {
  nombre: NombreIcono;
  tamano?: number;
}) {
  return (
    <svg
      width={tamano}
      height={tamano}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {TRAZOS[nombre].map((trazo) => (
        <path key={trazo} d={trazo} />
      ))}
    </svg>
  );
}
