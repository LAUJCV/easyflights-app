import axios from "axios"
import { useState } from "react"

import '../styles/PolicyForm.css'
import { useNavigate } from "react-router-dom"


export const PolicyForm = () => {


    const [title, setTitle] = useState('')
    const [description, setDescription] = useState('')
    const [message, setMessage] = useState('')


    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            await axios.post("http://localhost:8080/api/policies", {
                title,
                description
            })

            setMessage("Política agregada con éxito")
            setTitle('')
            setDescription('')

        } catch (err) {
            if(err.response?.status === 400){
                setMessage(err.response.data)
            } else {
            setMessage("Error al agregar política")
            console.error(err);
            }
        }
    }

    return (
        <div className="policy-form-container">
            <form className="policy-form" onSubmit={handleSubmit}>
            <h2 className="title-policy-form">Agregar política</h2>
                <input
                    className="input-form2-panel"
                    type="text"
                    placeholder="Título"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                />

                <textarea
                    className="textarea-form-panel"
                    type="text"
                    placeholder="Descripción"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    required
                />

                <button type="submit" className="button-policies-form">Guardar</button>
                <button type="submit" className="button-policies-back" onClick={() => navigate(-1)}>Volver</button>
                {message && <p>{message}</p>}
            </form>
        </div>
    )

}