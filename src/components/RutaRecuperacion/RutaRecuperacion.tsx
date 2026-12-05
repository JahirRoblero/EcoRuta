import { Navigate, Outlet, useLocation } from "react-router";

function RutaRecuperacion() {
  const location = useLocation();

  if (!location.state?.codigoVerificado || !location.state?.correo) {
    return <Navigate to="/recuperar-contrasena" replace />;
  }

  return <Outlet />;
}

export default RutaRecuperacion;