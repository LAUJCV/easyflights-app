import axios from "axios";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/FeatureForm.css";

export const FeatureForm = () => {
  const [form, setForm] = useState({
    name: "",
    icon: "",
  });

  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
    setErrors({ ...errors, [name]: "" });
  };

  const validate = () => {
    const newErrors = {};

    if (!form.name.trim()) {
      newErrors.name = "El nombre es obligatorio";
    } else if (form.name.trim().length < 3) {
      newErrors.name = "Debe tener al menos 3 caracteres";
    }

    if (!form.icon.trim()) {
      newErrors.icon = "El ícono es obligatorio";
    } else if (!form.icon.startsWith("fa") && !form.icon.includes("Icon")) {
      newErrors.icon = "Debe ser un nombre de ícono válido (ej: FaPlane, fa-star)";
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
      await axios.post("http://localhost:8080/api/features", form);

      setMessage("✅ Característica creada correctamente");
      setForm({ name: "", icon: "" });
      setErrors({});
    } catch (err) {
      if (err.response?.status === 409) {
        setMessage("⚠️ Ya existe una característica con ese nombre");
      } else if (err.response?.data) {
        setMessage(`❌ ${err.response.data}`);
      } else {
        setMessage("❌ Error al crear la característica");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container-feature-form">
      <form className="form-feature-form" onSubmit={handleSubmit}>
        <h2 className="title-feature">Crear característica</h2>

        {message && <p className="form-message">{message}</p>}

        <div className="input-group-feature">
          <label>Nombre</label>
          <input
            type="text"
            name="name"
            placeholder="Ej: Wi-Fi"
            value={form.name}
            onChange={handleChange}
            className={errors.name ? "error" : ""}
          />
          {errors.name && <span className="error-text">{errors.name}</span>}
        </div>

        <div className="input-group-feature">
          <label>Ícono</label>
          <input
            type="text"
            name="icon"
            placeholder="Ej: FaWifi o fa-plane"
            value={form.icon}
            onChange={handleChange}
            className={errors.icon ? "error" : ""}
          />
          {errors.icon && <span className="error-text">{errors.icon}</span>}
        </div>

        <button className="features-button" disabled={loading}>
          {loading ? "Creando..." : "Crear"}
        </button>

        <button
          type="button"
          className="button-back-login"
          onClick={() => navigate(-1)}
        >
          ⬅ Volver
        </button>
      </form>
    </div>
  );
};
