import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import Swal from "sweetalert2";
import "../styles/EditAdmin.css";

export const EditCategory = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [category, setCategory] = useState({ title: "", description: "" });

  useEffect(() => {
    axios
      .get(`http://localhost:8080/api/categories/${id}`)
      .then((res) => setCategory(res.data))
      .catch(() => {
        Swal.fire({
          icon: "error",
          title: "Error al cargar categoría",
          text: "No fue posible obtener los datos de la categoría.",
          confirmButtonColor: "#2AA1BD",
        });
      });
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setCategory({ ...category, [name]: value });
  };

  const handleSave = async () => {
    try {
      await axios.put(`http://localhost:8080/api/categories/${id}`, category);
      Swal.fire({
        icon: "success",
        title: "Categoría actualizada",
        text: "Los cambios fueron guardados exitosamente.",
        confirmButtonColor: "#2AA1BD",
      });
      navigate(-1);
    } catch {
      Swal.fire({
        icon: "error",
        title: "Error al guardar",
        text: "No fue posible actualizar la categoría.",
        confirmButtonColor: "#2AA1BD",
      });
    }
  };

  return (
    <div className="edit-admin-container">
      <h2>Editar Categoría</h2>
      <div className="form-edit-admin">
        <label>Título</label>
        <input name="title" value={category.title} onChange={handleChange} className="form-control" />

        <label>Descripción</label>
        <textarea name="description" value={category.description} onChange={handleChange} className="form-control" />

        <div className="edit-actions">
          <button className="save-btn" onClick={handleSave}>Guardar</button>
          <button className="back-button" onClick={() => navigate(-1)}>⬅ Volver</button>
        </div>
      </div>
    </div>
  );
};
