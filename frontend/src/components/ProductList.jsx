import { useState, useEffect } from "react";
import axios from 'axios';
import { Link } from 'react-router-dom';
import SearchBox from "./SearchBox";
import { FaHeart, FaRegHeart } from "react-icons/fa";
import Swal from "sweetalert2";
import 'sweetalert2/dist/sweetalert2.min.css';

import '../styles/ProductList.css'
import { Categories } from "./Categories";

export const ProductList = () => {
    const [products, setProducts] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [categories, setCategories] = useState([]);
    const [selectedCategories, setSelectedCategories] = useState([]);
    const [originalProducts, setOriginalProducts] = useState([]);
    const [filteredProducts, setFilteredProducts] = useState([]);
    const [favorites, setFavorites] = useState([]);

    const productsPerPage = 10;

    const user = JSON.parse(localStorage.getItem("user"));
    const userId = user?.id;


    useEffect(() => {
        // Cargar categorías
        axios.get("http://localhost:8080/api/categories")
            .then((response) => {

                if (Array.isArray(response.data)) {
                    setCategories(response.data);
                    console.log("Categorías cargadas: ", response.data);
                } else {
                    console.error("Categorías NO es un array:", response.data);
                    setCategories([]);
                }
            })
            .catch((err) => {
                console.log("Error al cargar las categorías");
                setCategories([]);
            });

        // Cargar todos los productos (cuando no hay filtro)
        axios.get("http://localhost:8080/api/products/with-ratings")
            .then((response) => {
                setOriginalProducts(response.data);
                setProducts(response.data);
            })
            .catch((err) => {
                console.error("Error al cargar los productos:", err);
            });
    }, []);

    useEffect(() => {
        // Cargar los favoritos
        axios.get(`http://localhost:8080/api/users/${userId}/favorites`)
            .then((res) => {
                const favIds = res.data.map(p => p.id);
                setFavorites(favIds)
            })
            .catch(err => console.error("Error al cargar los favoritos", err))
    }, [userId])

    const indexOfLastProduct = currentPage * productsPerPage;
    const indexOfFirstProduct = indexOfLastProduct - productsPerPage;
    const currentProducts = (filteredProducts.length > 0 ? filteredProducts : products).slice(indexOfFirstProduct, indexOfLastProduct);

    const totalPages = Math.max(1, Math.ceil(products.length / productsPerPage));
    const normalize = (str) =>
        str.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

    const handleToggleFavorites = (productId) => {
        const isFavorite = favorites.includes(productId);

        if (isFavorite) {
            axios.delete(`http://localhost:8080/api/users/${userId}/favorites/${productId}`)
                .then(() => {
                    setFavorites(prev => prev.filter(id => id !== productId));
                })
                .catch(err => console.error("Error al quitar favorito", err));
        } else {
            axios.post(`http://localhost:8080/api/users/${userId}/favorites/${productId}`)
                .then(() => {
                    setFavorites(prev => [...prev, productId])
                })
                .catch(err => console.error("Error al añadir el producto a favorito", err))
        }
    }

    const handleSearch = async ({ origin, destination, date, finalDate }) => {
        try {
            // Normalizar destino para comparar en modo local
            const normalizedDest = normalize(destination || '');

            if (date && finalDate) {
                // Buscar disponibles en el backend
                const res = await axios.get("http://localhost:8080/api/products/available", {
                    params: {
                        start: date,
                        end: finalDate
                    }
                });

                let available = res.data;

                // Si también se ingresó destino, filtrar dentro de los disponibles
                if (destination) {
                    available = available.filter(product => {
                        const name = normalize(product.name || '');
                        const description = normalize(product.description || '');
                        return name.includes(normalizedDest) || description.includes(normalizedDest);
                    });
                }

                setFilteredProducts(available);

                if (available.length === 0) {
                    await Swal.fire({
                        icon: "warning",
                        title: "Sin coincidencias",
                        text: `No hay productos disponibles del ${date} al ${finalDate}.`,
                        confirmButtonText: "Entendido",
                        confirmButtonColor: "#2AA1BD",
                        background: "#f5fcfc"
                    });
                } else {
                    await Swal.fire({
                        icon: "success",
                        title: "Disponibilidad encontrada",
                        html: `
        <p style="margin:6px 0 0">Del <b>${date}</b> al <b>${finalDate}</b></p>
        <p style="margin:4px 0 0;color:#187b7b"><b>${available.length}</b> producto(s) disponibles</p>
      `,
                        confirmButtonText: "Ver resultados",
                        confirmButtonColor: "#2AA1BD",
                        background: "#f5fcfc"
                    });
                }


            } else {
                const results = products.filter(product => {
                    const name = normalize(product.name || '');
                    const description = normalize(product.description || '');
                    return name.includes(normalizedDest) || description.includes(normalizedDest);
                });

                if (results.length === 0) {
                    alert("No se encontraron resultados para: " + origin + " - " + destination);
                }

                setFilteredProducts(results);
            }

            // Scroll automático hacia la lista
            setTimeout(() => {
                const contenedor = document.getElementById("title-products");
                if (contenedor) {
                    window.scrollTo({ top: contenedor.offsetTop, behavior: 'smooth' });
                }
            }, 0);
        } catch (err) {
            console.error("Error al buscar productos disponibles:", err);
            alert("Hubo un error al buscar productos disponibles");
        }
    };


    const handleCategoryToggle = async (categoryId) => {
        const alreadySelected = selectedCategories.includes(categoryId);
        const updated = alreadySelected
            ? selectedCategories.filter(id => id !== categoryId)
            : [...selectedCategories, categoryId]

        setSelectedCategories(updated);

        if (updated.length === 0) {
            setProducts(originalProducts);
            return;
        }

        const validIds = updated.filter(id => id !== undefined && id !== null

        )
        console.log("IDs seleccionados:", validIds);
        const responses = await Promise.all(
            validIds.map(id => axios.get(`http://localhost:8080/api/categories/by-category/${id}`))
        )

        const filtered = responses.flatMap(res => res.data.products);

        const uniqueProducts = Array.from(new Map(filtered.map(p => [p.id, p])).values());
        setProducts(uniqueProducts);
    }

    const goToNextPage = () => {
        if (currentPage < totalPages) {
            setCurrentPage((prevPage) => {
                // Ejecuta scroll luego de que se actualiza el estado
                setTimeout(() => {
                    const contenedor = document.getElementById("products-container");
                    if (contenedor) {
                        window.scrollTo({ top: contenedor.offsetTop, behavior: 'smooth' });
                    }
                }, 0);
                return prevPage + 1;
            });
        }
    }

    const goToPrevPage = () => {
        if (currentPage > 1) {
            setCurrentPage((nextPage) => {
                setTimeout(() => {
                    const contenedor = document.getElementById("products-container");
                    if (contenedor) {
                        window.scrollTo({ top: contenedor.offsetTop, behavior: 'smooth' });
                    }
                }, 0);
                return nextPage - 1;
            });
        }
    }

    const goToFirstPage = () => {
        setCurrentPage(() => {
            setTimeout(() => {
                const contenedor = document.getElementById("products-container");
                if (contenedor) {
                    window.scrollTo({ top: contenedor.offsetTop, behavior: 'smooth' });
                }
            }, 0)
            return 1;
        });
    }

    return (
        <div className="products-container" id="products-container">
            <div className="searchbox-wrapper">
                <SearchBox onSearch={handleSearch} />
            </div>
            <Categories
                categories={categories}
                selectedCategories={selectedCategories}
                onToggle={handleCategoryToggle}
            />
            <p>
                Mostrando {filteredProducts.length > 0 ? filteredProducts.length : products.length} productos
                de {originalProducts.length} en total.
            </p>
            {selectedCategories.length > 0 && (
                <button
                    className="clear-filters-button"
                    onClick={() => {
                        setSelectedCategories([]);
                        setProducts(originalProducts);
                    }}
                > Limpiar Filtros</button>
            )}
            <div className="title-products" id="title-products">
                <h2>Paquetes disponibles</h2>
            </div>
            <div className="product-grid">
                {currentProducts.map((product) => (
                    <div key={product.id} className="product-card">
                        <img src={`http://localhost:8080${product.images?.[0].url}`} alt={product.name} />
                        <div className="favorite-container-icon" onClick={() => handleToggleFavorites(product.id)}>
                            {favorites.includes(product.id) ? (
                                <FaHeart style={{ color: " #187b7b" }} className="heart-icon" />
                            ) : (
                                <FaRegHeart style={{ color: " #187b7b" }} className="heart-icon" />
                            )}
                        </div>
                        <div className="description-container">
                            <h3>{product.name}</h3>
                            <p>{product.description}</p>
                            <p>{product.price} USD</p>
                            {product.averageRating > 0 ? (
                                <p>⭐{product.averageRating.toFixed(1)} / 5</p>
                            ) : (
                                <p className="no-rating">Sin calificaciones</p>
                            )}
                        </div>
                        <div className="button-container">
                            <Link to={`/product/${product.id}`} className="button">
                                <button type="button" className="button-product"> Info </button>
                            </Link>
                        </div>
                    </div>
                ))}
            </div>
            <div className="pagination-controls">
                <button onClick={goToFirstPage} disabled={currentPage === 1}>Inicio</button>
                <button onClick={goToPrevPage} disabled={currentPage === 1} >Anterior</button>
                <span className="span-pagination">Página {currentPage} de {totalPages}</span>
                <button onClick={goToNextPage} disabled={currentPage === totalPages} >Siguiente</button>
            </div>
        </div>
    )
}