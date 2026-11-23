// Made by Hexo
import { Navigate, Outlet } from "react-router-dom";
import { PageLoader } from "../../components/ui/PageLoader";
import { useAuth } from "./AuthContext";

/** Keeps signed-in users away from login and registration screens. */
export function PublicOnlyRoute() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return <PageLoader />;
  }

  if (user) {
    return <Navigate to="/painel" replace />;
  }

  return <Outlet />;
}
