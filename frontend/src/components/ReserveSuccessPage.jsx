import { useLocation, Link } from "react-router-dom";

export const ReserveSuccessPage = () => {
    const { state } = useLocation();
    const { userFirstName, userLastName, userEmail } = state || {};

    if (!state) {
        return (
            <div className="reserve-wrap">
                <div className="reserve-card">
                    <h2>No hay información de reserva</h2>
                    <Link to="/" className="reserve-btn">
                        Volver al inicio
                    </Link>
                </div>
            </div>
        );
    }

    const {
        reservationId, productId, startDate, endDate, status, userId
    } = state;

    return (
        <div className="reserve-wrap">
            <div className="reserve-card" style={{ maxWidth: 560, margin: "0 auto", textAlign: "center" }}>
                <h2 className="reserve-title">¡Reserva creada con éxito!</h2>
                <p className="reserve-sub">{state.message || "Tu reserva quedó registrada."}</p>

                <div className="reserve-summary" style={{ marginTop: 12, textAlign: "left" }}>
                    <div><strong>Reserva #</strong> {reservationId}</div>
                    <div><strong>Producto:</strong> #{productId}</div>
                    <div><strong>Usuario:</strong> {userFirstName && userLastName
                        ? `${userFirstName} ${userLastName}`
                        : `#${userId}`}</div>
                    {userEmail ? <div><strong>Email:</strong> {userEmail}</div> : null}

                    <div><strong>Rango:</strong> {startDate} → {endDate}</div>
                    <div><strong>Estado:</strong> {status}</div>
                </div>

                <div className="reserve-actions" style={{ justifyContent: "center", marginTop: 16 }}>
                    <Link to={`/product/${productId}`} className="reserve-btn">Volver al producto</Link>
                    <Link to={`/`} className="reserve-btn" style={{ marginLeft: 8 }}>Ir al inicio</Link>
                </div>
            </div>
        </div>
    );
};
