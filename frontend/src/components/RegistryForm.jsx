import axios from "axios";
import React from "react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

import '../styles/RegistryForm.css'

export const RegistryForm = () => {

    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        email: '',
        password: ''
    })

    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value })
    }

    const cleanForm = () => {
        setFormData({
            firstName: '',
            lastName: '',
            email: '',
            password: ''
        })
    }

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            const response = await axios.post('http://localhost:8080/api/users/register', formData);
            alert("Usuario creado exitosamente.");
            navigate("/login");
            cleanForm();
        } catch (error) {
            if (error.response?.status === 409) {
                alert("El usuario ya está registrado.")
                cleanForm();

            } else {
                alert("Ocurrió un problema con el registro de usuario.")
            }
        }
    };

    return (
        <div className="register-form-container">
            <form className="register-form" onSubmit={handleSubmit}>
                <div className="title-registry">
                    <h2>Registro de Usuarios</h2>
                </div>
                <input 
                type="text" 
                name="firstName" 
                placeholder="Nombre" 
                onChange={handleChange} 
                required
                value={formData.firstName}
                />
                <input 
                type="text" 
                name="lastName" 
                placeholder="Apellido" 
                onChange={handleChange} 
                required
                value={formData.lastName}
                />
                <input 
                type="email" 
                name="email" 
                placeholder="Email" 
                onChange={handleChange} 
                required
                value={formData.email}
                />
                <input 
                type="password" 
                name="password" 
                placeholder="Contraseña" 
                onChange={handleChange} 
                required
                value={formData.password}
                />
                <button className="button-register" type="submit">Registrarse</button>
                <button className="button-back" onClick={() => navigate('/')}> Volver</button>
            </form>
        </div>
    )
};


