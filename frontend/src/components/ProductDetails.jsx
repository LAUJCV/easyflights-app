import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import StarRatings from "react-star-ratings";
import Swal from "sweetalert2";
import { ShareModal } from './ShareModal';
import { ReviewForm } from "./ReviewForm";
import 'sweetalert2/dist/sweetalert2.min.css';
import '../styles/ProductDetails.css';

export const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [reservedDates, setReservedDates] = useState([]);
  const [policies, setPolicies] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [averageRating, setAverageRating] = useState(0);
  const [hasReserved, setHasReserved] = useState(false);
  const [canReview, setCanReview] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });
  const [showGallery, setShowGallery] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);

  const userStorage = JSON.parse(localStorage.getItem('user'));

  // ==============================
  // CARGA INICIAL
  // ==============================
  useEffect(() => {
    const fetchData = async () => {
      try {
        // --- Peticiones paralelas con manejo individual ---
        const [productRes, policiesRes, reviewsRes, datesRes] = await Promise.allSettled([
          axios.get(`http://localhost:8080/api/products/${id}`),
          axios.get("http://localhost:8080/api/policies"),
          axios.get(`http://localhost:8080/api/reviews/product/${id}`),
          axios.get(`http://localhost:8080/api/products/${id}/reserved-dates`)
        ]);
  
        // --- PRODUCTO ---
        if (productRes.status === "fulfilled") {
          setProduct(productRes.value.data);
        } else {
          console.warn("Error al cargar producto:", productRes.reason);
          setMessage({ type: "error", text: "No se pudo cargar el producto" });
        }
  
        // --- POLÍTICAS ---
        if (policiesRes.status === "fulfilled") {
          setPolicies(policiesRes.value.data);
        }
  
        // --- RESEÑAS ---
        if (reviewsRes.status === "fulfilled") {
          const data = reviewsRes.value.data;
          const reviewsData = Array.isArray(data) ? data : [];
          setReviews(reviewsData);
  
          if (reviewsData.length > 0) {
            const total = reviewsData.reduce((sum, r) => sum + (r.rating || 0), 0);
            setAverageRating(total / reviewsData.length);
          } else {
            setAverageRating(0);
          }
        } else {
          console.warn("No hay reseñas o error al obtenerlas");
          setReviews([]);
          setAverageRating(0);
        }
  
        // --- FECHAS RESERVADAS ---
        if (datesRes.status === "fulfilled") {
          const data = datesRes.value.data;
          const parsedDates = Array.isArray(data) ? data.map(date => new Date(date)) : [];
          setReservedDates(parsedDates);
        } else {
          setReservedDates([]);
        }
  
      } catch (err) {
        console.error("Error al cargar datos:", err);
        setMessage({ type: "error", text: "Error al cargar información del producto" });
      }
    };
  
    fetchData();
  }, [id]);
  
  // ==============================
  // MANEJO DE RESERVA
  // ==============================
  const handleReserveClick = async () => {
    const user = JSON.parse(localStorage.getItem("user") || "null");

    if (!user) {
      const res = await Swal.fire({
        title: "Inicio de sesión requerido",
        text: "Para continuar con la reserva debes iniciar sesión.",
        icon: "info",
        confirmButtonText: "Iniciar sesión",
        cancelButtonText: "Cancelar",
        showCancelButton: true,
        reverseButtons: true,
        confirmButtonColor: "#2AA1BD",
        cancelButtonColor: "#b4dddd",
      });
      if (res.isConfirmed) navigate(`/login?next=/reserve-page&productId=${id}`);
      return;
    }

    try {
      await axios.post(`http://localhost:8080/api/products/${id}/reserved-dates`, {
        userId: user.id,
        date: new Date().toISOString().split("T")[0]
      });

      setHasReserved(true);
      setMessage({ type: "success", text: "Reserva creada exitosamente ✅" });
    } catch (err) {
      setMessage({
        type: "error",
        text: err.response?.data?.message || "Error al realizar la reserva"
      });
    }
  };

  // ==============================
  // CARGA CONDICIONAL
  // ==============================
  if (!product) return <p className="loading">Cargando producto...</p>;

  // ==============================
  // RENDER
  // ==============================
  return (
    <div className="product-details">
      <header className="detail-header">
        <h1 className="title-description">{product.name}</h1>
        <button className="button-details" onClick={() => navigate(-1)}>⬅ Volver</button>
      </header>

      {message.text && (
        <p className={`message-banner ${message.type}`}>{message.text}</p>
      )}

      <div className="product-body">
        <p>{product.description}</p>
        <p><strong>Precio:</strong> {product.price} USD</p>

        {/* ==== Galería ==== */}
        {product.images?.length > 0 && (
          <div className="image-gallery">
            <div className="principal-image">
              <img
                src={`http://localhost:8080${product.images[0]?.url}`}
                alt="Principal"
              />
            </div>
            <div className="image-grid">
              {product.images.slice(1, 5).map((img, i) => (
                img?.url && (
                  <img
                    key={i}
                    src={`http://localhost:8080${img.url}`}
                    alt={`Imagen ${i + 2}`}
                  />
                )
              ))}
            </div>
          </div>
        )}

        {showGallery && (
          <div className="modal-overlay">
            <div className="modal-container">
              <h3>Galería completa</h3>
              <div className="modal-grid">
                {product.images?.map((img, i) => (
                  img?.url && (
                    <img key={i} src={`http://localhost:8080${img.url}`} alt={`Imagen ${i + 1}`} />
                  )
                ))}
              </div>
              <div className="close-button-container">
                <button onClick={() => setShowGallery(false)} className="close-button">Cerrar</button>
              </div>
            </div>
          </div>
        )}

        <div className="button-more">
          <button onClick={() => setShowGallery(true)}>Ver más</button>
        </div>

        {/* ==== Características ==== */}
        {product.features?.length > 0 && (
          <div className="features-section">
            <h4 className="title-features">Características</h4>
            <ul className="list-features">
              {product.features.map((f) => (
                <li key={f.id}><span>{f.icon}</span> {f.name}</li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* ==== Reserva ==== */}
      <div className="reservation-section">
        <h4 className="reservation-title">Reserva Ahora</h4>
        <div className="reservation-actions">
          <button className="btn-reserve" disabled={hasReserved} onClick={handleReserveClick}>
            {hasReserved ? "Ya reservado" : "Reservar"}
          </button>
        </div>

        {hasReserved && reservedDates.length > 0 && (
          <p className="text-reserved">
            Ya reservaste este producto para el día{" "}
            <strong>{new Date(reservedDates[0]).toLocaleDateString()}</strong>
          </p>
        )}
      </div>

      {/* ==== Políticas ==== */}
      <div className="policy-section">
        {policies.length > 0 ? (
          <div className="policies-block">
            <h4 className="title-policies-product">Políticas del producto</h4>
            <ul className="policies-columns">
              {policies.map((p, i) => (
                <li key={i} className="policie-item">
                  <h5>{p.title}</h5>
                  <p>{p.description}</p>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <p className="no-policies-msg">No hay políticas disponibles</p>
        )}
      </div>

      {/* ==== Reseñas ==== */}
      <div className="rating-section">
        <div className="summaty-review">
          <h4>Valoraciones de usuarios</h4>
          <StarRatings
            rating={averageRating}
            starRatedColor="#ffd700"
            numberOfStars={5}
            name="rating"
            starDimension="30px"
            starSpacing="5px"
          />
          <p>{averageRating.toFixed(1)} estrellas · {reviews.length} reseñas</p>

          {reviews.map((r, i) => (
            <div key={i} className="review-card">
              <strong>{r.user?.firstName} {r.user?.lastName}</strong> · <small>{r.date}</small>
              <StarRatings
                rating={r.rating}
                starRatedColor="#ffd700"
                numberOfStars={5}
                name="rating"
                starDimension="20px"
                starSpacing="4px"
              />
              <p>{r.comment}</p>
            </div>
          ))}

          {userStorage && !userStorage.isAdmin && canReview && (
            <ReviewForm
              productId={product.id}
              userId={userStorage.id}
              onReviewSubmitted={() => {
                axios.get(`http://localhost:8080/api/reviews/product/${id}`).then(res => {
                  setReviews(res.data);
                  const total = res.data.reduce((sum, r) => sum + r.rating, 0);
                  setAverageRating(total / res.data.length);
                });
              }}
            />
          )}
        </div>
      </div>

      {/* ==== Compartir ==== */}
      <div className="share-section">
        <button onClick={() => setShowShareModal(true)} className="button-share">Compartir</button>
        <ShareModal show={showShareModal} onClose={() => setShowShareModal(false)} product={product} />
      </div>
    </div>
  );
};
