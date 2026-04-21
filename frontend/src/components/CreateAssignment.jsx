import { useState } from "react";
import axios from "axios";

function CreateAssignment() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [maxMarks, setMaxMarks] = useState("");

  const handleCreate = async () => {
    try {
      const token = localStorage.getItem("token");

      await axios.post(
        "http://localhost:5000/api/assignments",
        { title, description, maxMarks },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      alert("Assignment created!");

      setTitle("");
      setDescription("");
      setMaxMarks("");
    } catch (err) {
      console.error(err);
      alert("Error creating assignment");
    }
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow mb-6">
      <h2 className="text-xl font-semibold mb-4">
        Create Assignment
      </h2>

      <div className="grid gap-3">
        <input
          type="text"
          placeholder="Assignment Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="border p-2 rounded"
        />

        <textarea
          placeholder="Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="border p-2 rounded"
        />

        <input
          type="number"
          placeholder="Max Marks"
          value={maxMarks}
          onChange={(e) => setMaxMarks(e.target.value)}
          className="border p-2 rounded"
        />

        <button
          onClick={handleCreate}
          className="bg-blue-600 text-white py-2 rounded hover:bg-blue-700"
        >
          Create Assignment
        </button>
      </div>
    </div>
  );
}

export default CreateAssignment;