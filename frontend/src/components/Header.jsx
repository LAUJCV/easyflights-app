import React from 'react';
import { Link } from 'react-router-dom';
import '../styles/Header.css';

function Header() {

  const user = localStorage.getItem("user");
  const userStorage = user && user !== "undefined" ? JSON.parse(user) : null;

  // ✅ Detectar si el usuario tiene el rol ADMIN (según el token guardado)
  const isAdmin = userStorage?.roles?.some(r => r.authority === "ROLE_ADMIN");

  return (
    <div className='header-container'>
      <nav className="navbar navbar-expand-lg bg-body-tertiary position-relative">
        <div className="container-fluid navbar-custom">
          <div className="container-navbar-brand" href="/">
            <a href="/" className="navbar-brand">
              <img src="/logo.png" alt='Logo' width={130} height={120} />
            </a>
          </div>

          <div className="container-login">
            <Link to="/" />
            {!userStorage ? (
              <>
                <Link to="/register">
                  <button type="button" className="btn btn-outline-info">Crear cuenta</button>
                </Link>
                <Link to="/login">
                  <button type="button" className="btn btn-outline-info">Iniciar sesión</button>
                </Link>
              </>
            ) : (
              <div className='user-info'>
                <div className='avatar'>
                  {userStorage.firstName?.charAt(0)}{userStorage.lastName?.charAt(0)}
                  <span>{userStorage.firstName}</span>

                  {/* Botones visibles según el rol */}
                  {isAdmin ? (
                    <Link to={'/admin'}>
                      <button className='header-admin-button'>
                        Admin Panel
                      </button>
                    </Link>
                  ) : null}
                  <Link to={'/login'}>
                    <button
                      className='header-admin-button'
                      onClick={() => {
                        localStorage.removeItem('user');
                        localStorage.removeItem('token');
                      }}>
                      Cerrar Sesión
                    </button>
                  </Link>
                </div>
              </div>
            )}
          </div>

          <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNavAltMarkup" aria-controls="navbarNavAltMarkup" aria-expanded="false" aria-label="Toggle navigation">
            <span className="navbar-toggler-icon"></span>
          </button>

          <div className="collapse navbar-collapse" id="navbarNavAltMarkup">
            {/*Menú según el rol */}
            {!userStorage ? (
              <div className="navbar-nav">
                <a className="nav-link" aria-current="page" href="/">Vuelos</a>
                <a className="nav-link" href="#">Ofertas</a>
                <a className="nav-link" href="#">Contacto</a>
              </div>
            ) : isAdmin ? (
              <div className="navbar-nav">
                <a className="nav-link" href="/">Vuelos</a>
                <a className="nav-link" href='/'>Ofertas</a>
                <a className="nav-link" href="/">Contacto</a>
              </div>
            ) : (
              <div className="navbar-nav">
                <a className="nav-link" aria-current="page" href="/">Vuelos</a>
                <a className="nav-link" href='/'>Ofertas</a>
                <a className="nav-link" href="/favorites">Favoritos</a>
                <a className="nav-link" href="/my-reserves">Mis Reservas</a>
                <a className="nav-link" href="/">Contacto</a>
              </div>
            )}
          </div>
        </div>
      </nav>
    </div>
  );
}

export default Header;
