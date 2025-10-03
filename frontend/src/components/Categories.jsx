import '../styles/Categories.css'

export const Categories = ({ categories, selectedCategories, onToggle}) => {

    return (
        <section className="categories-section">
            <div className="title-container-categories">
                <h2>Filtrar por categorías</h2>
            </div>
            <div className="categories-grid">
               {(categories ?? []).map((category) => (
                    <label key={category.id} className="category-card">
                        <input 
                        type="checkbox"
                        checked = {selectedCategories.includes(category.id)}
                        onChange={() => onToggle(category.id)}
                         />
                        <h3>{category.title}</h3>
                        <p>{category.description}</p>
                        <span className="category-icon" role="img" aria-label={category.title}>
                            <img src={`http://localhost:8080${category.image?.url}`}alt="image-category" className="image-categories"/>
                        </span>
                    </label>
                ))}
            </div>
        </section>
    )
}