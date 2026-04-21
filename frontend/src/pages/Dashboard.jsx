import { useEffect, useState } from "react";
import axios from "axios";
import Navbar from "../components/Navbar";

const Dashboard = () => {
  const [assignments, setAssignments] = useState([]);
  const [repoUrl, setRepoUrl] = useState({});
  const [submitted, setSubmitted] = useState({});
  const [editMode, setEditMode] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem("token");

        const assignRes = await axios.get(
          "http://localhost:5000/api/assignments",
          { headers: { Authorization: `Bearer ${token}` } }
        );

        const subRes = await axios.get(
          "http://localhost:5000/api/submissions/my",
          { headers: { Authorization: `Bearer ${token}` } }
        );

        setAssignments(assignRes.data);

        const repoMap = {};
        const submittedMap = {};

        subRes.data.forEach((s) => {
          const id = s.assignmentId.toString();
          repoMap[id] = s.repoUrl;
          submittedMap[id] = true;
        });

        setRepoUrl(repoMap);
        setSubmitted(submittedMap);

      } catch (err) {
        console.error(err);
      }
    };

    fetchData();
  }, []);

  const handleSubmit = async (assignmentId) => {
    try {
      if (!repoUrl[assignmentId]) {
        alert("Enter GitHub repo URL");
        return;
      }

      setLoading(true);

      const token = localStorage.getItem("token");

      await axios.post(
        "http://localhost:5000/api/submissions",
        {
          assignmentId,
          repoUrl: repoUrl[assignmentId],
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      alert("✅ Submitted / Updated!");

      setSubmitted({ ...submitted, [assignmentId]: true });
      setEditMode({ ...editMode, [assignmentId]: false });

    } catch (err) {
      console.error(err);
      alert("❌ Failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar />

      <div className="min-h-screen bg-gray-100 p-6">

        <h2 className="text-2xl font-bold mb-6 text-gray-800">
          Welcome Student
        </h2>

        {assignments.length === 0 && (
          <p className="text-gray-500">No assignments available</p>
        )}

        {/* GRID - BIGGER & CLEANER */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">

          {assignments.map((a) => {
            const id = a._id.toString();
            const isEditable = editMode[id] === true || !submitted[id];

            return (
              <div
                key={id}
                className="
                  bg-white p-6 rounded-xl shadow-sm
                  border border-gray-100
                  hover:shadow-md transition
                "
              >
                <h3 className="text-lg font-semibold mb-2 text-gray-800">
                  {a.title}
                </h3>

                <p className="text-gray-600 text-sm mb-4">
                  {a.description}
                </p>

                {/* URL INPUT (FULL VISIBILITY FIX) */}
                <input
                  type="text"
                  value={repoUrl[id] || ""}
                  disabled={!isEditable}
                  onChange={(e) =>
                    setRepoUrl({
                      ...repoUrl,
                      [id]: e.target.value,
                    })
                  }
                  placeholder="Enter GitHub repo URL"
                  className={`
                    w-full border p-2 rounded mb-3
                    outline-none
                    break-all
                    ${
                      isEditable
                        ? "border-gray-300 focus:border-sky-500 focus:ring-1 focus:ring-sky-200"
                        : "bg-gray-100 text-gray-500 cursor-not-allowed"
                    }
                  `}
                />

                {/* BUTTONS */}
                <div className="flex gap-2 flex-wrap">

                  {/* FIRST TIME SUBMIT */}
                  {!submitted[id] && (
                    <button
                      onClick={() => handleSubmit(id)}
                      className="bg-green-500 hover:bg-green-600 text-white px-4 py-1 rounded"
                    >
                      Submit
                    </button>
                  )}

                  {/* EDIT BUTTON */}
                  {submitted[id] && !editMode[id] && (
                    <button
                      onClick={() =>
                        setEditMode({ ...editMode, [id]: true })
                      }
                      className="bg-yellow-500 hover:bg-yellow-600 text-white px-4 py-1 rounded"
                    >
                      Edit
                    </button>
                  )}

                  {/* UPDATE BUTTON */}
                  {submitted[id] && editMode[id] && (
                    <button
                      onClick={() => handleSubmit(id)}
                      className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-1 rounded"
                    >
                      Update
                    </button>
                  )}

                </div>
              </div>
            );
          })}

        </div>
      </div>
    </>
  );
};

export default Dashboard;