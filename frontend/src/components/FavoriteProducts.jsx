import axios from "axios";
import { useEffect, useState } from "react"
import { Link, useNavigate } from "react-router-dom";

import '../styles/FavoriteProducts.css'


export const FavoriteProducts = () => {
    const [favorites, setFavorites] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const user = JSON.parse(localStorage.getItem("user"));
    const userId = user?.id;

    const navigate = useNavigate();

    useEffect(() => {
        if (!userId) {
            setError("Debes iniciar sesión para ver tus favoritos")
            setLoading(false);
            return;
        }

        axios.get(`http://localhost:8080/api/users/${userId}/favorites`)
            .then((res) => {
                setFavorites(res.data)
                setLoading(false);
            })
            .catch((err) => {
                setError("Error al obtener los favoritos")
                setLoading(false);
            })
    }, [userId])

    const handleRemoveFavorite = async(productId) => {
        try{
            await axios.delete(`http://localhost:8080/api/users/${userId}/favorites/${productId}`)
            setFavorites(favorites.filter(p => p.id !== productId));
        } catch (err){
            console.error("Error al quitar el producto de favoritos", err);
        }
    }

    if (loading) return <p style={{ marginTop: '130px', fontSize: '110%', minHeight: '90vh' }}>Cargando favoritos...</p>
    if (error) return <p style={{ marginTop: '130px', fontSize: '150%', minHeight: '90vh', color: 'red' }}>{error}</p>


    return (
        <div className="favorites-container">
            {error && <p>{error}</p>}
            <h2 className="title-favorites">🩵 Tus productos favoritos</h2>
            {favorites.length === 0 ? (
                <p>No tienes favoritos aún</p>
            ) : (
                <div className="product-grid-favorites">
                    {favorites.map((product) => (
                        <div key={product.id} className="product-card">
                            <img src={`http://localhost:8080${product.images?.[0].url}`} alt={product.name} />
                            <div className="description-container">
                                <h3>{product.name}</h3>
                                <p>{product.description}</p>
                                <p>{product.price} USD</p>
                            </div>
                            <div className="button-container">
                                <Link to={`/product/${product.id}`} className="button">
                                    <button type="button" className="button-product"> Info </button>
                                </Link>
                                <button 
                                className="remove-button-favorites" 
                                onClick={() => handleRemoveFavorite(product.id)}>
                                    ❌ Quitar
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
               <button className='button-details' onClick={() => navigate('/')} style={{ float: 'right' }}> ⬅ Volver </button>
        </div>

    )

}