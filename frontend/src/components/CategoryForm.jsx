import axios from "axios";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/CategoryForm.css";

export const CategoryForm = () => {
  const [form, setForm] = useState({
    title: "",
    description: "",
    image: null,
  });

  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: name === "image" ? files[0] : value,
    }));

    // Limpia errores al escribir
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const validate = () => {
    const newErrors = {};

    if (!form.title.trim()) newErrors.title = "El título es obligatorio";
    else if (form.title.trim().length < 3)
      newErrors.title = "Debe tener al menos 3 caracteres";

    if (!form.description.trim())
      newErrors.description = "La descripción es obligatoria";
    else if (form.description.trim().length < 10)
      newErrors.description = "Debe tener al menos 10 caracteres";

    if (!form.image) newErrors.image = "Debes seleccionar una imagen";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    if (!validate()) return;

    const formData = new FormData();
    formData.append("title", form.title.trim());
    formData.append("description", form.description.trim());
    formData.append("image", form.image);

    try {
      setLoading(true);
      const response = await axios.post(
        "http://localhost:8080/api/categories",
        formData,
        {
          headers: { "Content-Type": "multipart/form-data" },
        }
      );

      setMessage("✅ Categoría creada exitosamente");
      setForm({ title: "", description: "", image: null });
      setErrors({});
    } catch (err) {
      console.error("Error al crear categoría:", err);
      if (err.response?.status === 409) {
        setMessage("⚠️ Ya existe una categoría con ese título");
      } else if (err.response?.data) {
        setMessage(`❌ ${err.response.data}`);
      } else {
        setMessage("❌ Error al crear la categoría");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="category-form-container">
      <form className="category-form-create" onSubmit={handleSubmit}>
        <h2 className="title-category-form">Crear Categoría</h2>

        {message && <p className="form-message">{message}</p>}

        <div className="form-container-category-form">
          <label className="label-category">Título</label>
          <input
            className={`imput-category-form ${errors.title ? "error" : ""}`}
            type="text"
            name="title"
            placeholder="Ej: Aventura"
            value={form.title}
            onChange={handleChange}
          />
          {errors.title && <span className="error-text">{errors.title}</span>}

          <label className="label-category">Descripción</label>
          <textarea
            className={`textarea-category-form ${
              errors.description ? "error" : ""
            }`}
            name="description"
            placeholder="Describe brevemente la categoría..."
            value={form.description}
            onChange={handleChange}
          />
          {errors.description && (
            <span className="error-text">{errors.description}</span>
          )}

          <label className="label-category">Imagen</label>
          <input
            className={`imput-category-form ${errors.image ? "error" : ""}`}
            type="file"
            name="image"
            accept="image/*"
            onChange={handleChange}
          />
          {errors.image && <span className="error-text">{errors.image}</span>}

          <button
            type="submit"
            className="save-button-category"
            disabled={loading}
          >
            {loading ? "Guardando..." : "Guardar"}
          </button>

          <button
            type="button"
            className="back-button-form-category"
            onClick={() => navigate(-1)}
          >
            ⬅ Volver
          </button>
        </div>
      </form>
    </div>
  );
};
