import React, { useEffect, useState } from "react";
import "../styles/ProductListAdmin.css";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import Swal from "sweetalert2";
import * as FaIcons from "react-icons/fa";
import "sweetalert2/dist/sweetalert2.min.css";

export const FeaturesList = () => {
  const [features, setFeatures] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    axios
      .get("http://localhost:8080/api/features")
      .then((res) => setFeatures(res.data))
      .catch((err) => {
        console.error("Error al cargar características: ", err);
        Swal.fire({
          icon: "error",
          title: "Error al cargar características",
          text: "No fue posible obtener la lista de características.",
          confirmButtonColor: "#2AA1BD",
          background: "#f5fcfc",
        });
        setFeatures([]);
      });
  }, []);

  const handleDelete = async (id) => {
    const result = await Swal.fire({
      title: "¿Eliminar característica?",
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
        await axios.delete(`http://localhost:8080/api/features/${id}`);
        setFeatures((prev) => prev.filter((f) => f.id !== id));

        Swal.fire({
          icon: "success",
          title: "Eliminado",
          text: "La característica fue eliminada exitosamente.",
          confirmButtonColor: "#2AA1BD",
          background: "#f5fcfc",
          timer: 1500,
          showConfirmButton: false,
        });
      } catch (error) {
        console.error("Error al eliminar característica", error);
        Swal.fire({
          icon: "error",
          title: "Error al eliminar",
          text: "No fue posible eliminar la característica.",
          confirmButtonColor: "#2AA1BD",
          background: "#f5fcfc",
        });
      }
    }
  };

  return (
    <div className="list-product-admin-container">
      <h2>Lista de Características</h2>

      {features.length === 0 ? (
        <p className="empty-message">No hay características registradas.</p>
      ) : (
        <table className="table-list-admin">
          <thead>
            <tr>
              <th>ID</th>
              <th>Nombre</th>
              <th>Ícono</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {features.map((feature) => (
              <tr key={feature.id}>
                <td>{feature.id}</td>
                <td>{feature.name}</td>
                <td>
                  {FaIcons[feature.icon] ? (
                    React.createElement(FaIcons[feature.icon], {
                      size: 22,
                      color: "#187b7b",
                    })
                  ) : (
                    <span>{feature.icon}</span> // Si no es ícono, muestra emoji o texto
                  )}
                </td>
                <td>
                  <button
                    className="edit-btn"
                    onClick={() => navigate(`/edit-feature/${feature.id}`)}
                  >
                    Editar
                  </button>
                  <button
                    className="delete-btn"
                    onClick={() => handleDelete(feature.id)}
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
