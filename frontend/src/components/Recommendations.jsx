import React from "react";
import '../styles/Recommendations.css'
import cancun from'../assets/cancun.jpg'
import nueva_york from '../assets/nueva-york.jpg'
import estambul from'../assets/estambul.jpg'

export const Recommendations = () => {
    const recommendations = [
        {
            id: 1,
            title: "Bogotá, Colombia ------------> Cancún, México",
            time: "3h 35min",
            price: "200 USD",
            image: cancun,
        },
        {
            id: 2,
            title: "Bogotá, Colombia ------------> Nueva York, Estados Unidos",
            time: "6h 5min",
            price: "350 USD",
            image: nueva_york,
        },
        {
            id: 3,
            title: "Bogotá, Colombia ------------> Estambul, Turquía",
            time: "16h 20min",
            price: "1.100 USD",
            image: estambul,
        },
    ]

    return (
        <section className="recommendation-container">
            <div className="recommendation-title">
                <h2> Recomendaciones </h2>
            </div>
            <div className="recommendation-grid">
                {recommendations.map((recommendation) => (
                    <div key={recommendation.id} className="recommendation-card">
                        <span className="image-container">
                            <img src={recommendation.image} alt="recommmendation-image" className="image" />
                        </span>
                        <div className="information-section">
                            <h3>{recommendation.title}</h3>
                            <h4>{recommendation.time}</h4>
                            <p>{recommendation.price}</p>
                        </div>
                    </div>
                ))}

            </div>

        </section>
    )
}