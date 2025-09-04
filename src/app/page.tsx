"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/superbase-client";

type Task = {
  id: number;
  title: string;
  description: string;
  image_url: string | null;
};

export default function Home() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [editFile, setEditFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchTasks = async () => {
    setLoading(true);
    const res = await fetch("/api/tasks");
    const data = await res.json();
    setTasks(data);
    console.log(`Fetched tasks:`, data);
    setLoading(false);
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  // 🔹 Upload file to Supabase Storage
  const uploadImage = async (file: File): Promise<string | null> => {
    const filePath = `tasks/${Date.now()}-${file.name}`;

    const { error: uploadError } = await supabase.storage
      .from("tasks-images") // ✅ fixed bucket name
      .upload(filePath, file);

    if (uploadError) {
      console.error("Image upload failed:", uploadError.message);
      return null;
    }

    const { data, error: urlError } = supabase.storage
      .from("tasks-images") // ✅ fixed bucket name
      .getPublicUrl(filePath);

    if (urlError) {
      console.error("Failed to get public URL:", urlError.message);
      return null;
    }

    return data?.publicUrl ?? null;
  };

  // 🔹 Add new task
  const addTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title) {
      alert("Title is required");
      return;
    }

    let imageUrl: string | null = null;
    if (file) {
      imageUrl = await uploadImage(file);
    }

    await fetch("/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, description, image_url: imageUrl }),
    });

    setTitle("");
    setDescription("");
    setFile(null);
    fetchTasks();
  };

  // 🔹 Update task (with optional new image)
  const updateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTask) return;

    let imageUrl = editingTask.image_url;

    if (editFile) {
      imageUrl = await uploadImage(editFile);
    }

    await fetch(`/api/tasks/${editingTask.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: editingTask.title,
        description: editingTask.description,
        image_url: imageUrl,
      }),
    });

    setEditingTask(null);
    setEditFile(null);
    fetchTasks();
  };

  // 🔹 Delete task
  const deleteTask = async (id: number) => {
    await fetch(`/api/tasks/${id}`, { method: "DELETE" });
    fetchTasks();
  };

  return (
    <main className="min-h-screen bg-white p-6">
      <div className="max-w-xl mx-auto">
        <h1 className="text-3xl font-bold text-center mb-6 text-blue-700">
          Task Manager
        </h1>

        {/* ➕ New Task Form */}
        <form
          onSubmit={addTask}
          className="bg-gray-50 p-4 rounded-xl shadow mb-6 space-y-3"
        >
          <input
            className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500 text-black outline-none placeholder-black"
            placeholder="Task title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <textarea
            className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500 outline-none placeholder-black text-black"
            placeholder="Task description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            className="w-full border p-2 rounded text-black"
          />
          <button className="w-full bg-blue-600 text-white py-2 rounded-lg shadow hover:bg-blue-700 transition">
            Add Task
          </button>
        </form>

        {/* 🔄 Task List */}
        {loading ? (
          <div className="flex justify-center py-10">
            <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : tasks.length === 0 ? (
          <p className="text-center text-gray-500">
            No tasks yet. Add one above!
          </p>
        ) : (
          <ul className="space-y-3">
            {tasks.map((task) => (
              <li
                key={task.id}
                className="flex text-black justify-between items-start bg-gray-50 border p-4 rounded-xl shadow-sm"
              >
                {editingTask?.id === task.id ? (
                  <form onSubmit={updateTask} className="flex-1 space-y-2">
                    <input
                      className="w-full border p-2 rounded focus:ring-2 text-black focus:ring-blue-500 outline-none placeholder-black"
                      value={editingTask.title}
                      onChange={(e) =>
                        setEditingTask({
                          ...editingTask,
                          title: e.target.value,
                        })
                      }
                    />
                    <textarea
                      className="w-full border p-2 text-black rounded focus:ring-2 focus:ring-blue-500 outline-none placeholder-black"
                      value={editingTask.description}
                      onChange={(e) =>
                        setEditingTask({
                          ...editingTask,
                          description: e.target.value,
                        })
                      }
                    />
                    {editingTask.image_url && (
                      <img
                        src={editingTask.image_url}
                        alt="Task"
                        className="mt-2 w-40 rounded"
                      />
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => setEditFile(e.target.files?.[0] || null)}
                      className="w-full border p-2 rounded text-black"
                    />
                    <div className="flex gap-2">
                      <button
                        type="submit"
                        className="bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700"
                      >
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingTask(null);
                          setEditFile(null);
                        }}
                        className="bg-gray-400 text-white px-3 py-1 rounded hover:bg-gray-500"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                ) : (
                  <>
                    <div className="flex-1">
                      <h2 className="font-semibold text-lg text-gray-800">
                        {task.title}
                      </h2>
                      <p className="text-gray-600">{task.description}</p>
                      {task.image_url && (
                        <img
                          src={task.image_url}
                          alt="Task"
                          className="mt-2 w-40 rounded"
                        />
                      )}
                    </div>
                    <div className="flex gap-3">
                      <button
                        onClick={() => setEditingTask(task)}
                        className="text-blue-600 hover:underline"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => deleteTask(task.id)}
                        className="text-red-600 hover:underline"
                      >
                        Delete
                      </button>
                    </div>
                  </>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </main>
  );
}
