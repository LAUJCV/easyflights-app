import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import Swal from "sweetalert2";
import "../styles/EditAdmin.css";

export const EditPolicy = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [policy, setPolicy] = useState({ title: "", description: "" });

  useEffect(() => {
    axios
      .get(`http://localhost:8080/api/policies/${id}`)
      .then((res) => setPolicy(res.data))
      .catch(() => {
        Swal.fire({
          icon: "error",
          title: "Error al cargar política",
          text: "No fue posible obtener los datos de la política.",
          confirmButtonColor: "#2AA1BD",
        });
      });
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setPolicy({ ...policy, [name]: value });
  };

  const handleSave = async () => {
    try {
      await axios.put(`http://localhost:8080/api/policies/${id}`, policy);
      Swal.fire({
        icon: "success",
        title: "Política actualizada",
        text: "Los cambios fueron guardados exitosamente.",
        confirmButtonColor: "#2AA1BD",
      });
      navigate(-1);
    } catch {
      Swal.fire({
        icon: "error",
        title: "Error al guardar",
        text: "No fue posible actualizar la política.",
        confirmButtonColor: "#2AA1BD",
      });
    }
  };

  return (
    <div className="edit-admin-container">
      <h2>Editar Política</h2>
      <div className="form-edit-admin">
        <label>Título</label>
        <input
          name="title"
          value={policy.title}
          onChange={handleChange}
          className="form-control"
        />

        <label>Descripción</label>
        <textarea
          name="description"
          value={policy.description}
          onChange={handleChange}
          className="form-control"
        />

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
