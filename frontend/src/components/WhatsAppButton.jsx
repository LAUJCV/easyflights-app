import { FaWhatsapp } from "react-icons/fa";
import Swal from "sweetalert2";
import "../styles/WhatsAppButton.css";

export const WhatsAppButton = ({ phone = "573105622108", message = "¡Hola! Quiero más información." }) => {
    const handleClick = () => {
        const url = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;

        try {
            window.open(url, "_blank");
            Swal.fire({ icon: "success", title: "Redirigiendo a WhatsApp" });
        } catch (err) {
            Swal.fire({ icon: "error", title: "No se pudo abrir WhatsApp", text: "Verifica tu conexión o número." });
        }

        Swal.fire({
            icon: "success",
            title: "¡Listo!",
            text: "Se abrió WhatsApp. Envía tu mensaje al proveedor 🚀",
            confirmButtonColor: "#25D366"
        });
    };

    return (
        <button className="whatsapp-btn" onClick={handleClick}>
            <FaWhatsapp size={28} />
        </button>
    );
};
