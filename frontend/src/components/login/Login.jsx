
import { useState } from "react";
import "./Login.css";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const { getCurrentUser } = useAuth();
  const navigate = useNavigate();

  async function handleLogin(e) {
    e.preventDefault();

    setMessage("");
    setError("");

    try {
      const response = await fetch("https://sizzling-spoon.onrender.com/api/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          email,
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || data.msg || "Invalid username or password");
        return;
      }

      setMessage(data.msg || "Login successful!");

      await getCurrentUser();
      navigate("/");

      // We'll add navigation after confirming login works.
      
    } catch (error) {
      setError("Something went wrong. Please try again.");
    }
  }

  return (
    <div className="login-page">
      <form className="login-form" onSubmit={handleLogin}>
        <h1>Welcome Back!</h1>
        <p>Login to continue exploring delicious recipes.</p>

        <label>Email</label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Eg. abc@gmail.com"
          required
        />

        <label>Password</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Enter password"
          required
        />

        <button type="submit">Login</button>

        <div className="signup-link">
          <p>
            Don't have an account?
            <Link to="/api/signup"> Sign Up</Link>
          </p>
        </div>

        {message && <p className="success-message">{message}</p>}
        {error && <p className="error-message">{error}</p>}

      </form>
    </div>
  );
}
