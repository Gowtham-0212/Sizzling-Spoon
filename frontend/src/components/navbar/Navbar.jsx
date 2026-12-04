
import { useEffect, useState } from "react";
import darkLogo from "../../assets/logo/sizzle-and-spoon-dark.jpg";
import lightLogo from "../../assets/logo/sizzle-and-spoon-light.jpg";
import "./Navbar.css";
import { useAuth } from "../../context/AuthContext";
import { Link, useNavigate } from "react-router-dom";

export default function Navbar() {
  const [theme, setTheme] = useState(
    () => localStorage.getItem("theme") || "light"
  );

  const [user, setUser] = useState(null);
  const [search, setSearch] = useState("");
  const navigate = useNavigate();

  const { currentUser, logout, loadingUser } = useAuth();

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("theme", theme);
  }, [theme]);

  // Get logged-in user
  useEffect(() => {
    async function getUser() {
      try {
        const response = await fetch("https://sizzling-spoon.onrender.com/api/me", {
          credentials: "include"
        });

        if (response.ok) {
          const data = await response.json();
          setUser(data.user);
        }
      } catch (err) {
        console.log(err);
      }
    }
    getUser();
  }, []);

  function toggleTheme() {
    setTheme((current) =>
      current === "light" ? "dark" : "light"
    );
  }

  function handleSearch(event) {
      event.preventDefault();

      const query = search.trim();
      if (!query) return;

      navigate(`/api/recipes?search=${encodeURIComponent(query)}`);
}

  return (
    <header className="navbar">

      <Link className="navbar-logo" to="/" aria-label="Sizzle & Spoon home">
        <img
          src={theme === "dark" ? darkLogo : lightLogo}
          alt="Sizzle & Spoon"
        />
      </Link>

      {/* Search bar */}
      <form className="navbar-search" onSubmit={handleSearch}>
        <input
          type="search"
          placeholder="Search recipes..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button type="submit">
            <i className="fa-solid fa-magnifying-glass" />
        </button>
      </form>

      <nav className="navbar-links" aria-label="Main navigation">
        <Link to="/api/recipes">Recipes</Link>
        
        <Link to="/api/recipe">Add My Recipe</Link>

        {!loadingUser && (
          currentUser ? (
            <>
              <span className="navbar-username" >{currentUser.username}</span>
              <button onClick={logout} className="logout-btn">Logout</button>
            </>
          ) : (
            <Link to="/api/login">Login</Link>
          )
        )}
      </nav>

      <button
        className="theme-toggle"
        type="button"
        onClick={toggleTheme}
      >
        {theme === "light" ? "🌙 Dark" : "☀️ Light"}
      </button>

    </header>
  );
}
