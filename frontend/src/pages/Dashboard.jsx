import { useEffect, useState } from "react";
import Layout from "../layout/Layout";
import API from "../api/api";
import { useNavigate } from "react-router-dom";
import {
  PieChart, Pie, Cell,
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer
} from "recharts";

export default function Dashboard() {
  const navigate = useNavigate();

  const [stats, setStats] = useState({
    total: 0,
    completed: 0,
    pending: 0,
    overdue: 0
  });

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) navigate("/");
  }, []);

  useEffect(() => {
    const fetch = async () => {
      const res = await API.get("/tasks");
      const t = res.data;

      setStats({
        total: t.length,
        completed: t.filter(x => x.status === "done").length,
        pending: t.filter(x => x.status !== "done").length,
        overdue: t.filter(x => new Date(x.dueDate) < new Date()).length
      });
    };

    fetch();
  }, []);

  const data = [
    { name: "Completed", value: stats.completed },
    { name: "Pending", value: stats.pending }
  ];

  const COLORS = ["green", "orange"];

  return (
    <Layout>
      <h1>Dashboard</h1>

      <div className="cards">
        <div>Total: {stats.total}</div>
        <div>Completed: {stats.completed}</div>
        <div>Pending: {stats.pending}</div>
        <div>Overdue: {stats.overdue}</div>
      </div>

      <ResponsiveContainer width="100%" height={300}>
        <PieChart>
          <Pie data={data} dataKey="value" label>
            {data.map((_, i) => (
              <Cell key={i} fill={COLORS[i]} />
            ))}
          </Pie>
        </PieChart>
      </ResponsiveContainer>
    </Layout>
  );
}