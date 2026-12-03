import { PageLoader } from "../ui/PageLoader";
import { useAuth } from "../../features/auth/AuthContext";
import { AppLayout } from "./AppLayout";
import { PublicLayout } from "./PublicLayout";

/**
 * Chooses the authenticated shell or the public shell for pages that both
 * audiences can read, such as browsing projects.
 */
export function SessionLayout() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return <PageLoader />;
  }

  return user ? <AppLayout /> : <PublicLayout />;
}
