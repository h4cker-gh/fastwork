// Made by Hexo
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { PageLoader } from "../../components/ui/PageLoader";
import { useAuth } from "./AuthContext";

/** Allows access only to authenticated users and remembers the intended page. */
export function ProtectedRoute() {
  const { user, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return <PageLoader />;
  }

  if (!user) {
    return <Navigate to="/entrar" replace state={{ from: location.pathname }} />;
  }

  return <Outlet />;
}
