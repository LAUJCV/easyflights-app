import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from 'react-router-dom';

import '../styles/ProductForm.css'

export const ProductForm = () => {
    const [form, setForm] = useState({
        name: '',
        description: '',
        price: '',
        categoryId: '',
        features: [],
        images: []
    })

    const [category, setCategory] = useState([]);
    const [error, setError] = useState('');
    const navigate = useNavigate();
    const [features, setFeature] = useState([]);

    useEffect(() => {
        axios.get("http://localhost:8080/api/categories")
            .then((response) => {
                setCategory(response.data)
            })
            .catch((err) => {
                console.error("Error: ", err);
            })
    }, []);

    useEffect(() => {
        axios.get("http://localhost:8080/api/features")
            .then(response => {
                setFeature(response.data)
            })
            .catch(err => {
                console.log("Error al cargar las características: ", err)
            })
    }, [])

    const handleFeatureChange = (featureId) => {
        const selected = form.features.includes(featureId)
            ? form.features.filter(id => id != featureId)
            : [...form.features, featureId]

        setForm({ ...form, features: selected })
    }

    const handleChange = (e) => {
        if (e.target.name === 'images') {
            setForm({ ...form, images: Array.from(e.target.files) });
        } else if (e.target.name === 'price') {
            setForm({ ...form, price: parseFloat(e.target.value) })
        } else {
            setForm({ ...form, [e.target.name]: e.target.value });
        }
    };

    const handleSubmit = async (e) => {
            e.preventDefault();
        
            if (
                !form.name || form.name.trim() === '' ||
                !form.description || form.description.trim() === '' ||
                !form.categoryId || form.categoryId.trim() === '' ||
                !form.price || isNaN(form.price) || form.price <= 0 ||
                !Array.isArray(form.features) || form.features.length === 0 ||
                !Array.isArray(form.images) || form.images.length === 0
            ) {
                alert("Todos los campos deben ser diligenciados");
                window.scrollTo({ top: 0, behavior: "smooth" });
                return;
            }
        
            const formData = new FormData();
            formData.append('name', form.name);
            formData.append('description', form.description);
            formData.append('price', form.price);
            formData.append('categoryId', form.categoryId); // ← Mandamos solo el ID
        
            form.features.forEach((featureId) => {
                formData.append('features', featureId);
            });
        
            form.images.forEach((image) => {
                formData.append('images', image);
            });
        
            try {
                const response = await axios.post('http://localhost:8080/api/products', formData, {
                    headers: {
                        'Content-Type': 'multipart/form-data'
                    }
                });
        
                alert('¡Producto añadido exitosamente!');
                setForm({
                    name: '',
                    description: '',
                    price: '',
                    categoryId: '',
                    features: [],
                    images: []
                });
                setError('');
                window.scrollTo({ top:0, behavior: 'smooth' });
            } catch (err) {
                console.error("Error:", err);
                window.scrollTo({ top: 0, behavior: 'smooth' });
        
                if (err.response?.status === 409) {
                    setError('El nombre del producto ya existe');
                } else {
                    setError('Algo salió mal...');
                }
            }
    }

    return (
        <div className="form-wrapper-form-admin">
            <form onSubmit={handleSubmit} encType="multipart/form-data" className="form-product-admin">
                <h2 className="title-form">Agregar un nuevo producto</h2>
                {error && <p style={{ color: 'red' }}>{error}</p>}
                <div className="form-container-panel">
                    <input
                        className="input-form2-panel"
                        type="text"
                        name="name"
                        placeholder="Nombre del producto"
                        value={form.name}
                        onChange={handleChange}
                    //required
                    />

                    <textarea
                        className="textarea-form-panel"
                        type="text"
                        name="description"
                        placeholder="Descripción del producto"
                        value={form.description}
                        onChange={handleChange}
                    //required
                    />

                    <select
                        className="select-product-form"
                        name="categoryId"
                        value={form.categoryId}
                        onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
                        //required
                        >
                        <option value="">Selecciona una categoría</option>
                        {category.map((cat) => (
                            <option key={cat.id} value={cat.id} >{cat.title}</option>
                        ))}
                    </select>

                    <input
                        className="input-form2-panel"
                        type="number"
                        name="price"
                        min="0"
                        placeholder="Precio del producto en USD"
                        value={form.price}
                        onChange={handleChange}
                    //required
                    />

                    <div className="container-features-product">
                        {features.map(feature => (
                            <label key={feature.id} className="label-feature">
                                <input
                                    type="checkbox"
                                    className="checkbox-feature"
                                    checked={form.features.includes(feature.id)}
                                    onChange={() => handleFeatureChange(feature.id)}
                                />
                                {feature.icon}  {feature.name}
                            </label>
                        ))}
                    </div>

                    <input
                        className="input-form2-panel"
                        type="file"
                        name="images"
                        accept="image/*"
                        multiple
                        onChange={handleChange}
                    //required
                    />

                    <button type="submit" className="button-form-panel">Guardar</button>
                </div>
            </form>
            <div className="back-button-container">
                <button className="back-button-form" onClick={() => navigate(-1)} > ⬅ Volver</button>
            </div>
        </div>
    )
}