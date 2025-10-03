import { useNavigate, useSearchParams } from "react-router-dom";
import "../styles/ProductReservePage.css";
import { useMemo, useState } from "react";
import axios from "axios";

export const ReserveConfirmPage = () => {
    const [params] = useSearchParams();
    const navigate = useNavigate();

    const productId = params.get("productId");
    const start = params.get("start");
    const end = params.get("end");
    const user = JSON.parse(localStorage.getItem("user") || "null");

    const [saving, setSaving] = useState(false);
    const [errMsg, setErrMsg] = useState("");

    const canConfirm = useMemo(
        () => !!(productId && start && end && user),
        [productId, start, end, user]
    );

    const onBack = () => navigate("/reserve-page", { state: { productId } });

    const onConfirm = async () => {
        try {
            setSaving(true);
            setErrMsg("");

            // Llamada al backend
            const { data } = await axios.post(
                "http://localhost:8080/api/reservations",
                {
                    productId: Number(productId),
                    userId: user.id,
                    startDate: start,
                    endDate: end,
                }
            );

            // Mandamos la info al success con `state`
            navigate(`/reserve-success?productId=${productId}&start=${start}&end=${end}`, {
                state: {
                    ...data,                        
                    userFirstName: user?.firstName, 
                    userLastName: user?.lastName,  
                    userEmail: user?.email      
                }
            });
        } catch (e) {
            const msg =
                e?.response?.data?.message ||
                e?.response?.data?.error ||
                "No se pudo crear la reserva.";
            setErrMsg(msg);
        } finally {
            setSaving(false);
        }
    };

    if (!canConfirm) {
        return (
            <div className="reserve-wrap">
                <div className="reserve-card">
                    <p className="reserve-msg err">Faltan datos para confirmar la reserva.</p>
                    <button className="reserve-btn" onClick={onBack}>
                        Volver
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="reserve-wrap">
            <div className="reserve-card" style={{ maxWidth: 640, margin: "0 auto" }}>
                <h2 className="reserve-title" style={{ marginBottom: 6 }}>
                    Confirmar reserva
                </h2>
                <p className="reserve-sub" style={{ marginBottom: 18 }}>
                    Revisa y confirma tus datos
                </p>

                <div className="reserve-summary" style={{ marginBottom: 12 }}>
                    <div>
                        <strong>Nombre:</strong> {user?.firstName}
                    </div>
                    <div>
                        <strong>Apellido:</strong> {user?.lastName}
                    </div>
                    <div>
                        <strong>Email:</strong> {user?.email}
                    </div>
                    <div>
                        <strong>Producto:</strong> #{productId}
                    </div>
                    <div>
                        <strong>Rango:</strong> {start} → {end}
                    </div>
                </div>

                <div className="reserve-actions">
                    <button className="reserve-btn" onClick={onBack}>
                        Volver
                    </button>
                    <button className="reserve-btn" onClick={onConfirm}>
                        Confirmar
                    </button>
                </div>
            </div>
        </div>
    );
};
