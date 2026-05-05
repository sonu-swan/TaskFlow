import { useEffect, useState } from "react";
import Layout from "../layout/Layout";
import API from "../api/api";
import "../styles/dashboard.css";

export default function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [dueDate, setDueDate] = useState("");

  // Fetch tasks
  useEffect(() => {
    const fetchTasks = async () => {
      try {
        const res = await API.get("/tasks");
        setTasks(res.data);
      } catch (err) {
        console.log(err);
      }
    };

    fetchTasks();
  }, []);

  // Create task
  const createTask = async () => {
    if (!title) return;

    try {
      const res = await API.post("/tasks", {
        title,
        dueDate,
        status: "todo"
      });

      setTasks([...tasks, res.data]);
      setTitle("");
      setDueDate("");
    } catch (err) {
      console.log(err);
    }
  };

  // Mark complete
  const markComplete = async (task) => {
    try {
      const res = await API.put(`/tasks/${task._id}`, {
        ...task,
        status: "done"
      });

      setTasks(tasks.map(t => t._id === task._id ? res.data : t));
    } catch (err) {
      console.log(err);
    }
  };

  // Delete task
  const deleteTask = async (id) => {
    try {
      await API.delete(`/tasks/${id}`);
      setTasks(tasks.filter(t => t._id !== id));
    } catch (err) {
      console.log(err);
    }
  };

  return (
    <Layout>
      <h1 className="dashboard-title">Tasks</h1>

      {/* Header */}
      <div className="tasks-header">
        <input
          placeholder="Task title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />

        <input
          type="date"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
        />

        <button onClick={createTask}>
          Add Task
        </button>
      </div>

      {/* Task List */}
      <div className="task-list">
        {tasks.map((task) => (
          <div key={task._id} className="task-card">
            <h3>{task.title}</h3>

            <p>Due: {task.dueDate?.split("T")[0]}</p>

            <div className={`task-status ${
              task.status === "done" ? "status-done" : "status-pending"
            }`}>
              {task.status}
            </div>

            <div className="task-actions">
              {task.status !== "done" && (
                <button
                  className="btn-complete"
                  onClick={() => markComplete(task)}
                >
                  Complete
                </button>
              )}

              <button
                className="btn-delete"
                onClick={() => deleteTask(task._id)}
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </Layout>
  );
}