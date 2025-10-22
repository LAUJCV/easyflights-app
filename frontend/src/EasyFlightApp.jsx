import { Routes, Route } from 'react-router-dom';
import React from "react";
import Header from "./components/Header";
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
import { ProductReservePage } from './components/ProductReservePage';
import { ReserveConfirmPage } from './components/ReserveConfirmPage';
import { ReserveSuccessPage } from './components/ReserveSuccessPage';
import { UserReservations } from './components/UserReservations';
import { WhatsAppButton } from './components/WhatsAppButton';
import { CategoriesList } from './components/CategoriesList';
import { FeaturesList } from './components/FeaturesList';
import { EditProduct } from "./components/EditProduct";
import { EditCategory } from "./components/EditCategory";
import { EditFeature } from "./components/EditFeature";
import { PoliciesList } from './components/PoliciesList';
import { EditPolicy } from './components/EditPolicy';
import { ProtectedRoute } from "./components/ProtectedRoute";




export const EasyFlightApp = () => {
    return (
        <>
            <Header />
            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/admin" element={<ProtectedRoute requiredRole="ROLE_ADMIN"><AdminPanel /></ProtectedRoute>}/>
                <Route path="/add-product" element={<ProductForm />} />
                <Route path="/product/:id" element={<ProductDetails />} />
                <Route path="/product-list" element={<ProductListAdmin />} />
                <Route path="/register" element={<RegistryForm />} />
                <Route path='/login' element={<LoginForm />} />
                <Route path='/categories' element={<CategoryForm />} />
                <Route path='/features' element={<FeatureForm />} />
                <Route path='/favorites' element={<FavoriteProducts />} />
                <Route path='/policies' element={<PolicyForm />} />
                <Route path='/reserve-page' element={<ProductReservePage />} />
                <Route path="/reserve-page/confirm" element={<ReserveConfirmPage />} />
                <Route path="/reserve-success" element={<ReserveSuccessPage />} />
                <Route path="/my-reserves" element={<UserReservations />} />
                <Route path="/categories-list" element={<CategoriesList />} />
                <Route path="/features-list" element={<FeaturesList />} />
                <Route path="/edit-product/:id" element={<EditProduct />} />
                <Route path="/edit-category/:id" element={<EditCategory />} />
                <Route path="/edit-feature/:id" element={<EditFeature />} />
                <Route path="/edit-policy/:id" element={<EditPolicy />} />
                <Route path="/policies-list" element={<PoliciesList />} />
            </Routes>
            <WhatsAppButton />
            <Footer />
        </>
    )
}