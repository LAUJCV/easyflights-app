import axios from "axios";
import { useState } from "react"
import StarRatings from 'react-star-ratings';

import "../styles/ReviewForm.css"

export const ReviewForm = ({ productId, userId, onReviewSubmitted }) => {
    const [rating, setRating] = useState(0);
    const [comment, setComment] = useState("");

    const handleRatingChange = (newRating) => {
        setRating(newRating);
    }

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!rating) return alert("Por favor selecciona una puntuación");

        try {
            await axios.post(`http://localhost:8080/api/reviews/${productId}/user/${userId}`, {
                rating,
                comment
            });

            setRating(0);
            setComment("");
            onReviewSubmitted(); // para recargar reseñas

        } catch (err) {
            console.error("Error al enviar reseña: ", err);
        }
    };

    return (
        <div className=" reviews-container">
            <form className="reviews-form" onSubmit={handleSubmit}>
                <h3>Tu reseña</h3>
                <StarRatings
                    rating={rating}
                    starRatedColor="gold"
                    starHoverColor="gold"
                    changeRating={handleRatingChange}
                    numberOfStars={5}
                    name='rating'
                    starDimension="30px"
                    starSpacing="5px"
                />
                <textarea
                    placeholder="Escribe un comentario (opcional)"
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    className="textarea-review"
                />
                <button type="submit" className="button-submit-review">Enviar reseña</button>

            </form>
        </div>
    )
}