import React, { useState } from "react";
import '../styles/SearchBox.css'

function SearchBox({ onSearch }) {

    const [origin, setOrigin] = useState('')
    const [destination, setDestination] = useState('')
    const [date, setDate] = useState('')
    const [finalDate, setFinalDate] = useState('')



    const handleOriginChange = (e) => {
        setOrigin(e.target.value);
    }

    const handleDestinationChange = (e) => {
        setDestination(e.target.value);
    }

    const handleDateChange = (e) => {
        setDate(e.target.value);
    }

    const handleFinalDateChange = (e) => {
        setFinalDate(e.target.value);
    }

    const handleSubmit = (e) => {
        e.preventDefault()
        if (!origin || !destination || !date || !finalDate) {
            alert('Por favor completar todos los campos')
            return
        }
        onSearch({origin, destination, date, finalDate})
    };
    

    const handleButton = (e) => {
        setOrigin('')
        setDestination('')
        setDate('')
        setFinalDate('')
    }

    return (
        <section className="search-box-container">
            <form onSubmit={handleSubmit}>
                <h2 className="title-searchbox">Buscar vuelos</h2>
                <p className="paragraph-searchbox">Ingresa origen, destino y rango de fecha para encontrar las mejores opciones</p>
                <div className="search-container">
                    <label className="flights-label" htmlFor="origin-input">Origen</label>
                    <input
                        id="origin-input"
                        list="origins"
                        className="origin-input"
                        type="text"
                        placeholder="Ingrese ciudad de origen..."
                        value={origin}
                        onChange={handleOriginChange}
                        aria-label="Origin"
                    />
                    <datalist id="origins" >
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

                    <label className="flights-label" htmlFor="destination-input">Destino</label>
                    <input
                        id="destination-input"
                        list="destination"
                        className="destination-input"
                        type="text"
                        placeholder="Ingrese ciudad de destino..."
                        value={destination}
                        onChange={handleDestinationChange}
                        aria-label="Destination"
                    />
                    <datalist id="destination" >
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

                    <label className="date-label" htmlFor="date-input">Fecha inicio</label>
                    <input
                        id="date-input"
                        className="date-input"
                        type="date"
                        value={date}
                        onChange={handleDateChange}
                        aria-label="Initial Date"
                    />

                    <label className="date-label" htmlFor="date-final-input">Fecha final</label>
                    <input
                        id="date-final-input"
                        className="date-final-input"
                        type="date"
                        value={finalDate}
                        onChange={handleFinalDateChange}
                        aria-label="Final date"
                    />
                    <div className="div-buttons">
                        <button className="search-button" type="submit"  >Buscar </button>
                        <button className="clean-button" onClick={handleButton} type="button" >Limpiar </button>
                    </div>
                </div>

            </form>
        </section>

    )
}

export default SearchBox;

