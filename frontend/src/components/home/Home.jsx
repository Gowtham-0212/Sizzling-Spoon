import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./Home.css";

const API_URL = "https://sizzling-spoon.onrender.com";

function getImageUrl(image) {
  if (!image) return "";

  if (image.startsWith("http://") || image.startsWith("https://")) {
    return image;
  }

  return `${API_URL}${image.startsWith("/") ? "" : "/"}${image}`;
}

export default function Home() {
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function getRecipes() {
      try {
        const response = await fetch(`${API_URL}/api/recipes`);

        if (!response.ok) throw new Error("Could not load recipes.");

        const data = await response.json();
        if (!cancelled) setRecipes(data.slice(0, 3));
      } catch (error) {
        console.error(error);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    getRecipes();

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <main className="home-page">
      <section className="home-hero">
        <div className="home-hero-content">
          <p className="home-eyebrow">Welcome to Sizzle &amp; Spoon</p>
          <h1>Find your next favorite meal.</h1>
          <p className="home-intro">
            Explore recipes, share your own creations, and bring something
            delicious to the table.
          </p>

          <div className="home-hero-actions">
            <Link className="home-button home-button-primary" to="/api/recipes">
              Explore Recipes
            </Link>
            <Link className="home-button home-button-secondary" to="/api/recipe">
              Add My Recipe
            </Link>
          </div>
        </div>
      </section>

      <section className="home-featured">
        <div className="home-section-heading">
          <div>
            <p className="home-eyebrow">From our kitchen</p>
            <h2>Recipes to try</h2>
          </div>
          <Link className="home-view-all" to="/api/recipes">
            View all recipes →
          </Link>
        </div>

        {loading ? (
          <p>Loading recipes...</p>
        ) : recipes.length === 0 ? (
          <p>No recipes yet. Be the first to share one!</p>
        ) : (
          <div className="home-recipe-grid">
            {recipes.map((recipe) => (
              <Link
                to={`/api/recipe/${recipe._id}`}
                className="home-recipe-card"
                key={recipe._id}
              >
                {recipe.image ? (
                  <img
                    src={getImageUrl(recipe.image)}
                    alt={recipe.title}
                    className="home-recipe-image"
                  />
                ) : (
                  <div className="home-recipe-placeholder">🍽️</div>
                )}

                <div className="home-recipe-info">
                  <h3>{recipe.title}</h3>
                  <p>By {recipe.owner?.username || "Unknown"}</p>
                  <span>❤️ {recipe.likes?.length || 0} Likes</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}