import axios from "axios"
import { useState } from "react"
import { useNavigate } from "react-router-dom"

import '../styles/FeatureForm.css'

export const FeatureForm = () => {

    const [ form, setForm ] = useState ({
        name: "",
        icon: ""
    })

    const [ message, setMessage ] = useState("")
    const navigate = useNavigate()

    const handleChange = (e) => {
        setForm({...form, [e.target.name]: e.target.value})
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setMessage('')

        try{
            await axios.post("http://localhost:8080/api/features", form);
            alert("Característica creada correctamente")
            setForm({ name: '', icon: ''})
        } catch (e) {
            if(e.response?.status === 409){
                setMessage("La característica ya existe")
                setForm({ name: '', icon: ''})
            } else {
                setMessage("Error al crear la característica")
            }
        }
    }

    return (
        <div className="container-feature-form">
            <form className="form-feature-form" onSubmit={handleSubmit}>
                <h2 className="title-feature">Crear características</h2>
                {message && <p style={{ color: 'red' }} >{message}</p>}
                <input 
                type="text"
                name="name"
                placeholder="Nombre de la característica"
                value={form.name}
                onChange={handleChange}
                required
                />

                <input 
                type="text"
                name="icon"
                placeholder="Icono"
                value={form.icon}
                onChange={handleChange}
                required
                 />

                 <button className="features-button">Crear</button>
                 <button className="button-back-login" onClick={() => navigate(-1)}> Volver</button>
            </form>
        </div>
    )
}