import React, { useEffect, useState } from "react";
import "../styles/ProductListAdmin.css";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import Swal from "sweetalert2";
import "sweetalert2/dist/sweetalert2.min.css";

export const PoliciesList = () => {
  const [policies, setPolicies] = useState([]);
  const navigate = useNavigate();

  // === Cargar políticas ===
  useEffect(() => {
    axios
      .get("http://localhost:8080/api/policies")
      .then((res) => setPolicies(res.data))
      .catch((err) => {
        console.error("Error al cargar políticas: ", err);
        Swal.fire({
          icon: "error",
          title: "Error al cargar políticas",
          text: "No fue posible obtener la lista de políticas.",
          confirmButtonColor: "#2AA1BD",
          background: "#f5fcfc",
        });
        setPolicies([]);
      });
  }, []);

  // === Eliminar política ===
  const handleDelete = async (id) => {
    const result = await Swal.fire({
      title: "¿Eliminar política?",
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
        await axios.delete(`http://localhost:8080/api/policies/${id}`);
        setPolicies((prev) => prev.filter((p) => p.id !== id));

        Swal.fire({
          icon: "success",
          title: "Eliminado",
          text: "La política fue eliminada exitosamente.",
          confirmButtonColor: "#2AA1BD",
          background: "#f5fcfc",
          timer: 1500,
          showConfirmButton: false,
        });
      } catch (error) {
        console.error("Error al eliminar política", error);
        Swal.fire({
          icon: "error",
          title: "Error al eliminar",
          text: "No fue posible eliminar la política.",
          confirmButtonColor: "#2AA1BD",
          background: "#f5fcfc",
        });
      }
    }
  };

  return (
    <div className="list-product-admin-container">
      <h2>Lista de Políticas</h2>

      {policies.length === 0 ? (
        <p className="empty-message">No hay políticas registradas.</p>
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
            {policies.map((policy) => (
              <tr key={policy.id}>
                <td>{policy.id}</td>
                <td>{policy.title}</td>
                <td>{policy.description}</td>
                <td>
                  <button
                    className="edit-btn"
                    onClick={() => navigate(`/edit-policy/${policy.id}`)}
                  >
                    Editar
                  </button>
                  <button
                    className="delete-btn"
                    onClick={() => handleDelete(policy.id)}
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
