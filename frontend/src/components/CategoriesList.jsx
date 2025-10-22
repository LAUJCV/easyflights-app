import React, { useEffect, useState } from "react";
import "../styles/ProductListAdmin.css";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import Swal from "sweetalert2";
import "sweetalert2/dist/sweetalert2.min.css";

export const CategoriesList = () => {
  const [categories, setCategories] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    axios
      .get("http://localhost:8080/api/categories")
      .then((res) => setCategories(res.data))
      .catch((err) => {
        console.error("Error al cargar categorías: ", err);
        Swal.fire({
          icon: "error",
          title: "Error al cargar categorías",
          text: "No fue posible obtener la lista de categorías.",
          confirmButtonColor: "#2AA1BD",
          background: "#f5fcfc",
        });
        setCategories([]);
      });
  }, []);

  const handleDelete = async (id) => {
    const result = await Swal.fire({
      title: "¿Eliminar categoría?",
      text: "Esta acción no se puede deshacer.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#b4dddd",
      confirmButtonText: "Sí, eliminar",
      cancelButtonText: "Cancelar",
      background: "#f5fcfc",
    });

    if (result.isConfirmed) {
      try {
        await axios.delete(`http://localhost:8080/api/categories/${id}`);
        setCategories((prev) => prev.filter((c) => c.id !== id));

        Swal.fire({
          icon: "success",
          title: "Eliminado",
          text: "La categoría fue eliminada exitosamente.",
          confirmButtonColor: "#2AA1BD",
          background: "#f5fcfc",
          timer: 1500,
          showConfirmButton: false,
        });
      } catch (error) {
        console.error("Error al eliminar categoría", error);
        Swal.fire({
          icon: "error",
          title: "Error al eliminar",
          text: "No fue posible eliminar la categoría.",
          confirmButtonColor: "#2AA1BD",
          background: "#f5fcfc",
        });
      }
    }
  };

  return (
    <div className="list-product-admin-container">
      <h2>Lista de Categorías</h2>

      {categories.length === 0 ? (
        <p className="empty-message">No hay categorías registradas.</p>
      ) : (
        <table className="table-list-admin">
          <thead>
            <tr>
              <th>ID</th>
              <th>Título</th>
              <th>Descripción</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {categories.map((cat) => (
              <tr key={cat.id}>
                <td>{cat.id}</td>
                <td>{cat.title}</td>
                <td>{cat.description}</td>
                <td>
                  <button
                    className="edit-btn"
                    onClick={() => navigate(`/edit-category/${cat.id}`)}
                  >
                    Editar
                  </button>
                  <button
                    className="delete-btn"
                    onClick={() => handleDelete(cat.id)}
                  >
                    Eliminar
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <div className="back-container">
        <button className="back-button" onClick={() => navigate(-1)}>
          ⬅ Volver
        </button>
      </div>
    </div>
  );
};
