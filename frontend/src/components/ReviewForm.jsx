import axios from "axios";
import { useState } from "react";
import StarRatings from "react-star-ratings";
import "../styles/ReviewForm.css";

export const ReviewForm = ({ productId, userId, onReviewSubmitted }) => {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleRatingChange = (newRating) => {
    setRating(newRating);
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (!rating) {
      setError("Por favor selecciona una puntuación");
      return;
    }

    try {
      setLoading(true);
      await axios.post(
        `http://localhost:8080/api/reviews/${productId}/user/${userId}`,
        { rating, comment }
      );

      setRating(0);
      setComment("");
      setMessage("✅ ¡Reseña enviada con éxito!");
      if (onReviewSubmitted) onReviewSubmitted();
    } catch (err) {
      console.error("Error al enviar reseña: ", err);
      if (err.response?.status === 400) {
        setError("⚠️ Debes completar todos los campos requeridos.");
      } else if (err.response?.status === 409) {
        setError("⚠️ Ya has dejado una reseña para este producto.");
      } else {
        setError("❌ Ocurrió un error al enviar la reseña.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="reviews-container">
      <form className="reviews-form" onSubmit={handleSubmit}>
        <h3>Tu reseña</h3>

        {message && <p className="review-message success">{message}</p>}
        {error && <p className="review-message error">{error}</p>}

        <div className="rating-section">
          <label className="rating-label">Tu puntuación:</label>
          <StarRatings
            rating={rating}
            starRatedColor="gold"
            starHoverColor="gold"
            changeRating={handleRatingChange}
            numberOfStars={5}
            name="rating"
            starDimension="30px"
            starSpacing="5px"
          />
        </div>

        <div className="comment-section">
          <label htmlFor="comment">Comentario (opcional)</label>
          <textarea
            id="comment"
            placeholder="Escribe un comentario..."
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            className="textarea-review"
          />
        </div>

        <button
          type="submit"
          className="button-submit-review"
          disabled={loading}
        >
          {loading ? "Enviando..." : "Enviar reseña"}
        </button>
      </form>
    </div>
  );
};
