import { useEffect, useState } from "react";
import Layout from "../layout/Layout";
import API from "../api/api";

export default function Projects() {
  const [projects, setProjects] = useState([]);
  const [name, setName] = useState("");

  useEffect(() => {
    API.get("/projects").then(res => setProjects(res.data));
  }, []);

  const add = async () => {
    const res = await API.post("/projects", { name });
    setProjects([...projects, res.data]);
  };

  const remove = async (id) => {
    await API.delete(`/projects/${id}`);
    setProjects(projects.filter(p => p._id !== id));
  };

  return (
    <Layout>
      <h1>Projects</h1>

      <input onChange={(e) => setName(e.target.value)} />
      <button onClick={add}>Add</button>

      <div className="project-grid">
        {projects.map(p => (
          <div key={p._id} className="project-card">
            <h3>{p.name}</h3>
            <button onClick={() => remove(p._id)}>Delete</button>
          </div>
        ))}
      </div>
    </Layout>
  );
}