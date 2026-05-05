import { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api/api";
import "../styles/auth.css";

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const navigate = useNavigate();

  const register = async () => {
    await API.post("/auth/signup", {
      name,
      email,
      password
    });

    navigate("/");
  };

  return (
    <div className="auth">
      <h2>Register</h2>

      <input onChange={(e) => setName(e.target.value)} placeholder="name" />
      <input onChange={(e) => setEmail(e.target.value)} placeholder="email" />
      <input type="password" onChange={(e) => setPassword(e.target.value)} placeholder="password" />

      <button onClick={register}>Register</button>

      <p onClick={() => navigate("/")}>Login</p>
    </div>
  );
}