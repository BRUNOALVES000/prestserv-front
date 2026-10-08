import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";


export const PrivateRoute = () => {
  const { autenticado, carregando } = useAuth();

  if (carregando) {
    return (
      <div className="flex h-screen items-center justify-center bg-gray-50">
        <p className="text-lg font-medium text-gray-600 animate-pulse">
          Verificando credenciais...
        </p>
      </div>
    );
  }

  if (!autenticado) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
};