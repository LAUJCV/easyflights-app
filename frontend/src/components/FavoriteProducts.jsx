import axios from "axios";
import { useEffect, useState } from "react"
import { Link, useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import '../styles/FavoriteProducts.css'

export const FavoriteProducts = () => {
    const [favorites, setFavorites] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');


    const storedUser = localStorage.getItem("user");
    const user = storedUser ? JSON.parse(storedUser) : null;

    const userId = user?.id;
    const token = localStorage.getItem("token");

    const navigate = useNavigate();

    useEffect(() => {
        if (!userId || !token) {
            setError("Debes iniciar sesión para ver tus favoritos");
            setLoading(false);
            return;
        }

        axios.get(`http://localhost:8080/api/users/${userId}/favorites`, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        })
            .then((res) => {
                setFavorites(res.data);
                setLoading(false);
            })
            .catch((err) => {
                console.error("Error al obtener los favoritos:", err);
                if (err.response?.status === 403) {
                    Swal.fire({
                        icon: "warning",
                        title: "Sesión expirada",
                        text: "Vuelve a iniciar sesión para acceder a tus favoritos.",
                        confirmButtonColor: "#2AA1BD",
                    });
                }
                setError("Error al obtener los favoritos");
                setLoading(false);
            });
    }, [userId, token]);

    const handleRemoveFavorite = async (productId) => {
        try {
            await axios.delete(`http://localhost:8080/api/users/${userId}/favorites/${productId}`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            setFavorites((prev) => prev.filter(p => p.id !== productId));
        } catch (err) {
            console.error("Error al quitar el producto de favoritos:", err);
            Swal.fire({
                icon: "error",
                title: "Error",
                text: "No fue posible quitar el producto de tus favoritos.",
                confirmButtonColor: "#2AA1BD",
            });
        }
    };

    if (loading)
        return <p style={{ marginTop: '130px', fontSize: '110%', minHeight: '90vh' }}>Cargando favoritos...</p>;

    if (error)
        return <p style={{ marginTop: '130px', fontSize: '150%', minHeight: '90vh', color: 'red' }}>{error}</p>;

    return (
        <div className="favorites-container">
            <h2 className="title-favorites">Tus productos favoritos</h2>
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
                                <Link to={`/product/${product.id}`} className="button-product">
                                    Info
                                </Link>
                                <button
                                    className="remove-button-favorites"
                                    onClick={() => handleRemoveFavorite(product.id)}
                                >
                                    Quitar
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
            <button
                className='button-details'
                onClick={() => navigate('/')}
                style={{ float: 'right' }}
            >
                ⬅ Volver
            </button>
        </div>
    );
};
