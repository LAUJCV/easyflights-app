import React from "react";
import { Navigate } from "react-router-dom";
import Swal from "sweetalert2";

/**
 * Componente que restringe el acceso a rutas protegidas.
 * Solo los usuarios logueados con ROLE_ADMIN pueden acceder.
 */
export const ProtectedRoute = ({ children, requiredRole }) => {
  const storedUser = localStorage.getItem("user");
  const token = localStorage.getItem("token");

  let user = null;
  try {
    if (storedUser && storedUser !== "undefined" && storedUser !== "null") {
      user = JSON.parse(storedUser);
    }
  } catch (e) {
    console.error("Error parsing user:", e);
  }

  // Si no hay token o usuario → redirige al login
  if (!user || !token) {
    Swal.fire({
      icon: "warning",
      title: "Acceso restringido",
      text: "Debes iniciar sesión para acceder a esta sección.",
      confirmButtonColor: "#2AA1BD"
    });
    return <Navigate to="/login" replace />;
  }

  // Si requiere rol admin y el usuario no lo tiene ,redirige
  if (requiredRole && !user.roles?.some(r => r.authority === requiredRole)) {
    Swal.fire({
      icon: "error",
      title: "Acceso denegado",
      text: "No tienes permisos para ver esta página.",
      confirmButtonColor: "#2AA1BD"
    });
    return <Navigate to="/" replace />;
  }

  // Si pasa las validaciones, renderiza el contenido
  return children;
};
