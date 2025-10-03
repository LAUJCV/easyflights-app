import React from "react"
import '../styles/Footer.css'
import instagram from '../assets/instagram.png'
import linkedin from '../assets/linkedin.png'
import whastapp from '../assets/whatsapp.png'


export const Footer = () => {
    return (
        <footer className="footer">
            <div className="footer-content">
                <div className="logo-and-firm">
                <img src="/logo.png" alt="EasyFlight Logo" className="logo-footer"/>
                <div className="firm">
                <p>&copy; {new Date().getFullYear()} EasyFlight. Todos los derechos reservados.</p>
                </div>
                </div>
                <div className="media-box">
                    <img src={whastapp} alt="whastapp" />
                    <img src={instagram} alt="instagram" />
                    <img src={linkedin} alt="linkedin" />
                </div>
            </div>
        </footer>
    )
}