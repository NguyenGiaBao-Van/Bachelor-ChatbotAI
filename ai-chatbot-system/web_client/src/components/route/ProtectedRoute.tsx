import { Navigate } from "react-router-dom";
import type { Props } from "../../helpers/types";
import { useAuth } from "../../auth/AuthContext";

const ProtectedRoute = ({ children }: Props) => {
  const { isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/" replace />;
  }
  return <>{children}</>;
};

export default ProtectedRoute;
