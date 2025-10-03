import { Routes, Route } from 'react-router-dom';
import React from "react";
import  Header  from "./components/Header";
import Home from "./pages/Home";
import { AdminPanel } from './components/AdminPanel';
import { ProductForm } from './components/ProductForm';
import { ProductDetails } from './components/ProductDetails';
import { Footer } from './components/Footer';
import { ProductListAdmin } from './components/ProductListAdmin';
import { RegistryForm } from './components/RegistryForm';
import { LoginForm } from './components/LoginForm';
import { CategoryForm } from './components/CategoryForm';
import { FeatureForm } from './components/FeatureForm';
import { FavoriteProducts } from './components/FavoriteProducts';
import { PolicyForm } from './components/PolicyForm';
import CategoryDelete from './components/CategoryDelete';
import { ProductReservePage } from './components/ProductReservePage';
import { ReserveConfirmPage } from './components/ReserveConfirmPage';
import { ReserveSuccessPage } from './components/ReserveSuccessPage';
import { UserReservations } from './components/UserReservations';
import { WhatsAppButton } from './components/WhatsAppButton';



export const EasyFlightApp = () => {
    return (
        <>
        <Header/>
        <Routes>
            <Route path="/" element={<Home/>}/>
            <Route path="/admin" element={<AdminPanel/>}/>
            <Route path="/add-product" element={<ProductForm/>}/>
            <Route path="/product/:id" element={<ProductDetails/>}/>
            <Route path="/product-list" element={<ProductListAdmin/>}/>
            <Route path="/register" element={<RegistryForm/>}/>
            <Route path='/login' element={<LoginForm/>}/>
            <Route path='/categories' element={<CategoryForm/>}/>
            <Route path='/features' element={<FeatureForm/>}/>
            <Route path='/favorites' element={<FavoriteProducts/>}/>
            <Route path='/policies' element={<PolicyForm/>}/>
            <Route path='/delete-category' element={<CategoryDelete/>}/>
            <Route path='/reserve-page' element={<ProductReservePage/>}/>
            <Route path="/reserve-page/confirm" element={<ReserveConfirmPage/>} />
            <Route path="/reserve-success" element={<ReserveSuccessPage/>} />
            <Route path="/my-reserves" element={<UserReservations/>} />
        </Routes>
        <WhatsAppButton/>
        <Footer/>
        </>
    )
}