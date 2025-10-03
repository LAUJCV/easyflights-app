import React from "react";
import SearchBox from '../components/SearchBox';
import ScrollToTop from '../components/ScrollToTop'
import { Categories } from '../components/Categories';
import '../styles/Main.css'
import { Recommendations } from "../components/Recommendations";
import { ProductList } from "../components/ProductList";

function Home() {
    return (
        <main className="main-container">
            <ScrollToTop/>
            <ProductList />
            <Recommendations />
        </main>
    );
}

export default Home;
