import React from "react";
import '../styles/ProductListAdmin.css';
import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import axios from "axios";

export const ProductListAdmin = () => {

    const [products, setProducts] = useState([]);
    const navigate = useNavigate();


    useEffect(() => {
        axios.get("http://localhost:8080/api/products")
            .then((response => setProducts(response.data)))
            .catch((error) => {
                console.error("El producto no fue encontrado: ", error);
                setProducts([]);
            })
    }, [])

    const handleDelete = (id) => {
        const confirmDelete = window.confirm("¿Estás seguro/a de que deseas eliminar este producto?")

        if(confirmDelete){
            axios.delete(`http://localhost:8080/api/products/${id}`)
            .then(() => {
                setProducts(prevProduct => prevProduct.filter(product => product.id != id));
            })
            .catch((error) => {
                console.error("Error al eliminar el producto", error);
                alert("No fue posible eliminar el producto");
            })
        }
    }

    return (
        <div className="list-product-admin-container">
            <h2>Lista de Productos</h2>
            <table className="table-list-admin">
                <thead>
                    <th>ID</th>
                    <th>Nombre</th>
                    <th>Acciones</th>
                </thead>
                <tbody>
                {products.map((product) => (
                        <tr key={product.id}>
                            <td>{product.id}</td>
                            <td>{product.name}</td>
                            <td>
                                <button>Editar</button>
                                <button onClick={() => handleDelete(product.id)}>Eliminar</button>
                            </td>
                        </tr>
                ))}
                </tbody>
            </table>
            <div>
                <button className="back-button" onClick={() => navigate(-1)} style={{ float: 'right' }}> ⬅ Volver</button>
            </div>
        </div>
    )

}