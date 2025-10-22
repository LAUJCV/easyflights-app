import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import * as FaIcons from "react-icons/fa"; // ✅ Importar todos los íconos de FontAwesome
import "../styles/ProductForm.css";

export const ProductForm = () => {
  const [form, setForm] = useState({
    name: "",
    description: "",
    price: "",
    categoryId: "",
    features: [],
    images: [],
  });

  const [categories, setCategories] = useState([]);
  const [features, setFeatures] = useState([]);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // ======= CARGA DE CATEGORÍAS =======
  useEffect(() => {
    axios
      .get("http://localhost:8080/api/categories")
      .then((res) => setCategories(res.data))
      .catch((err) => console.error("Error al cargar categorías:", err));
  }, []);

  // ======= CARGA DE CARACTERÍSTICAS =======
  useEffect(() => {
    axios
      .get("http://localhost:8080/api/features")
      .then((res) => setFeatures(res.data))
      .catch((err) => console.error("Error al cargar características:", err));
  }, []);

  // ======= CAMBIOS =======
  const handleChange = (e) => {
    const { name, value, files } = e.target;

    if (name === "images") {
      setForm({ ...form, images: Array.from(files) });
    } else if (name === "price") {
      setForm({ ...form, price: parseFloat(value) });
    } else {
      setForm({ ...form, [name]: value });
    }

    setErrors({ ...errors, [name]: "" });
  };

  const handleFeatureChange = (featureId) => {
    const selected = form.features.includes(featureId)
      ? form.features.filter((id) => id !== featureId)
      : [...form.features, featureId];

    setForm({ ...form, features: selected });
  };

  // ======= VALIDACIÓN =======
  const validate = () => {
    const newErrors = {};

    if (!form.name.trim()) newErrors.name = "El nombre es obligatorio";
    else if (form.name.length < 3)
      newErrors.name = "El nombre debe tener al menos 3 caracteres";

    if (!form.description.trim())
      newErrors.description = "La descripción es obligatoria";
    else if (form.description.length < 10)
      newErrors.description = "Debe contener al menos 10 caracteres";

    if (!form.categoryId)
      newErrors.categoryId = "Debes seleccionar una categoría";

    if (!form.price || form.price <= 0)
      newErrors.price = "El precio debe ser mayor a 0";

    if (!form.features.length)
      newErrors.features = "Selecciona al menos una característica";

    if (!form.images.length)
      newErrors.images = "Debes agregar al menos una imagen";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // ======= ENVÍO =======
  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    if (!validate()) return;

    const formData = new FormData();
    formData.append("name", form.name);
    formData.append("description", form.description);
    formData.append("price", form.price);
    formData.append("categoryId", form.categoryId);

    form.features.forEach((f) => formData.append("features", f));
    form.images.forEach((img) => formData.append("images", img));

    try {
      setLoading(true);
      await axios.post("http://localhost:8080/api/products", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setMessage("✅ ¡Producto añadido exitosamente!");
      setForm({
        name: "",
        description: "",
        price: "",
        categoryId: "",
        features: [],
        images: [],
      });
      setErrors({});
    } catch (err) {
      console.error("Error:", err);
      if (err.response?.status === 409)
        setMessage("⚠️ El nombre del producto ya existe");
      else setMessage("❌ Ocurrió un error al guardar el producto");
    } finally {
      setLoading(false);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  // ======= FUNCIÓN PARA RENDERIZAR ÍCONOS =======
  const renderIcon = (iconName) => {
    if (!iconName) return null;
    const IconComponent = FaIcons[iconName];
    return IconComponent ? <IconComponent className="icon-feature" /> : <span>{iconName}</span>;
  };

  return (
    <div className="form-wrapper-form-admin">
      <form
        onSubmit={handleSubmit}
        encType="multipart/form-data"
        className="form-product-admin"
      >
        <h2 className="title-form">Agregar un nuevo producto</h2>

        {message && <p className="form-message">{message}</p>}

        <div className="form-container-panel">
          {/* NOMBRE */}
          <label>Nombre del producto</label>
          <input
            className={errors.name ? "input-error" : "input-form2-panel"}
            type="text"
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="Ej: Vuelo Bogotá - Medellín"
          />
          {errors.name && <span className="error-text">{errors.name}</span>}

          {/* DESCRIPCIÓN */}
          <label>Descripción</label>
          <textarea
            className={errors.description ? "input-error" : "textarea-form-panel"}
            name="description"
            value={form.description}
            onChange={handleChange}
            placeholder="Describe el producto..."
          />
          {errors.description && (
            <span className="error-text">{errors.description}</span>
          )}

          {/* CATEGORÍA */}
          <label>Categoría</label>
          <select
            className={errors.categoryId ? "input-error" : "select-product-form"}
            name="categoryId"
            value={form.categoryId}
            onChange={handleChange}
          >
            <option value="">Selecciona una categoría</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.title}
              </option>
            ))}
          </select>
          {errors.categoryId && (
            <span className="error-text">{errors.categoryId}</span>
          )}

          {/* PRECIO */}
          <label>Precio (USD)</label>
          <input
            className={errors.price ? "input-error" : "input-form2-panel"}
            type="number"
            name="price"
            min="0"
            value={form.price}
            onChange={handleChange}
            placeholder="Ej: 150.00"
          />
          {errors.price && <span className="error-text">{errors.price}</span>}

          {/* FEATURES */}
          <div className="features-section">
            <p className="features-title">Características:</p>
            <div className="container-features-product">
              {features.map((feature) => (
                <label key={feature.id} className="label-feature">
                  <input
                    type="checkbox"
                    checked={form.features.includes(feature.id)}
                    onChange={() => handleFeatureChange(feature.id)}
                    className="checkbox-feature"
                  />
                  {renderIcon(feature.icon)} {/* Ícono visual */}
                  <span className="feature-name">{feature.name}</span>
                </label>
              ))}
            </div>
            {errors.features && (
              <span className="error-text">{errors.features}</span>
            )}
          </div>

          {/* IMÁGENES */}
          <label>Imágenes del producto</label>
          <input
            className={errors.images ? "input-error" : "input-form2-panel"}
            type="file"
            name="images"
            accept="image/*"
            multiple
            onChange={handleChange}
          />
          {errors.images && <span className="error-text">{errors.images}</span>}

          <button
            type="submit"
            className="button-form-panel"
            disabled={loading}
          >
            {loading ? "Guardando..." : "Guardar"}
          </button>
        </div>
      </form>

      <div className="back-button-container">
        <button className="back-button-form" onClick={() => navigate(-1)}>
          ⬅ Volver
        </button>
      </div>
    </div>
  );
};
