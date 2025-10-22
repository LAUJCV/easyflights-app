import { useState, useEffect } from "react";
import axios from 'axios';
import { Link } from 'react-router-dom';
import SearchBox from "./SearchBox";
import { FaHeart, FaRegHeart } from "react-icons/fa";
import Swal from "sweetalert2";
import 'sweetalert2/dist/sweetalert2.min.css';

import '../styles/ProductList.css';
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

  // 🔒 Recuperar usuario de forma segura
  const storedUser = localStorage.getItem("user");
  let user = null;

  try {
    if (storedUser && storedUser !== "undefined" && storedUser !== "null") {
      user = JSON.parse(storedUser);
    }
  } catch (error) {
    console.warn("Error parsing user from localStorage:", error);
    localStorage.removeItem("user");
  }

  // ✅ Determinar si el usuario es ADMIN
  const isAdminUser = user?.roles?.some(r => r.authority === "ROLE_ADMIN");

  const userId = user?.id;

  // ==== CARGAR CATEGORÍAS Y PRODUCTOS ====
  useEffect(() => {
    axios.get("http://localhost:8080/api/categories")
      .then(res => setCategories(Array.isArray(res.data) ? res.data : []))
      .catch(() => setCategories([]));

    axios.get("http://localhost:8080/api/products/with-ratings")
      .then(res => {
        setOriginalProducts(res.data);
        setProducts(res.data);
      })
      .catch(() => {
        Swal.fire({
          icon: "error",
          title: "Error al cargar productos",
          text: "No fue posible obtener la lista de productos.",
          confirmButtonColor: "#2AA1BD",
          background: "#f5fcfc"
        });
      });
  }, []);

  // ==== CARGAR FAVORITOS ====
  useEffect(() => {
    if (!userId) return;
    axios.get(`http://localhost:8080/api/users/${userId}/favorites`)
      .then(res => setFavorites(res.data.map(p => p.id)))
      .catch(() => console.error("Error al cargar favoritos"));
  }, [userId]);

  const indexOfLastProduct = currentPage * productsPerPage;
  const indexOfFirstProduct = indexOfLastProduct - productsPerPage;
  const currentProducts = (filteredProducts.length > 0 ? filteredProducts : products)
    .slice(indexOfFirstProduct, indexOfLastProduct);

  const totalPages = Math.max(1, Math.ceil(products.length / productsPerPage));
  const normalize = str => str.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

  // ==== FAVORITOS ====
  const handleToggleFavorites = (productId) => {
    if (!userId) {
      Swal.fire({
        icon: "info",
        title: "Inicio de sesión requerido",
        text: "Debes iniciar sesión para marcar favoritos.",
        confirmButtonColor: "#2AA1BD",
        background: "#f5fcfc"
      });
      return;
    }

    if (isAdminUser) {
      Swal.fire({
        icon: "info",
        title: "Solo usuarios pueden marcar favoritos",
        text: "Los administradores no tienen esta función.",
        confirmButtonColor: "#2AA1BD",
        background: "#f5fcfc"
      });
      return;
    }

    const token = localStorage.getItem("token");
    if (!token) {
      Swal.fire({
        icon: "info",
        title: "Token no encontrado",
        text: "Por favor, inicia sesión nuevamente.",
        confirmButtonColor: "#2AA1BD",
        background: "#f5fcfc"
      });
      return;
    }

    const isFavorite = favorites.includes(productId);
    const method = isFavorite ? axios.delete : axios.post;
    const url = `http://localhost:8080/api/users/${userId}/favorites/${productId}`;

    method(url, {}, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then(() => {
        setFavorites(prev =>
          isFavorite ? prev.filter(id => id !== productId) : [...prev, productId]
        );
      })
      .catch((error) => {
        console.error("Error al actualizar favoritos:", error);
        Swal.fire({
          icon: "error",
          title: "Error",
          text: "No fue posible actualizar tus favoritos.",
          confirmButtonColor: "#2AA1BD"
        });
      })
  };

  // ==== BÚSQUEDA ====
  const handleSearch = async ({ origin, destination, date, finalDate }) => {
    try {
      const normalizedDest = normalize(destination || '');

      if (date && finalDate) {
        const res = await axios.get("http://localhost:8080/api/products/available", {
          params: { start: date, end: finalDate }
        });
        let available = res.data;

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
              <p>Del <b>${date}</b> al <b>${finalDate}</b></p>
              <p style="color:#187b7b"><b>${available.length}</b> producto(s) disponibles</p>
            `,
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

        setFilteredProducts(results);

        if (results.length === 0) {
          await Swal.fire({
            icon: "warning",
            title: "Sin resultados",
            text: `No se encontraron coincidencias para "${destination}".`,
            confirmButtonColor: "#2AA1BD"
          });
        }
      }

      setTimeout(() => {
        const contenedor = document.getElementById("title-products");
        if (contenedor) window.scrollTo({ top: contenedor.offsetTop, behavior: 'smooth' });
      }, 0);
    } catch (err) {
      console.error("Error al buscar productos:", err);
      Swal.fire({
        icon: "error",
        title: "Error en la búsqueda",
        text: "Ocurrió un error al procesar la búsqueda. Intenta nuevamente.",
        confirmButtonColor: "#2AA1BD"
      });
    }
  };

  // ==== FILTRO POR CATEGORÍA ====
  const handleCategoryToggle = async (categoryId) => {
    const updated = selectedCategories.includes(categoryId)
      ? selectedCategories.filter(id => id !== categoryId)
      : [...selectedCategories, categoryId];

    setSelectedCategories(updated);

    if (updated.length === 0) {
      setProducts(originalProducts);
      return;
    }

    const responses = await Promise.all(
      updated.map(id => axios.get(`http://localhost:8080/api/categories/${id}`))
    );

    const filtered = responses.flatMap(res => res.data?.products || []);
    const uniqueProducts = Array.from(
      new Map(filtered.map(p => [p?.id, p])).values()
    ).filter(Boolean);

    setProducts(uniqueProducts);
  };

  // ==== PAGINACIÓN ====
  const scrollToTop = () => {
    const contenedor = document.getElementById("products-container");
    if (contenedor) window.scrollTo({ top: contenedor.offsetTop, behavior: 'smooth' });
  };

  const goToNextPage = () => { if (currentPage < totalPages) { setCurrentPage(p => p + 1); scrollToTop(); } };
  const goToPrevPage = () => { if (currentPage > 1) { setCurrentPage(p => p - 1); scrollToTop(); } };
  const goToFirstPage = () => { setCurrentPage(1); scrollToTop(); };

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

      <p className="info-count">
        Mostrando {filteredProducts.length > 0 ? filteredProducts.length : products.length} de {originalProducts.length} productos.
      </p>

      {selectedCategories.length > 0 && (
        <button
          className="clear-filters-button"
          onClick={() => {
            setSelectedCategories([]);
            setProducts(originalProducts);
          }}
        >
          Limpiar filtros
        </button>
      )}

      <div className="title-products" id="title-products">
        <h2>Paquetes disponibles</h2>
      </div>

      <div className="product-grid">
        {currentProducts.map((product) => (
          <div key={product.id} className="product-card">
            <img src={`http://localhost:8080${product.images?.[0].url}`} alt={product.name} />

            {/* ❤️ Ocultar favoritos si es admin */}
            {!isAdminUser && (
              <div
                className="favorite-container-icon"
                onClick={() => handleToggleFavorites(product.id)}
              >
                {favorites.includes(product.id)
                  ? <FaHeart className="heart-icon filled" />
                  : <FaRegHeart className="heart-icon" />}
              </div>
            )}

            <div className="description-container">
              <h3>{product.name}</h3>
              <p>{product.description}</p>
              <p className="price">{product.price} USD</p>
              {product.averageRating > 0
                ? <p className="rating">⭐ {product.averageRating.toFixed(1)} / 5</p>
                : <p className="no-rating">Sin calificaciones</p>}
            </div>

            <div className="button-container">
              <Link to={`/product/${product.id}`} className="button-product">Ver más</Link>
            </div>
          </div>
        ))}
      </div>

      <div className="pagination-controls">
        <button onClick={goToFirstPage} disabled={currentPage === 1}>Inicio</button>
        <button onClick={goToPrevPage} disabled={currentPage === 1}>Anterior</button>
        <span>Página {currentPage} de {totalPages}</span>
        <button onClick={goToNextPage} disabled={currentPage === totalPages}>Siguiente</button>
      </div>
    </div>
  );
};
