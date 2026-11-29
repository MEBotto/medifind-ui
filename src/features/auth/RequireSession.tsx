import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAppSelector } from "@/app/hooks";
import { PageLoader } from "@/components/common/PageLoader";

export function RequireSession({ staff = false }: { staff?: boolean }) {
  const { session, initialized } = useAppSelector(state => state.auth);
  const location = useLocation();
  if (!initialized) return <PageLoader />;
  if (!session) return <Navigate to="/login" replace state={{ from: location.pathname + location.search + location.hash }} />;
  if (staff && !["ADMIN", "PHARMACIST"].includes(session.user.role ?? "")) return <Navigate to="/dashboard" replace />;
  return <Outlet />;
}
