import { useEffect, useState } from "react";
import axios from "axios";

const AssignmentsList = () => {
  const [assignments, setAssignments] = useState([]);
  const [repoUrl, setRepoUrl] = useState({});

  useEffect(() => {
    fetchAssignments();
  }, []);

  const fetchAssignments = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await axios.get(
        "http://localhost:5000/api/assignments",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setAssignments(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmit = async (assignmentId) => {
    try {
      const token = localStorage.getItem("token");

      await axios.post(
        "http://localhost:5000/api/submissions/submit",
        {
          assignmentId,
          repoUrl: repoUrl[assignmentId],
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      alert("Submitted successfully!");
    } catch (err) {
      console.error(err);
      alert("Submission failed");
    }
  };

  const handleDelete = async (id) => {
    try {
      const token = localStorage.getItem("token");

      await axios.delete(
        `http://localhost:5000/api/assignments/${id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      alert("Deleted successfully!");

      setAssignments(assignments.filter((a) => a._id !== id));

    } catch (err) {
      console.error(err);
      alert("Delete failed");
    }
  };

  return (
    <div>
      <h2>Assignments</h2>

      {assignments.map((a) => (
        <div
          key={a._id}
          style={{
            border: "1px solid black",
            margin: "10px",
            padding: "10px",
          }}
        >
          <h3>{a.title}</h3>
          <p>{a.description}</p>

          <p>Max Marks: {a.maxMarks}</p>

          <input
            type="text"
            placeholder="Enter GitHub repo URL"
            value={repoUrl[a._id] || ""}
            onChange={(e) =>
              setRepoUrl({
                ...repoUrl,
                [a._id]: e.target.value,
              })
            }
          />

          <button onClick={() => handleSubmit(a._id)}>
            Submit
          </button>

          {/* ❌ DELETE BUTTON */}
          <button
            onClick={() => handleDelete(a._id)}
            style={{
              marginLeft: "10px",
              background: "red",
              color: "white",
            }}
          >
            Delete
          </button>
        </div>
      ))}
    </div>
  );
};

export default AssignmentsList;