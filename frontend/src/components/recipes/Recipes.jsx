import { Link, useSearchParams } from "react-router-dom";
import { useEffect, useState } from "react";
import "./Recipes.css";

export default function Recipes() {
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchParams] = useSearchParams();
  const query = searchParams.get("search") || "";

function getImageUrl(image) {
  if (!image) return "";

  if (image.startsWith("http://") || image.startsWith("https://")) {
    return image;
  }

  return `https://sizzling-spoon.onrender.com${image.startsWith("/") ? "" : "/"}${image}`;
}

  useEffect(() => {
    let cancelled = false;

    async function getRecipes() {
      setLoading(true);
      setError("");

      try {
        const url = new URL("https://sizzling-spoon.onrender.com/api/recipes");

            if (query.trim()) {
              url.searchParams.set("filter", "title");
              url.searchParams.set("value", query.trim());
            }

            const response = await fetch(url, {
              credentials: "include",
            });

        if (!response.ok) throw new Error("Failed to fetch recipes");

        const data = await response.json();
        if (!cancelled) setRecipes(data);
      } catch (error) {
        if (!cancelled) setError(error.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    getRecipes();

    return () => {
      cancelled = true;
    };
  }, [query]);

  if (loading) return <h1 className="loading">Loading recipes...</h1>;
  if (error) return <p>{error}</p>;

  return (
    <section className="recipes-page">
      <h1>{query ? `Search results for “${query}”` : "Explore Recipes"}</h1>
      <p>Discover something delicious to cook today.</p>

      {recipes.length === 0 ? (
        <p>{query ? "No matching recipes found." : "No recipes available yet."}</p>
      ) : (
        <div className="recipes-grid">
          {recipes.map((recipe) => (
            <Link
              to={`/api/recipe/${recipe._id}`}
              className="recipe-card"
              key={recipe._id}
            >
              <img src={getImageUrl(recipe.image)}
                alt={recipe.title}
                className="recipe-image" />
              <div className="recipe-info">
                <h2>{recipe.title}</h2>
                <p>By {recipe.owner?.username || "Unknown"}</p>
                <span>❤️ {recipe.likes?.length || 0} Likes</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}