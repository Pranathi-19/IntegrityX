import { useState, useEffect } from "react";
import axios from "axios";
import Navbar from "../components/Navbar";

const FacultyDashboard = () => {
  const [activeTab, setActiveTab] = useState("assignments");

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [maxMarks, setMaxMarks] = useState(5);
  const [classId, setClassId] = useState("");

  const [assignments, setAssignments] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [marksInput, setMarksInput] = useState({});
  const [testCaseInputs, setTestCaseInputs] = useState({});

  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);

  useEffect(() => {
    if (activeTab === "assignments") fetchAssignments();
    if (activeTab === "submissions") fetchSubmissions();
  }, [activeTab]);

  // FETCH ASSIGNMENTS
  const fetchAssignments = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await axios.get("http://localhost:5000/api/assignments", {
        headers: { Authorization: `Bearer ${token}` },
      });

      setAssignments(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  // FETCH SUBMISSIONS
  const fetchSubmissions = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await axios.get("http://localhost:5000/api/submissions", {
        headers: { Authorization: `Bearer ${token}` },
      });

      setSubmissions(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  // CREATE / UPDATE ASSIGNMENT
  const handleCreateOrUpdate = async () => {
    try {
      const token = localStorage.getItem("token");

      if (!classId) {
        alert("❌ Select class");
        return;
      }

      if (editId) {
        await axios.put(
          `http://localhost:5000/api/assignments/${editId}`,
          { title, description, classId, maxMarks },
          { headers: { Authorization: `Bearer ${token}` } }
        );
        alert("✅ Updated");
      } else {
        await axios.post(
          "http://localhost:5000/api/assignments",
          { title, description, classId, maxMarks },
          { headers: { Authorization: `Bearer ${token}` } }
        );
        alert("✅ Created");
      }

      setTitle("");
      setDescription("");
      setClassId("");
      setMaxMarks(5);
      setEditId(null);
      setShowForm(false);

      fetchAssignments();
    } catch (err) {
      console.error(err);
      alert("❌ Failed");
    }
  };

  // EDIT
  const handleEdit = (a) => {
    setTitle(a.title);
    setDescription(a.description);
    setClassId(a.classId);
    setMaxMarks(a.maxMarks);
    setEditId(a._id);
    setShowForm(true);
  };

  // DELETE
  const handleDelete = async (id) => {
    const token = localStorage.getItem("token");

    await axios.delete(`http://localhost:5000/api/assignments/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    fetchAssignments();
  };

  // UPDATE TEST CASES
  const updateTestCases = async (assignmentId) => {
    try {
      const token = localStorage.getItem("token");

      const parsed = JSON.parse(testCaseInputs[assignmentId]);

      await axios.put(
        `http://localhost:5000/api/assignments/${assignmentId}/testcases`,
        { testCases: parsed },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      alert("✅ Test cases updated");
    } catch (err) {
      alert("❌ Invalid JSON");
    }
  };

  // UPDATE MARKS
  const handleMarks = async (id) => {
    const token = localStorage.getItem("token");

    await axios.put(
      `http://localhost:5000/api/submissions/${id}`,
      { marks: marksInput[id] },
      { headers: { Authorization: `Bearer ${token}` } }
    );

    fetchSubmissions();
  };

  return (
    <>
      <Navbar />

      <div className="flex min-h-screen bg-gray-100">

        {/* SIDEBAR (balanced sky blue) */}
        <div className="w-64 bg-sky-600 text-white p-6 shadow-md">
          <h2 className="text-2xl font-bold mb-6">Faculty</h2>

          <p
            onClick={() => setActiveTab("assignments")}
            className="cursor-pointer mb-3 hover:bg-sky-700 p-2 rounded"
          >
            Assignments
          </p>

          <p
            onClick={() => setActiveTab("submissions")}
            className="cursor-pointer hover:bg-sky-700 p-2 rounded"
          >
            Submissions
          </p>
        </div>

        {/* MAIN */}
        <div className="flex-1 p-6">

          {/* ASSIGNMENTS */}
          {activeTab === "assignments" && (
            <>
              <div className="flex justify-between mb-5">
                <h2 className="text-xl font-bold">Assignments</h2>

                <button
                  onClick={() => setShowForm(!showForm)}
                  className="bg-sky-500 text-white px-4 py-2 rounded hover:bg-sky-600"
                >
                  + Create
                </button>
              </div>

              {showForm && (
                <div className="bg-white p-4 rounded shadow mb-5 w-80">
                  <input
                    placeholder="Title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="border p-2 w-full mb-2 rounded"
                  />

                  <textarea
                    placeholder="Description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="border p-2 w-full mb-2 rounded"
                  />

                  <input
                    placeholder="Class"
                    value={classId}
                    onChange={(e) => setClassId(e.target.value)}
                    className="border p-2 w-full mb-2 rounded"
                  />

                  <input
                    type="number"
                    value={maxMarks}
                    onChange={(e) => setMaxMarks(e.target.value)}
                    className="border p-2 w-full mb-2 rounded"
                  />

                  {/* CREATE / UPDATE BUTTONS */}
                  {editId ? (
                    <button
                      onClick={handleCreateOrUpdate}
                      className="bg-green-500 text-white w-full py-2 rounded hover:bg-green-600"
                    >
                      Update
                    </button>
                  ) : (
                    <button
                      onClick={handleCreateOrUpdate}
                      className="bg-sky-500 text-white w-full py-2 rounded hover:bg-sky-600"
                    >
                      Create
                    </button>
                  )}
                </div>
              )}

              {/* GRID */}
              <div className="grid md:grid-cols-3 gap-4">
                {assignments.map((a) => (
                  <div key={a._id} className="bg-white p-4 rounded shadow">
                    <h3 className="font-bold">{a.title}</h3>
                    <p>{a.description}</p>

                    <div className="flex gap-2 mt-2">
                      <button
                        onClick={() => handleEdit(a)}
                        className="bg-yellow-500 text-white px-2 rounded"
                      >
                        Edit
                      </button>

                      <button
                        onClick={() => handleDelete(a._id)}
                        className="bg-red-500 text-white px-2 rounded"
                      >
                        Delete
                      </button>
                    </div>

                    <textarea
                      placeholder='[{"input":"1 2","output":"3"}]'
                      value={testCaseInputs[a._id] || ""}
                      onChange={(e) =>
                        setTestCaseInputs({
                          ...testCaseInputs,
                          [a._id]: e.target.value,
                        })
                      }
                      className="border w-full mt-2 p-2 rounded"
                    />

                    <button
                      onClick={() => updateTestCases(a._id)}
                      className="bg-green-500 text-white mt-2 px-2 rounded hover:bg-green-600"
                    >
                      Update Test Cases
                    </button>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* SUBMISSIONS */}
          {activeTab === "submissions" && (
            <>
              <h2 className="text-xl font-bold mb-4">Submissions</h2>

              {submissions.length === 0 && <p>No submissions yet</p>}

              {submissions.map((s) => (
                <div
                  key={s._id}
                  className="bg-white p-4 rounded shadow mb-3"
                >
                  <p><b>{s.studentId?.email}</b></p>
                  <p>{s.assignmentId?.title}</p>

                  <a
                    href={s.repoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-sky-600"
                  >
                    View Repo
                  </a>

                  <div className="flex gap-2 mt-2">
                    <input
                      type="number"
                      value={marksInput[s._id] ?? s.marks}
                      onChange={(e) =>
                        setMarksInput({
                          ...marksInput,
                          [s._id]: e.target.value,
                        })
                      }
                      className="border p-1 w-20 rounded"
                    />

                    <button
                      onClick={() => handleMarks(s._id)}
                      className="bg-sky-500 text-white px-2 rounded hover:bg-sky-600"
                    >
                      Save
                    </button>
                  </div>

                  <p>Marks: {s.marks}</p>
                </div>
              ))}
            </>
          )}
        </div>
      </div>
    </>
  );
};

export default FacultyDashboard;