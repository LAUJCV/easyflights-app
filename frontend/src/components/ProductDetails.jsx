import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import axios from 'axios';
import "react-datepicker/dist/react-datepicker.css";
import { ShareModal } from './ShareModal';
import StarRatings from "react-star-ratings";
import { ReviewForm } from "./ReviewForm";
import Swal from "sweetalert2";
import 'sweetalert2/dist/sweetalert2.min.css';



import '../styles/ProductDetails.css'

export const ProductDetails = () => {

    const [showGallery, setShowGallery] = useState(false);
    const { id } = useParams(); //Extrae el id de la url
    const navigate = useNavigate()
    const [product, setProduct] = useState(null);
    const [selectedDate, setSelectedDate] = useState(null);
    const [reservedDates, setReservedDates] = useState([]);
    const [error, setError] = useState(null);
    const [message, setMessage] = useState('');
    const [policies, setPolicies] = useState([]);
    const [showShareModal, setShowShareModal] = useState(false);
    const [reviews, setReviews] = useState([]);
    const [averageRating, setAverageRating] = useState(0);
    const [canReview, setCanReview] = useState(false);
    const [hasReserved, setHasReserved] = useState(false);

    const userStorage = JSON.parse(localStorage.getItem('user'));


    const handleAddDate = () => {
        if (!selectedDate) {
            setMessage("⚠️ Selecciona una fecha primero")
            return;
        }

        const formattedDate = selectedDate.toISOString().split("T")[0];

        axios.post(`http://localhost:8080/api/products/${id}/reserved-dates`, {
            date: formattedDate,
            userId: userStorage.id
        })
            .then((response) => {
                setMessage("✅ Fecha agregada exitosamente");
                setReservedDates(prev => [...prev, selectedDate]);
                setSelectedDate(null);
                setHasReserved(true);
                window.location.reload();
            })
            .catch((err) => {
                console.log(err);
                if (err.response && err.response.data && err.response.data.message) {
                    setMessage("⚠️ " + err.response.data.message);
                } else {
                    setMessage("⚠️ Ocurrió un error al intentar reservar la fecha");
                }
            });
    }


    const loadReservedDates = () => {
        axios.get(`http://localhost:8080/api/products/${id}/reserved-dates`)
            .then(res => {
                setReservedDates(res.data.map(date => new Date(date)))
                setError(null)
            })
            .catch(() =>
                setError("No se pudieron cargar las fechas. Intenta nuevamente")
            )
    }

    useEffect(() => {
        axios.get(`http://localhost:8080/api/products/${id}`)
            .then((res) => setProduct(res.data))
            .catch((err) => console.error("Error: " + err))

        axios.get("http://localhost:8080/api/policies")
            .then((res) => setPolicies(res.data))
            .catch((err) => console.error("Error al cargar las polìticas", err))

        axios.get(`http://localhost:8080/api/reviews/product/${id}`)
            .then(res => {
                setReviews(res.data)
                if (res.data.length > 0) {
                    const total = res.data.reduce((sum, r) => sum + r.rating, 0)
                    setAverageRating(total / res.data.length)
                }

            })

        loadReservedDates();

    }, [id])


    const handleReserveClick = async () => {
        const user = JSON.parse(localStorage.getItem("user") || "null");
      
        if (!user) {
          const res = await Swal.fire({
            title: "Inicio de sesión requerido",
            text: "Para continuar con la reserva debes iniciar sesión. Si no tienes cuenta, podrás registrarte allí.",
            icon: "info",
            confirmButtonText: "Ir a iniciar sesión",
            cancelButtonText: "Cancelar",
            showCancelButton: true,
            reverseButtons: true,
            confirmButtonColor: "#2AA1BD", 
            cancelButtonColor: "#b4dddd",
            background: "#f5fcfc",
          });
      
          if (res.isConfirmed) {
            navigate(`/login?next=/reserve-page&productId=${id}`);
          }
          return; 
        }
      
        navigate("/reserve-page", { state: { productId: id, productName: product?.name } });
      };


    useEffect(() => {
        if (userStorage && product?.id) {
            axios.get(`http://localhost:8080/api/products/has-reserved`, {
                params: {
                    userId: userStorage.id,
                    productId: product.id
                }
            }).then(response => {
                setCanReview(response.data);  // true o false
                setHasReserved(response.data); 
            }).catch(err => {
                console.error("Error al verificar la reserva", err)
            })
        }
    }, [userStorage, product])

    if (!product) return <p>Cargando producto...</p>



    return (
        <div className='product-details'>
            <header className='detail-header'>
                <h1 className='title-description'>{product.name}</h1>
                <button className='button-details' onClick={() => navigate(-1)} style={{ float: 'right' }}> ⬅ Volver </button>
            </header>

            <div className='product-body'>
                <p>{product.description}</p>
                <p><strong>Precio: </strong>{product.price} USD</p>
                <div className='image-gallery'>
                    {product.images?.[0] && (
                        <div className='principal-image'>
                            <img
                                src={`http://localhost:8080${product.images[0].url}`}
                                alt="Principal"
                            />
                        </div>
                    )}
                    <div className='image-grid'>
                        {product.images?.slice(1, 5).map((img, index) => (
                            <img
                                key={index}
                                src={`http://localhost:8080${img.url}`}
                                alt={`Image ${index + 2}`}
                                style={
                                    {
                                        objectFit: 'cover',
                                        marginTop: '5px'
                                    }
                                }
                            >
                            </img>
                        ))}
                    </div>
                </div>
            </div>
            <div className='button-more'>
                <button className="button-more" onClick={() => setShowGallery(true)} style={{ marginTop: '20px', textAlign: 'right' }}> Ver más </button>
            </div>

            {showGallery && (
                <div className='modal-overlay'>
                    <div className='modal-container'>
                        <h3>Galería de imágenes</h3>
                        <div className='modal-grid'>
                            {product.images?.map((img, index) => (
                                <img key={index} src={`http://localhost:8080${img.url}`} alt={`Imagen ${index + 1}`} />
                            ))}
                        </div>
                        <div className='close-button-container'>
                            <button onClick={() => setShowGallery(false)} className='close-button'>Cerrar</button>
                        </div>
                    </div>
                </div>
            )}
            {product.features && product.features.length > 0 && (
                <div className='features-section'>
                    <h4 className='title-features'>Características</h4>
                    <ul className='list-features'>
                        {product.features.map((feature => (
                            <li key={feature.id}>
                                <span className='span-feature-icon'>{feature.icon}</span> {feature.name}
                            </li>
                        )))}
                    </ul>
                </div>
            )}
            {/* ==== Sección de reserva ==== */}
            <div className="reservation-section">
                <h4 className="reservation-title">Reserva Ahora</h4>
                <div className="reservation-actions">
                    <button className="btn-reserve" disabled={hasReserved} onClick={handleReserveClick}>
                        Reservar
                    </button>
                </div>

                {hasReserved && reservedDates.length > 0 && (
                    <p className="text-reserved">
                        Ya reservaste este producto para el día{" "}
                        <strong>{new Date(reservedDates[0]).toLocaleDateString()}</strong>
                    </p>
                )}

                {error && (
                    <div className="error-container-dates">
                        <p style={{ color: "red" }}>{error}</p>
                        <button onClick={loadReservedDates} className="retry-button">
                            Reintentar
                        </button>
                    </div>
                )}
            </div>

            <div className='policy-section'>
                {policies.length > 0 ? (
                    <div className='policies-block'>
                        <h4 className='title-policies-product'>Políticas del producto</h4>
                        <ul className='policies-columns'>
                            {policies.map((policy, index) => (
                                <li className='policie-item' key={index}>
                                    <h5 className='police-title-product' >{policy.title}</h5>
                                    <p>{policy.description}</p>
                                </li>
                            ))}
                        </ul>
                    </div>
                ) : (
                    <p className='no-policies-msg' >No hay políticas disponibles para este producto</p>
                )}
            </div>
            <div className='rating-section'>
                <div className='summaty-review'>
                    <h4>Valoraciones de usuarios</h4>
                    <StarRatings
                        rating={averageRating}
                        starRatedColor="#ffd700"
                        numberOfStars={5}
                        name='rating'
                        starDimension="30px"
                        starSpacing="5px"
                    />
                    <p>{averageRating.toFixed(1)} estrellas · {reviews.length} reseñas</p>
                    <div>
                        {reviews.map((review, index) => (
                            <div className='review-card' key={index}>
                                <strong>{review.user?.firstName + '' + review.user?.lastName}</strong> · <small>{review.date}</small>
                                <StarRatings
                                    rating={review.rating}
                                    starRatedColor="#ffd700"
                                    numberOfStars={5}
                                    name='rating'
                                    starDimension="30px"
                                    starSpacing="5px"
                                />
                                <p>{review.comment}</p>
                            </div>
                        ))}
                    </div>
                    {userStorage && !userStorage.isAdmin && canReview && (
                        <ReviewForm
                            productId={product.id}
                            userId={userStorage.id}
                            onReviewSubmitted={() => {
                                axios.get(`http://localhost:8080/api/reviews/product/${id}`)
                                    .then(res => {
                                        setReviews(res.data);
                                        const total = res.data.reduce((sum, r) => sum + r.rating, 0);
                                        setAverageRating(total / res.data.length);
                                    });
                            }}
                        />
                    )}
                </div>
            </div>
            <div className='share-section'>
                <button onClick={() => setShowShareModal(true)} className='button-share'> Compartir </button>
                <ShareModal show={showShareModal} onClose={() => setShowShareModal(false)} product={product} />
            </div>
        </div>
    )
}
