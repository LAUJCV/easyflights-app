import React from 'react';
import { Link } from 'react-router-dom';
import '../styles/Header.css'

function Header() {

    const userStorage = JSON.parse(localStorage.getItem('user'));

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
                            userStorage.isAdmin ? (
                                <div className='user-info'>
                                    <div className='avatar'>
                                        {userStorage.firstName?.charAt(0)}{userStorage.lastName?.charAt(0)}
                                        <span>{userStorage.firstName}</span>
                                        <Link to={'/admin'}>
                                            <button className='header-admin-button'>
                                                Admin Panel
                                            </button>
                                        </Link>
                                        <button
                                            className='header-admin-button'
                                            onClick={() => {
                                                localStorage.removeItem('user');
                                                window.location.reload();
                                            }}>
                                            Cerrar Sesión
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <div>
                                    <div className='avatar'>
                                        {userStorage.firstName?.charAt(0)}{userStorage.lastName?.charAt(0)}
                                        <span>{userStorage.firstName}</span>
                                        <button
                                            className='header-admin-button'
                                            onClick={() => {
                                                localStorage.removeItem('user');
                                                window.location.reload();
                                            }}>
                                            Cerrar Sesión
                                        </button>
                                    </div>
                                </div>
                            )
                        )}

                    </div>

                    <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNavAltMarkup" aria-controls="navbarNavAltMarkup" aria-expanded="false" aria-label="Toggle navigation">
                        <span className="navbar-toggler-icon"></span>
                    </button>
                    <div className="collapse navbar-collapse" id="navbarNavAltMarkup">
                        {!userStorage || userStorage.isAdmin ? (
                            <div className="navbar-nav">
                                <a className="nav-link" aria-current="page" href="/">Vuelos</a>
                                <a className="nav-link" href='#'>Ofertas</a>
                                <a className="nav-link" href="#">Contacto</a>
                            </div>
                        ) : (
                        <div className="navbar-nav">
                            <a className="nav-link" aria-current="page" href="/">Vuelos</a>
                            <a className="nav-link" href='#'>Ofertas</a>
                            <a className="nav-link" href="/favorites">Favoritos</a>
                            <a className="nav-link" href="/my-reserves">Mis Reservas</a>
                            <a className="nav-link" href="#">Contacto</a>
                        </div>
                        )}
                    </div>
                </div>
            </nav>
        </div>
    )
}

export default Header;
