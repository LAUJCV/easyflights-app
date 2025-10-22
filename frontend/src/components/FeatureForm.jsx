import axios from "axios";
import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import * as FaIcons from "react-icons/fa";
import "../styles/FeatureForm.css";

export const FeatureForm = () => {
  const [form, setForm] = useState({ name: "", icon: "" });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [showPicker, setShowPicker] = useState(false);
  const pickerRef = useRef(null);
  const navigate = useNavigate();

  // ======= Cerrar popup al hacer clic fuera =======
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (pickerRef.current && !pickerRef.current.contains(e.target)) {
        setShowPicker(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // ======= Manejo del formulario =======
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
    setErrors({ ...errors, [name]: "" });
  };

  const validate = () => {
    const newErrors = {};
    if (!form.name.trim()) newErrors.name = "El nombre es obligatorio";
    else if (form.name.trim().length < 3)
      newErrors.name = "Debe tener al menos 3 caracteres";
    if (!form.icon.trim()) newErrors.icon = "Debe seleccionar un ícono";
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
      if (err.response?.status === 409)
        setMessage("Ya existe una característica con ese nombre");
      else if (err.response?.data)
        setMessage(`${err.response.data}`);
      else setMessage("Error al crear la característica");
    } finally {
      setLoading(false);
    }
  };

  // ======= Picker de íconos =======
  const iconKeys = Object.keys(FaIcons).filter((key) =>
    key.toLowerCase().includes(search.toLowerCase())
  );

  const handleSelectIcon = (iconName) => {
    setForm({ ...form, icon: iconName });
    setShowPicker(false);
  };

  return (
    <div className="container-feature-form">
      <form className="form-feature-form" onSubmit={handleSubmit}>
        <h2 className="title-feature">Crear característica</h2>

        {message && <p className="form-message">{message}</p>}

        {/* NOMBRE */}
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

        {/* ÍCONO */}
        <div className="input-group-feature" ref={pickerRef}>
          <label>Ícono</label>
          <div className="icon-picker-container">
            <input
              type="text"
              name="icon"
              placeholder="Buscar o seleccionar ícono"
              value={form.icon}
              readOnly
              className={errors.icon ? "error" : ""}
              onClick={() => setShowPicker(!showPicker)}
            />
            {form.icon && (
              <div className="selected-icon">
                {FaIcons[form.icon] && (
                  <span>
                    {(() => {
                      const IconComponent = FaIcons[form.icon];
                      return <IconComponent size={22} />;
                    })()}
                  </span>
                )}
              </div>
            )}
          </div>
          {errors.icon && <span className="error-text">{errors.icon}</span>}

          {showPicker && (
            <div className="icon-picker-popup small-popup">
              <input
                type="text"
                placeholder="Buscar ícono (Ej: plane, star, car)"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="icon-search"
              />
              <div className="icon-grid">
                {iconKeys.slice(0, 40).map((key) => {
                  const IconComponent = FaIcons[key];
                  return (
                    <div
                      key={key}
                      className="icon-option"
                      onClick={() => handleSelectIcon(key)}
                    >
                      <IconComponent size={20} />
                      <span>{key.replace("Fa", "")}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* BOTONES */}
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
