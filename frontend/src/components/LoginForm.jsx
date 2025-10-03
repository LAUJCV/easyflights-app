import axios from "axios";
import React from "react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

import '../styles/LoginForm.css'

export const LoginForm = () => {

    const [credentials, setCredentials] = useState({
        "email": '',
        "password": ''
    })

    const [error, setError] = useState('');
    const navigate = useNavigate();
    const cleaForm = () => {
        setCredentials({
        "email": '',
        "password": ''
        })
    }

    const handleChange = (e) => {
        setCredentials({ ...credentials, [e.target.name]: e.target.value })
    }

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        try {
            const response = await axios.post('http://localhost:8080/api/users/login', credentials);

            // Guardar datos de usuario (sin contraseña)
            const user = response.data;
            localStorage.setItem('user', JSON.stringify(user));

            //redirigir a home si puede acceder
            navigate('/')
            window.location.reload();

        } catch (err) {
            if (err.response?.status === 401) {
                setError(err.response.data)
                cleaForm();
            } else {
                setError("Error al iniciar sesión.")
                cleaForm();
            }
        }

    }
    

    return (
        <div className="form-container">
            <form className="form" onSubmit={handleSubmit}>
                <div className="title-form-login">
                    <h2>Iniciar Sesión</h2>
                </div>
                {error && <p className="error">{error}</p>}
                <input
                    type="email"
                    name="email"
                    placeholder="Email"
                    onChange={handleChange}
                    required
                    value={credentials.email}
                />
                <input
                    type="password"
                    name="password"
                    placeholder="Contraseña"
                    onChange={handleChange}
                    required
                    value={credentials.password}
                />
                <button type="submit" className="login-button">Entrar</button>
                <button className="button-back-login" onClick={() => navigate('/')}> Volver</button>
            </form>
        </div>
    )
}