import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import Swal from "sweetalert2";
import * as FaIcons from "react-icons/fa"; // 👈 Importamos los íconos
import "../styles/EditAdmin.css";

export const EditFeature = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [feature, setFeature] = useState({ name: "", icon: "" });
  const [showIcons, setShowIcons] = useState(false); // 👈 Estado para mostrar/ocultar la lista

  useEffect(() => {
    axios
      .get(`http://localhost:8080/api/features/${id}`)
      .then((res) => setFeature(res.data))
      .catch(() => {
        Swal.fire({
          icon: "error",
          title: "Error al cargar característica",
          text: "No fue posible obtener los datos de la característica.",
          confirmButtonColor: "#2AA1BD",
        });
      });
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFeature({ ...feature, [name]: value });
  };

  const handleIconSelect = (iconName) => {
    setFeature({ ...feature, icon: iconName });
    setShowIcons(false);
  };

  const handleSave = async () => {
    try {
      await axios.put(`http://localhost:8080/api/features/${id}`, feature);
      Swal.fire({
        icon: "success",
        title: "Característica actualizada",
        text: "Los cambios fueron guardados exitosamente.",
        confirmButtonColor: "#2AA1BD",
      });
      navigate(-1);
    } catch {
      Swal.fire({
        icon: "error",
        title: "Error al guardar",
        text: "No fue posible actualizar la característica.",
        confirmButtonColor: "#2AA1BD",
      });
    }
  };

  return (
    <div className="edit-admin-container">
      <h2>Editar Característica</h2>
      <div className="form-edit-admin">
        <label>Nombre</label>
        <input
          name="name"
          value={feature.name}
          onChange={handleChange}
          className="form-control"
        />

        <label>Ícono</label>
        <div className="icon-input-group">
          <input
            name="icon"
            value={feature.icon}
            onChange={handleChange}
            className="form-control"
            placeholder="Ej: FaPlane o fa-star"
          />
          <button
            type="button"
            className="icon-list-toggle"
            onClick={() => setShowIcons(!showIcons)}
          >
            {showIcons ? "Ocultar" : "Ver íconos"}
          </button>
        </div>

        {showIcons && (
          <div className="icon-list-container">
            {Object.keys(FaIcons).map((iconName) => {
              const IconComponent = FaIcons[iconName];
              return (
                <div
                  key={iconName}
                  className="icon-item"
                  onClick={() => handleIconSelect(iconName)}
                >
                  <IconComponent size={20} color="#187b7b" />
                  <p>{iconName}</p>
                </div>
              );
            })}
          </div>
        )}

        <div className="edit-actions">
          <button className="save-btn" onClick={handleSave}>
            Guardar
          </button>
          <button className="back-button" onClick={() => navigate(-1)}>
            ⬅ Volver
          </button>
        </div>
      </div>
    </div>
  );
};
