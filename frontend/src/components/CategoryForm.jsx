import axios from "axios"
import { useState } from "react"
import { useNavigate } from "react-router-dom";

import '../styles/CategoryForm.css'


export const CategoryForm = () => {

    const [form, setForm] = useState({
        id: '',
        title: '',
        description: '',
        image: ''
    })

    const [message, setMessage] = useState('');
    const navigate = useNavigate();

    const handleChange = (e) => {
        if (e.target.name === "image") {
            setForm({ ...form, image: e.target.files[0] })
        } else {
            setForm({ ...form, [e.target.name]: e.target.value })
        }
    }

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage('');

        const formData = new FormData;

        formData.append("title", form.title);
        formData.append("description", form.description);
        formData.append("image", form.image);


        try {
            console.log("Formulario a enviar:", form);
            const response = await axios.post("http://localhost:8080/api/categories", formData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            });
            alert("Categoría creada exitosamente");
            setForm({
                id: '',
                title: '',
                description: '',
                image: ''
            });

        } catch (err) {
            if (err.response?.status === 409 || err.response?.status === 500) {
                setMessage("La categoría ya existe")
            } else {
                setMessage("Error al crear la categoría")
            }
        }
    }

    return (
        <div className="category-form-container">
            <form className="category-form-create" onSubmit={handleSubmit}>
                <h2 className="title-category-form">Crear Categorías</h2>
                {message && <p>{message}</p>}
                <div className="form-container-category-form">
                <input
                    className="imput-category-form"
                    type="text"
                    placeholder="Título"
                    name="title"
                    value={form.title}
                    onChange={handleChange}
                    required
                />
                <textarea
                    className="textarea-category-form"
                    type="text"
                    placeholder="Descripción"
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    required
                />
                <input
                    className="imput-category-form"
                    type="file"
                    name="image"
                    accept="image/*"
                    onChange={handleChange}
                    required
                />

                <button type="submit" className="save-button-category">Guardar</button>
                <button className="back-button-form-category" onClick={() => navigate(-1)} > ⬅ Volver</button>
                </div>
            </form>
        </div>
    )
}