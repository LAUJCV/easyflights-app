import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import Swal from "sweetalert2";
import "../styles/EditAdmin.css";

export const EditProduct = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState({ name: "", description: "", price: "" });

  useEffect(() => {
    axios
      .get(`http://localhost:8080/api/products/${id}`)
      .then((res) => setProduct(res.data))
      .catch(() => {
        Swal.fire({
          icon: "error",
          title: "Error al cargar producto",
          text: "No fue posible obtener los datos del producto.",
          confirmButtonColor: "#2AA1BD",
        });
      });
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setProduct({ ...product, [name]: value });
  };

  const handleSave = async () => {
    try {
      await axios.put(`http://localhost:8080/api/products/${id}`, product);
      Swal.fire({
        icon: "success",
        title: "Producto actualizado",
        text: "Los cambios fueron guardados exitosamente.",
        confirmButtonColor: "#2AA1BD",
      });
      navigate(-1);
    } catch {
      Swal.fire({
        icon: "error",
        title: "Error al guardar",
        text: "No fue posible actualizar el producto.",
        confirmButtonColor: "#2AA1BD",
      });
    }
  };

  return (
    <div className="edit-admin-container">
      <h2>Editar Producto</h2>
      <div className="form-edit-admin">
        <label>Nombre</label>
        <input name="name" value={product.name} onChange={handleChange} className="form-control" />

        <label>Descripción</label>
        <textarea name="description" value={product.description} onChange={handleChange} className="form-control" />

        <label>Precio (USD)</label>
        <input name="price" value={product.price} onChange={handleChange} className="form-control" type="number" />

        <div className="edit-actions">
          <button className="save-btn" onClick={handleSave}>Guardar</button>
          <button className="back-button" onClick={() => navigate(-1)}>⬅ Volver</button>
        </div>
      </div>
    </div>
  );
};
