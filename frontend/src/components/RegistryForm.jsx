import axios from "axios";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/RegistryForm.css";

export const RegistryForm = () => {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
  });

  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    setErrors({ ...errors, [name]: "" });
  };

  const validate = () => {
    const newErrors = {};

    if (!formData.firstName.trim()) {
      newErrors.firstName = "El nombre es obligatorio";
    } else if (formData.firstName.length < 2) {
      newErrors.firstName = "Debe tener al menos 2 caracteres";
    }

    if (!formData.lastName.trim()) {
      newErrors.lastName = "El apellido es obligatorio";
    } else if (formData.lastName.length < 2) {
      newErrors.lastName = "Debe tener al menos 2 caracteres";
    }

    if (!formData.email.trim()) {
      newErrors.email = "El correo es obligatorio";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Correo electrónico inválido";
    }

    if (!formData.password.trim()) {
      newErrors.password = "La contraseña es obligatoria";
    } else if (formData.password.length < 6) {
      newErrors.password = "Debe tener al menos 6 caracteres";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const cleanForm = () => {
    setFormData({
      firstName: "",
      lastName: "",
      email: "",
      password: "",
    });
    setErrors({});
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    if (!validate()) return;

    try {
      setLoading(true);
      await axios.post("http://localhost:8080/api/users/register", formData);
      setMessage("✅ Usuario creado exitosamente.");
      cleanForm();

      setTimeout(() => navigate("/login"), 1500);
    } catch (error) {
      if (error.response?.status === 409) {
        setMessage("⚠️ El usuario ya está registrado.");
      } else {
        setMessage("❌ Ocurrió un problema al registrar el usuario.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-form-container">
      <form className="register-form" onSubmit={handleSubmit}>
        <h2 className="title-registry">Registro de Usuarios</h2>
        {message && <p className="form-message">{message}</p>}

        <div className="input-group">
          <label>Nombre</label>
          <input
            type="text"
            name="firstName"
            placeholder="Tu nombre"
            value={formData.firstName}
            onChange={handleChange}
            className={errors.firstName ? "error-input" : ""}
          />
          {errors.firstName && (
            <span className="error-text">{errors.firstName}</span>
          )}
        </div>

        <div className="input-group">
          <label>Apellido</label>
          <input
            type="text"
            name="lastName"
            placeholder="Tu apellido"
            value={formData.lastName}
            onChange={handleChange}
            className={errors.lastName ? "error-input" : ""}
          />
          {errors.lastName && (
            <span className="error-text">{errors.lastName}</span>
          )}
        </div>

        <div className="input-group">
          <label>Email</label>
          <input
            type="email"
            name="email"
            placeholder="ejemplo@correo.com"
            value={formData.email}
            onChange={handleChange}
            className={errors.email ? "error-input" : ""}
          />
          {errors.email && <span className="error-text">{errors.email}</span>}
        </div>

        <div className="input-group">
          <label>Contraseña</label>
          <input
            type="password"
            name="password"
            placeholder="Mínimo 6 caracteres"
            value={formData.password}
            onChange={handleChange}
            className={errors.password ? "error-input" : ""}
          />
          {errors.password && (
            <span className="error-text">{errors.password}</span>
          )}
        </div>

        <button type="submit" className="button-register" disabled={loading}>
          {loading ? "Registrando..." : "Registrarse"}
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
