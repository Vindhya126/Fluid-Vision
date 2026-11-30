import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "./hooks/useAuth";

function ProtectedRoute() {
  const { isAuthenticated, isLoading, token } = useAuth();

  // While loading auth state, render a minimal loading shell so the layout
  // doesn't collapse and the user sees something instead of a blank page.
  if (isLoading) {
    return (
      <div className="dashboard-page" style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "100vh" }}>
        <div style={{ color: "#7fe8ef", fontSize: "16px" }}>Loading...</div>
      </div>
    );
  }

  // If there's a stored token but the user profile hasn't been resolved yet,
  // keep loading instead of redirecting to login. This prevents redirect loops
  // when the profile fetch is still in flight.
  if (token && !isAuthenticated) {
    return (
      <div className="dashboard-page" style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "100vh" }}>
        <div style={{ color: "#7fe8ef", fontSize: "16px" }}>Loading...</div>
      </div>
    );
  }

  return isAuthenticated ? <Outlet /> : <Navigate to="/login" replace />;
}

export default ProtectedRoute;
