// components/ProductSearchBar.jsx
import { useState } from "react";
import DatePicker from "react-datepicker";
import { es } from "date-fns/locale";
import "react-datepicker/dist/react-datepicker.css";

export const ProductSearchBar = ({ onSearch }) => {
  const [range, setRange] = useState([null, null]);
  const [start, end] = range;

  return (
    <div className="psb">
      <DatePicker
        selectsRange
        startDate={start}
        endDate={end}
        onChange={setRange}
        minDate={new Date()}
        placeholderText="Selecciona rango de fechas"
        locale={es}
      />
      <button
        className="psb-btn"
        onClick={() => {
          if (!start || !end) return;
          onSearch({
            start: start.toISOString().slice(0,10),
            end: end.toISOString().slice(0,10)
          });
        }}
      >
        Buscar disponibilidad
      </button>
    </div>
  );
}
