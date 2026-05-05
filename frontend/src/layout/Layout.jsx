import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/layout.css";

export default function Layout({ children }) {
  const navigate = useNavigate();

  const [theme, setTheme] = useState(
    localStorage.getItem("theme") || "dark"
  );

  useEffect(() => {
    document.body.className = theme;
    localStorage.setItem("theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(theme === "dark" ? "light" : "dark");
  };

  const logout = () => {
    localStorage.removeItem("token");
    navigate("/");
  };

  return (
    <div>
      <div className="topbar">
        <button onClick={toggleTheme}>
          {theme === "dark" ? "🌙 Dark" : "☀️ Light"}
        </button>

        <button onClick={() => navigate("/dashboard")}>Dashboard</button>
        <button onClick={() => navigate("/projects")}>Projects</button>
        <button onClick={() => navigate("/tasks")}>Tasks</button>

        <button onClick={logout} className="logout">
          Logout
        </button>
      </div>

      <div className="content">{children}</div>
    </div>
  );
}