// ProductReservePage.jsx
import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import axios from "axios";
import { es } from "date-fns/locale";
import '../styles/ProductReservePage.css'

export const ProductReservePage = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [searchParams] = useSearchParams();
    const [notes, setNotes] = useState("");
    const [passengers, setPassengers] = useState("");

    // recibe productId desde state o desde query param
    const productId = useMemo(() => {
        return location.state?.productId || searchParams.get("productId");
    }, [location.state, searchParams]);

    const [range, setRange] = useState([null, null]); // [start, end]
    const [startDate, endDate] = range;

    const [reservedDates, setReservedDates] = useState([]); // para excluir en calendario
    const [availability, setAvailability] = useState(null); // {available, blockedDays, message}
    const [loading, setLoading] = useState(false);
    const [msg, setMsg] = useState("");

    // 1) Carga días ya ocupados para el calendario (los que guardas como ReservationDate)
    useEffect(() => {
        if (!productId) return;
        axios.get(`http://localhost:8080/api/products/${productId}/reserved-dates`)
            .then(res => {
                const dates = res.data.map(d => new Date(d));
                setReservedDates(dates);
            })
            .catch(() => setReservedDates([]));
    }, [productId]);

    // Verifica disponibilidad del RANGO con tu endpoint nuevo
    useEffect(() => {
        const check = async () => {
            if (!productId || !startDate || !endDate) return;
            if (endDate < startDate) {
                setAvailability({ available: false, blockedDays: [], message: "Rango de fechas inválido" });
                return;
            }
            try {
                setLoading(true);
                const s = startDate.toISOString().slice(0, 10);
                const e = endDate.toISOString().slice(0, 10);
                const { data } = await axios.get(
                    `http://localhost:8080/api/availability/product/${productId}`,
                    { params: { startDate: s, endDate: e } }
                );
                setAvailability(data);
                setMsg(data?.message || "");
            } catch {
                setAvailability(null);
                setMsg("No se pudo verificar la disponibilidad");
            } finally {
                setLoading(false);
            }
        };
        check();
    }, [productId, startDate, endDate]);

    const onContinue = () => {
        const s = startDate?.toISOString().slice(0, 10);
        const e = endDate?.toISOString().slice(0, 10);
        navigate(`/reserve-page/confirm?productId=${productId}&start=${s}&end=${e}`, {
            state: { notes, passengers }
        });
    };

    if (!productId) {
        return <p style={{ color: 'red' }}>No se recibió el producto. Vuelve al detalle y presiona “Reservar”.</p>;
    }

    return (
        <div className="reserve-wrap">
            <div className="reserve-header">
                <h2 className="reserve-title">Reserva</h2>
                <p className="reserve-sub">Selecciona el rango de fechas</p>
            </div>

            <div className="reserve-grid">
                {/* Columna izquierda: Calendario */}
                <div className="reserve-calendar reserve-card">
                    <DatePicker
                        selected={startDate}
                        onChange={(update) => setRange(update)}
                        startDate={startDate}
                        endDate={endDate}
                        minDate={new Date()}
                        selectsRange
                        inline
                        locale={es}
                        excludeDates={reservedDates}
                    />
                </div>
                <div className="reserve-optional">
                    <div className="reserve-notes">
                        <label className="form-label">Comentarios (opcional)</label>
                        <textarea
                            value={notes}
                            onChange={e => setNotes(e.target.value)}
                        />
                    </div>
                    <div className="reserve-passengers">
                        <label className="form-label">Pasajeros (opcional)</label>
                        <input
                            type="number"
                            min="1"
                            value={passengers}
                            onChange={e => setPassengers(e.target.value)}
                        />
                    </div>
                </div>

                {/* Columna derecha: Formulario / Estado */}
                <div className="reserve-panel">
                    <div className="reserve-card">
                        {/* Imprimir rango */}
                        <div className="reserve-field">
                            <label className="reserve-label">Fecha inicio</label>
                            <input
                                className="reserve-input"
                                value={startDate ? startDate.toISOString().slice(0, 10) : ""}
                                readOnly
                            />
                        </div>

                        <div className="reserve-field">
                            <label className="reserve-label">Fecha fin</label>
                            <input
                                className="reserve-input"
                                value={endDate ? endDate.toISOString().slice(0, 10) : ""}
                                readOnly
                            />
                        </div>

                        {/* Mensajes */}
                        <div>
                            {loading && <p className="reserve-msg">Verificando disponibilidad…</p>}
                            {!loading && msg && (
                                <p className={`reserve-msg ${availability?.available ? "ok" : "err"}`}>
                                    {msg}
                                </p>
                            )}
                        </div>

                        {/* Acciones */}
                        <div className="reserve-actions">
                            <button
                                className="reserve-btn"
                                disabled={!availability || !availability.available}
                                onClick={onContinue}
                            >
                                Continuar
                            </button>
                        </div>
                    </div>
                </div>
            </div>
            <p className="reserve-foot">Tu selección se guardará al confirmar.</p>
        </div>

    );
}
