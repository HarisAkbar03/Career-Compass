import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import type { ReactNode } from "react";

const ProtectedRoute = ({ children }: { children: ReactNode }) => {
  const { user, loading } = useAuth();

  console.log("ProtectedRoute - loading:", loading, "user:", user?.email);

  if (loading) return <p>Loading...</p>;

  if (!user) {
    console.log("No user, redirecting to /signin");
    return <Navigate to="/signin" replace />;
  }

  return children;
};

export default ProtectedRoute;