import { useEffect, useState } from "react";
import axios from "axios";
import '../styles/UserReservations.css'

export const UserReservations = () => {
  const [reservations, setReservations] = useState([]);

  const storedUser = localStorage.getItem("user");
  const user = storedUser ? JSON.parse(storedUser) : null;

  useEffect(() => {
    if (user) {
      const token = localStorage.getItem("token");

      axios.get(`http://localhost:8080/api/reservations/user/${user.id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
        .then(res => setReservations(res.data))
        .catch(err => console.error("Error al cargar reservas:", err));
    }
  }, [user]);


  if (!user) {
    return <p style={{ color: "red" }}>Debes iniciar sesión para ver tu historial.</p>;
  }

  return (
    <div className="reserve-wrap">
      <h2 className="reserve-title">Mis reservas</h2>
      {reservations.length === 0 ? (
        <p>No tienes reservas registradas.</p>
      ) : (
        <ul className="reserve-list">
          {reservations.map(r => (
            <li key={r.reservationId} className="reserve-card">
              <p><strong>Id:</strong> #{r.productId}</p>
              <p><strong>Producto:</strong> {r.productName}</p>
              <p><strong>Desde:</strong> {r.startDate}</p>
              <p><strong>Hasta:</strong> {r.endDate}</p>
              <p><strong>Estado:</strong> {r.status}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
