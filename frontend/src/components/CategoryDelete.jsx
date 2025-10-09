import React, { useEffect, useState } from "react";
import axios from "axios";
import "../styles/CategoryDelete.css";
import { useNavigate } from "react-router-dom";

const CategoryDelete = () => {
  const [categories, setCategories] = useState([]);
  const [message, setMessage] = useState({ type: "", text: "" });
  const [confirming, setConfirming] = useState(null); // categoría en confirmación
  const navigate = useNavigate();

  useEffect(() => {
    axios
      .get("http://localhost:8080/api/categories")
      .then((res) => setCategories(res.data))
      .catch(() => {
        setMessage({ type: "error", text: "Error al cargar las categorías" });
      });
  }, []);

  const handleDelete = async (id, title) => {
    try {
      await axios.delete(`http://localhost:8080/api/categories/${id}`);
      setCategories((prev) => prev.filter((c) => c.id !== id));
      setMessage({ type: "success", text: `Categoría "${title}" eliminada con éxito.` });
      setConfirming(null);
    } catch (error) {
      const errorMsg = error.response?.data || "Ocurrió un error al eliminar la categoría.";
      setMessage({ type: "error", text: errorMsg });
    }
  };

  return (
    <div className="container mt-4">
      <h3 className="title-categories">Eliminar Categorías</h3>

      {message.text && (
        <p className={`delete-message ${message.type}`}>{message.text}</p>
      )}

      <div className="categories-grid-delete">
        {categories.length > 0 ? (
          categories.map((category) => (
            <div key={category.id} className="category-card-delete">
              <h3>{category.title}</h3>
              <p>{category.description}</p>
              <img
                src={`http://localhost:8080${category.image?.url}`}
                alt="image-category"
                className="image-categories-delete"
              />

              {confirming === category.id ? (
                <div className="confirm-box">
                  <p>¿Confirmas eliminar esta categoría?</p>
                  <div className="confirm-buttons">
                    <button
                      className="btn-confirm yes"
                      onClick={() => handleDelete(category.id, category.title)}
                    >
                      Sí, eliminar
                    </button>
                    <button
                      className="btn-confirm no"
                      onClick={() => setConfirming(null)}
                    >
                      Cancelar
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  className="btn btn-danger"
                  onClick={() => setConfirming(category.id)}
                >
                  Eliminar
                </button>
              )}
            </div>
          ))
        ) : (
          <p className="no-categories-text">No hay categorías registradas.</p>
        )}
      </div>

      <div style={{ display: "flex", justifyContent: "flex-end" }}>
        <button className="button-back-delete" onClick={() => navigate(-1)}>
          ⬅ Volver
        </button>
      </div>
    </div>
  );
};

export default CategoryDelete;
