import axios from "axios";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/PolicyForm.css";

export const PolicyForm = () => {
  const [form, setForm] = useState({
    title: "",
    description: "",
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

    if (!form.title.trim()) {
      newErrors.title = "El título es obligatorio";
    } else if (form.title.trim().length < 3) {
      newErrors.title = "El título debe tener al menos 3 caracteres";
    }

    if (!form.description.trim()) {
      newErrors.description = "La descripción es obligatoria";
    } else if (form.description.trim().length < 10) {
      newErrors.description = "Debe contener al menos 10 caracteres";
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
      await axios.post("http://localhost:8080/api/policies", form);
      setMessage("✅ Política agregada con éxito");
      setForm({ title: "", description: "" });
      setErrors({});
    } catch (err) {
      if (err.response?.status === 400) {
        setMessage(`⚠️ ${err.response.data}`);
      } else {
        setMessage("❌ Error al agregar la política");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="policy-form-container">
      <form className="policy-form" onSubmit={handleSubmit}>
        <h2 className="title-policy-form">Agregar política</h2>

        {message && <p className="form-message">{message}</p>}

        <div className="input-group-policy">
          <label>Título</label>
          <input
            type="text"
            name="title"
            placeholder="Título de la política"
            value={form.title}
            onChange={handleChange}
            className={errors.title ? "error-input" : ""}
          />
          {errors.title && <span className="error-text">{errors.title}</span>}
        </div>

        <div className="input-group-policy">
          <label>Descripción</label>
          <textarea
            name="description"
            placeholder="Descripción de la política"
            value={form.description}
            onChange={handleChange}
            className={errors.description ? "error-input" : ""}
          />
          {errors.description && (
            <span className="error-text">{errors.description}</span>
          )}
        </div>

        <button type="submit" className="button-policies-form" disabled={loading}>
          {loading ? "Guardando..." : "Guardar"}
        </button>

        <button
          type="button"
          className="button-policies-back"
          onClick={() => navigate(-1)}
        >
          ⬅ Volver
        </button>
      </form>
    </div>
  );
};
