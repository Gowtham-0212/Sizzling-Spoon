import { Link } from "react-router-dom";
import "./Footer.css";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <Link to="/" className="footer-logo">
            Sizzle &amp; Spoon
          </Link>
          <p>Good food, shared with everyone.</p>
        </div>

        <nav className="footer-links" aria-label="Footer navigation">
          <Link to="/">Home</Link>
          <Link to="/api/recipes">Recipes</Link>
          <Link to="/api/recipe">Add My Recipe</Link>
        </nav>

        <p className="footer-copy">
          © {new Date().getFullYear()} Sizzle &amp; Spoon
        </p>
      </div>
    </footer>
  );
}