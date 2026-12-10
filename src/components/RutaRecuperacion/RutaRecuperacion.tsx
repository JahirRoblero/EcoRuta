import { Navigate, Outlet, useLocation } from "react-router";

function RutaRecuperacion() {
  const location = useLocation();

  const token = location.state?.token;

  if (typeof token !== "string" || !token.trim()) {
    return <Navigate to="/recuperar-contrasena" replace />;
  }

  return <Outlet />;
}

export default RutaRecuperacion;