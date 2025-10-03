// DeleteCategoryPage.jsx
import React, { useEffect, useState } from "react";
import axios from "axios";

import '../styles/CategoryDelete.css'
import { useNavigate } from "react-router-dom";

const CategoryDelete = () => {
  const [categories, setCategories] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    axios.get("http://localhost:8080/api/categories")
      .then((res) => setCategories(res.data))
      .catch((err) => console.error("Error cargando categorías", err));
  }, []);

  const handleDelete = async (id, title) => {
    const confirmDelete = window.confirm(`¿Estás seguro de que deseas eliminar la categoría "${title}"?`);
  
    if (confirmDelete) {
      try {
        await axios.delete(`http://localhost:8080/api/categories/${id}`);
        setCategories(categories.filter((c) => c.id !== id));
      } catch (error) {
        if (error.response && error.response.data) {
          alert(`Error: ${error.response.data}`);
        } else {
          alert("Ocurrió un error al eliminar la categoría.");
        }
      }
    }
  };  

  return (
    <div className="container mt-4">
      <h3 className="title-categories">Eliminar Categorías</h3>
      <div className="categories-grid-delete">
        {(categories ?? []).map((category) => (
          <label key={category.id} className="category-card-delete">
            <h3>{category.title}</h3>
            <p>{category.description}</p>
            <span className="category-icon" role="img" aria-label={category.title}>
              <img src={`http://localhost:8080${category.image?.url}`} alt="image-category" className="image-categories-delete" />
            </span>
            <button
              className="btn btn-danger"
              onClick={() => handleDelete(category.id, category.title)}
            >
              Eliminar
            </button>
          </label>
        ))}
      </div>
      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <button className="button-back-delete" onClick={() => navigate(-1)}> Volver</button>
      </div>
    </div>
  );
};

export default CategoryDelete;
