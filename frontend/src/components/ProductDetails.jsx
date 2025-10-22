import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import StarRatings from "react-star-ratings";
import Swal from "sweetalert2";
import { ShareModal } from './ShareModal';
import { ReviewForm } from "./ReviewForm";
import * as FaIcons from "react-icons/fa";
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
  const [selectedDate, setSelectedDate] = useState("");
  const [existingReservation, setExistingReservation] = useState(null);

  const storedUser = localStorage.getItem("user");
  const userStorage = storedUser && storedUser !== "undefined" ? JSON.parse(storedUser) : null;
  const isAdminUser = userStorage?.roles?.some(r => r.authority === "ROLE_ADMIN");

  const formatDate = (value) => {
    if (!value) return "";
    const [y, m, d] = String(value).split("T")[0].split("-");
    return `${d.padStart(2, "0")}/${m.padStart(2, "0")}/${y}`;
  };

  // ==============================
// CARGA INICIAL DE DATOS
// ==============================
useEffect(() => {
  const fetchData = async () => {
    try {
      const [productRes, policiesRes, reviewsRes, datesRes] = await Promise.allSettled([
        axios.get(`http://localhost:8080/api/products/${id}`),
        axios.get("http://localhost:8080/api/policies"),
        axios.get(`http://localhost:8080/api/reviews/product/${id}`),
        axios.get(`http://localhost:8080/api/products/${id}/reserved-dates`)
      ]);

      if (productRes.status === "fulfilled") setProduct(productRes.value.data);
      if (policiesRes.status === "fulfilled") setPolicies(policiesRes.value.data);

      if (reviewsRes.status === "fulfilled") {
        const data = reviewsRes.value.data || [];
        setReviews(data);
        setAverageRating(data.length ? data.reduce((sum, r) => sum + (r.rating || 0), 0) / data.length : 0);
      }

      if (datesRes.status === "fulfilled") {
        const data = datesRes.value.data || [];
        const parsedDates = Array.isArray(data) ? data.map(date => new Date(date)) : [];
        setReservedDates(parsedDates);
      }

      // Verificar si el usuario ya tiene reserva vigente
      if (userStorage) {
        const token = localStorage.getItem("token");
        const res = await axios.get(`http://localhost:8080/api/reservations/user/${userStorage.id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        const existing = res.data.find(r => r.productId === Number(id) && new Date(r.endDate) >= new Date());
        if (existing) {
          setExistingReservation(existing);
          setHasReserved(true);
        }

        // habilitar reseñas si el usuario tiene reserva confirmada
        const canLeaveReview = res.data.some(r =>
          r.productId === Number(id) && r.status === "CONFIRMED"
        );
        setCanReview(canLeaveReview);
      }

    } catch (err) {
      console.error("Error al cargar datos:", err);
      setMessage({ type: "error", text: "Error al cargar información del producto" });
    }
  };

  fetchData();
}, [id, userStorage]);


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

    if (!selectedDate) {
      Swal.fire({
        title: "Selecciona una fecha",
        text: "Debes elegir una fecha antes de reservar.",
        icon: "warning",
        confirmButtonColor: "#2AA1BD",
      });
      return;
    }

    try {
      const token = localStorage.getItem("token");
      const date = new Date(selectedDate);
      const formattedDate = date.toISOString().split("T")[0];

      const response = await axios.post(
        "http://localhost:8080/api/reservations",
        {
          productId: Number(id),
          userId: user.id,
          startDate: formattedDate,
          endDate: formattedDate,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      const data = response.data;

      // Caso: ya tiene una reserva existente
      if (data.message === "YA_TIENE_RESERVA") {
        setHasReserved(true);
        setExistingReservation(data);
        Swal.fire({
          icon: "info",
          title: "Reserva existente",
          html: `Ya tienes una reserva activa para este producto:<br>
                <b>${formatDate(data.startDate)}</b> hasta <b>${formatDate(data.endDate)}</b>.`,
          confirmButtonColor: "#2AA1BD",
          background: "#f5fcfc",
        });
        return;
      }

      // Caso: reserva nueva creada
      if (response.status === 201) {
        setHasReserved(true);
        setReservedDates([formattedDate]);
        Swal.fire({
          title: "¡Reserva confirmada!",
          text: `Has reservado el producto para el día ${formatDate(formattedDate)}`,
          icon: "success",
          confirmButtonColor: "#2AA1BD",
        });
      }
    } catch (err) {
      console.error("Error al crear reserva:", err);

      let errorMessage = "Error al realizar la reserva. Por favor intenta nuevamente.";

      if (err.response?.data) {
        if (typeof err.response.data === "string") errorMessage = err.response.data;
        else if (err.response.data.message) errorMessage = err.response.data.message;
        else if (err.response.data.details) errorMessage = err.response.data.details;
      }

      Swal.fire({
        title: "Aviso",
        text: errorMessage,
        icon: "warning",
        confirmButtonColor: "#2AA1BD",
      });
    }
  };

  // ==============================
  // RENDER
  // ==============================
  if (!product) return <p className="loading">Cargando producto...</p>;

  return (
    <div className="product-details">
      <header className="detail-header">
        <h1 className="title-description">{product.name}</h1>
        <button className="button-details" onClick={() => navigate(-1)}>⬅ Volver</button>
      </header>

      {/* === Mensaje informativo === */}
      {existingReservation && (
        <div className="existing-reservation-banner">
          Tienes una reserva para este producto del{" "}
          <b>{formatDate(existingReservation.startDate)}</b> al{" "}
          <b>{formatDate(existingReservation.endDate)}</b>.
        </div>
      )}

      <div className="product-body">
        <p>{product.description}</p>
        <p><strong>Precio:</strong> {product.price} USD</p>

        {/* ==== Galería ==== */}
        {product.images?.length > 0 && (
          <div className="image-gallery">
            <div className="principal-image">
              <img src={`http://localhost:8080${product.images[0]?.url}`} alt="Principal" />
            </div>
            <div className="image-grid">
              {product.images.slice(1, 5).map((img, i) =>
                img?.url && <img key={i} src={`http://localhost:8080${img.url}`} alt={`Imagen ${i + 2}`} />
              )}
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
              {product.features.map((f) => {
                const IconComponent = FaIcons[f.icon];
                return (
                  <li key={f.id}>
                    {IconComponent ? (
                      <IconComponent className="feature-icon" />
                    ) : (
                      <span className="feature-icon">{f.icon}</span>
                    )}
                    {f.name}
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </div>

      {/* ==== Reserva ==== */}
      <div className="reservation-section">
        <h4 className="reservation-title">Reserva Ahora</h4>
        <div className="reservation-actions">
          {isAdminUser ? (
            <div className="admin-reserve-disabled">
              <p>Los administradores no pueden realizar reservas.</p>
            </div>
          ) : (
            !hasReserved ? (
              <>
                <label htmlFor="reservation-date" className="label-date">Selecciona una fecha:</label>
                <input
                  id="reservation-date"
                  type="date"
                  className="input-date"
                  min={new Date().toISOString().split("T")[0]}
                  onChange={(e) => setSelectedDate(e.target.value)}
                />
                <button className="btn-reserve" onClick={handleReserveClick}>
                  Reservar
                </button>
              </>
            ) : (
              <button className="btn-reserve" disabled>
                {existingReservation
                  ? `Ya reservado para el día ${formatDate(existingReservation.startDate)}`
                  : "Ya reservado"}
              </button>
            )
          )}
        </div>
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

        {userStorage && !isAdminUser && canReview && (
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

      {/* ==== Compartir ==== */}
      <div className="share-section">
        <button onClick={() => setShowShareModal(true)} className="button-share">Compartir</button>
        <ShareModal show={showShareModal} onClose={() => setShowShareModal(false)} product={product} />
      </div>
    </div>
  );
};
