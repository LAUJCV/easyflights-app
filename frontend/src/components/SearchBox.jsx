import React, { useState } from "react";
import Swal from "sweetalert2";
import "sweetalert2/dist/sweetalert2.min.css";
import "../styles/SearchBox.css";

function SearchBox({ onSearch }) {
  const [origin, setOrigin] = useState("");
  const [destination, setDestination] = useState("");
  const [date, setDate] = useState("");
  const [finalDate, setFinalDate] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!origin || !destination || !date || !finalDate) {
      Swal.fire({
        icon: "warning",
        title: "Campos incompletos",
        text: "Por favor, completa todos los campos antes de buscar.",
        confirmButtonColor: "#2AA1BD",
        background: "#f5fcfc",
      });
      return;
    }

    if (new Date(finalDate) < new Date(date)) {
      Swal.fire({
        icon: "error",
        title: "Fechas inválidas",
        text: "La fecha final no puede ser anterior a la fecha de inicio.",
        confirmButtonColor: "#2AA1BD",
        background: "#f5fcfc",
      });
      return;
    }

    onSearch({ origin, destination, date, finalDate });
  };

  const handleClear = () => {
    setOrigin("");
    setDestination("");
    setDate("");
    setFinalDate("");
  };

  return (
    <section className="search-box-container">
      <h2 className="title-searchbox">Buscar vuelos</h2>
      <p className="paragraph-searchbox">
        Ingresa origen, destino y rango de fechas para encontrar las mejores opciones
      </p>

      <form onSubmit={handleSubmit} className="search-bar">
        <div className="input-wrapper">
          <label>Origen</label>
          <input
            type="text"
            list="origins"
            placeholder="Ciudad de origen..."
            value={origin}
            onChange={(e) => setOrigin(e.target.value)}
          />
          <datalist id="origins">
            <option value="Río de Janeiro" />
            <option value="Venecia" />
            <option value="Cancún" />
            <option value="Tokio" />
            <option value="Bogotá" />
            <option value="Santa Marta" />
            <option value="Cartagena" />
            <option value="Medellín" />
            <option value="San Andrés" />
            <option value="Pereira" />
            <option value="Cali" />
          </datalist>
        </div>

        <div className="input-wrapper">
          <label>Destino</label>
          <input
            type="text"
            list="destinations"
            placeholder="Ciudad de destino..."
            value={destination}
            onChange={(e) => setDestination(e.target.value)}
          />
          <datalist id="destinations">
            <option value="Río de Janeiro" />
            <option value="Venecia" />
            <option value="Cancún" />
            <option value="Tokio" />
            <option value="Bogotá" />
            <option value="Santa Marta" />
            <option value="Cartagena" />
            <option value="Medellín" />
            <option value="San Andrés" />
            <option value="Pereira" />
            <option value="Cali" />
            <option value="Madrid" />
          </datalist>
        </div>

        <div className="input-wrapper">
          <label>Fecha inicio</label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </div>

        <div className="input-wrapper">
          <label>Fecha final</label>
          <input
            type="date"
            value={finalDate}
            onChange={(e) => setFinalDate(e.target.value)}
          />
        </div>

        <button type="submit" className="search-button">
          Buscar
        </button>
        <button type="button" onClick={handleClear} className="clean-button">
          Limpiar
        </button>
      </form>
    </section>
  );
}

export default SearchBox;
