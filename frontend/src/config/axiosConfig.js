import axios from "axios";
import Swal from "sweetalert2";

axios.interceptors.response.use(
  (response) => response,
  (error) => {
    const message = error?.response?.data;

    if (typeof message === "string" && message.includes("JWT expired")) {
      Swal.fire({
        icon: "warning",
        title: "Sesión expirada",
        text: "Tu sesión ha expirado. Por favor, inicia sesión nuevamente.",
        confirmButtonText: "Iniciar sesión",
        confirmButtonColor: "#2AA1BD",
        background: "#f5fcfc",
      }).then(() => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        window.location.href = "/login";
      });
    }
    return Promise.reject(error);
  }
);
