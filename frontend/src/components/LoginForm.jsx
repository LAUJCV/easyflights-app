import axios from "axios";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/LoginForm.css";

export const LoginForm = () => {
  const [credentials, setCredentials] = useState({
    email: "",
    password: "",
  });

  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setCredentials({ ...credentials, [name]: value });
    setErrors({ ...errors, [name]: "" });
  };

  const validate = () => {
    const newErrors = {};

    if (!credentials.email.trim()) {
      newErrors.email = "El correo es obligatorio";
    } else if (!/\S+@\S+\.\S+/.test(credentials.email)) {
      newErrors.email = "Debe ingresar un correo válido";
    }

    if (!credentials.password.trim()) {
      newErrors.password = "La contraseña es obligatoria";
    } else if (credentials.password.length < 6) {
      newErrors.password = "Debe tener al menos 6 caracteres";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    if (!validate()) return;

    try {
      setLoading(true);
      const response = await axios.post(
        "http://localhost:8080/api/users/login",
        credentials
      );

      const { token, userId, email, roles } = response.data;

      // Guarda los datos correctamente
      localStorage.setItem("token", token);
      localStorage.setItem(
        "user",
        JSON.stringify({
          id: userId,
          email,
          roles,
        })
      );

      setMessage("✅ Inicio de sesión exitoso");
      navigate("/");
      setTimeout(() => window.location.reload(), 400);
    } catch (err) {
      if (err.response?.status === 401) {
        setMessage("Credenciales incorrectas. Verifica tus datos.");
      } else {
        setMessage("Error al iniciar sesión. Intenta más tarde.");
      }
      setCredentials({ email: "", password: "" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="form-container">
      <form className="form" onSubmit={handleSubmit}>
        <div className="title-form-login">
          <h2>Iniciar sesión</h2>
        </div>

        {message && <p className="form-message">{message}</p>}

        <div className="input-group">
          <label>Correo electrónico</label>
          <input
            type="email"
            name="email"
            placeholder="Ingresa tu correo"
            onChange={handleChange}
            value={credentials.email}
            className={errors.email ? "error-input" : ""}
          />
          {errors.email && <span className="error-text">{errors.email}</span>}
        </div>

        <div className="input-group">
          <label>Contraseña</label>
          <input
            type="password"
            name="password"
            placeholder="Ingresa tu contraseña"
            onChange={handleChange}
            value={credentials.password}
            className={errors.password ? "error-input" : ""}
          />
          {errors.password && (
            <span className="error-text">{errors.password}</span>
          )}
        </div>

        <button
          type="submit"
          className="login-button"
          disabled={loading}
        >
          {loading ? "Entrando..." : "Entrar"}
        </button>

        <button
          type="button"
          className="button-back-login"
          onClick={() => navigate("/")}
        >
          ⬅ Volver
        </button>
      </form>
    </div>
  );
};
