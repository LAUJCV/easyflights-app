import { useNavigate } from 'react-router-dom'
import { useState, useEffect } from 'react';
import '../styles/AdminPanel.css'
import axios from 'axios';

export const AdminPanel = () => {

    const [isMobile, setIsMobile] = useState(false);
    const [title, setTitle] = useState('')
    const [description, setDescription] = useState('')
    const [message, setMessage] = useState('')



    const navigate = useNavigate();

    useEffect(() => {
        const screenWidth = window.innerWidth;
        setIsMobile(screenWidth < 768)
    }, [])

    if (isMobile) {
        return (
            <div className='error-message-mobile'>
                <h4>Este módulo no está disponible para dispositivos móviles</h4>
            </div>
        )
    }

    return (
        <div className='admin-panel'>
            <h1>Panel de Administrador</h1>
            <table className='table-admin-panel'>
                <thead>
                    <th>Función</th>
                    <th>Acción</th>
                </thead>
                <tbody>
                    <tr>
                        <td>Agregar Producto </td>
                        <td className='button-table'><button onClick={() => navigate('/add-product')} className='button-admin'>Agregar</button></td>
                    </tr>
                    <tr>
                        <td>Listar Productos</td>
                        <td className='button-table'><button onClick={() => navigate('/product-list')} className='button-admin'>Listar</button></td>
                    </tr>
                    <tr>
                        <td>Crear Categorías</td>
                        <td className='button-table'> <button onClick={() => navigate('/categories')} className='button-admin'>Crear</button></td>
                    </tr>
                    <tr>
                        <td>Listar Categorías</td>
                        <td className='button-table'> <button onClick={() => navigate('/categories-list')} className='button-admin'>Listar</button></td>
                    </tr>
                    <tr>
                        <td>Crear Características</td>
                        <td className='button-table'> <button onClick={() => navigate('/features')} className='button-admin'>Crear</button></td>
                    </tr>
                    <tr>
                        <td>Listar Características</td>
                        <td className='button-table'> <button onClick={() => navigate('/features-list')} className='button-admin'>Listar</button></td>
                    </tr>
                    <tr>
                        <td>Crear Políticas</td>
                        <td className='button-table'> <button onClick={() => navigate('/policies')} className='button-admin'>Crear</button></td>
                    </tr>
                    <tr>
                        <td>Listar Políticas</td>
                        <td className='button-table'> <button onClick={() => navigate('/policies-list')} className='button-admin'>Listar</button></td>
                    </tr>
                </tbody>
            </table>

            <button className="back-button-form" onClick={() => navigate('/')} style={{ float: 'right' }}> ⬅ Volver</button>


        </div>
    )
}
