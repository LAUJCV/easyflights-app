import React, { useEffect, useState } from "react";
import "../styles/ProductListAdmin.css";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import Swal from "sweetalert2";
import "sweetalert2/dist/sweetalert2.min.css";

export const ProductListAdmin = () => {
  const [products, setProducts] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    axios
      .get("http://localhost:8080/api/products")
      .then((res) => setProducts(res.data))
      .catch((err) => {
        console.error("Error al cargar productos: ", err);
        Swal.fire({
          icon: "error",
          title: "Error al cargar productos",
          text: "No fue posible obtener la lista de productos.",
          confirmButtonColor: "#2AA1BD",
          background: "#f5fcfc",
        });
        setProducts([]);
      });
  }, []);

  const handleDelete = async (id) => {
    const result = await Swal.fire({
      title: "¿Eliminar producto?",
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
        await axios.delete(`http://localhost:8080/api/products/${id}`);
        setProducts((prev) => prev.filter((p) => p.id !== id));

        Swal.fire({
          icon: "success",
          title: "Eliminado",
          text: "El producto fue eliminado exitosamente.",
          confirmButtonColor: "#2AA1BD",
          background: "#f5fcfc",
          timer: 1500,
          showConfirmButton: false,
        });
      } catch (error) {
        console.error("Error al eliminar producto", error);
        Swal.fire({
          icon: "error",
          title: "Error al eliminar",
          text: "No fue posible eliminar el producto.",
          confirmButtonColor: "#2AA1BD",
          background: "#f5fcfc",
        });
      }
    }
  };

  return (
    <div className="list-product-admin-container">
      <h2>Lista de Productos</h2>

      {products.length === 0 ? (
        <p className="empty-message">No hay productos registrados.</p>
      ) : (
        <table className="table-list-admin">
          <thead>
            <tr>
              <th>ID</th>
              <th>Nombre</th>
              <th>Precio (USD)</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <tr key={product.id}>
                <td>{product.id}</td>
                <td>{product.name}</td>
                <td>{product.price ? `$${product.price}` : "—"}</td>
                <td>
                  <button
                    className="edit-btn"
                    onClick={() => navigate(`/edit-product/${product.id}`)}
                  >
                    Editar
                  </button>
                  <button
                    className="delete-btn"
                    onClick={() => handleDelete(product.id)}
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
