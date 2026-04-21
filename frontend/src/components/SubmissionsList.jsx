import { useEffect, useState } from "react";
import axios from "axios";

const SubmissionsList = () => {
  const [submissions, setSubmissions] = useState([]);
  const [marksInput, setMarksInput] = useState({});

  const role = localStorage.getItem("role");

  const fetchSubmissions = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await axios.get(
        "http://localhost:5000/api/submissions",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setSubmissions(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchSubmissions();
  }, []);

  const updateMarks = async (id) => {
    try {
      const token = localStorage.getItem("token");

      await axios.put(
        `http://localhost:5000/api/submissions/${id}`,
        {
          marks: marksInput[id],
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      fetchSubmissions();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-md mt-6">
      {/* 🔥 Header */}
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold">Student Submissions</h2>
        <span className="text-sm text-gray-500">
          Total: {submissions.length}
        </span>
      </div>

      {/* ❗ Empty State */}
      {submissions.length === 0 ? (
        <p className="text-center text-gray-500 py-6">
          No submissions yet 🚫
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border rounded-lg overflow-hidden">
            {/* 🔥 Table Header */}
            <thead className="bg-gray-100 text-gray-700 text-sm uppercase">
              <tr>
                <th className="p-3 text-left">Student</th>
                <th className="p-3 text-left">Assignment</th>
                <th className="p-3 text-left">Repository</th>
                <th className="p-3 text-left">Submitted</th>
                <th className="p-3 text-left">Status</th>
                <th className="p-3 text-left">Marks</th>
                {role === "faculty" && (
                  <th className="p-3 text-left">Action</th>
                )}
              </tr>
            </thead>

            {/* 🔥 Table Body */}
            <tbody>
              {submissions.map((sub) => (
                <tr
                  key={sub._id}
                  className="border-b hover:bg-gray-50 transition"
                >
                  {/* Email */}
                  <td className="p-3 font-medium">
                    {sub.studentId.email}
                  </td>

                  {/* Assignment */}
                  <td className="p-3">
                    {typeof sub.assignmentId === "object"
                      ? sub.assignmentId.title
                      : sub.assignmentId}
                  </td>

                  {/* Repo */}
                  <td className="p-3">
                    <a
                      href={sub.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 font-semibold hover:underline"
                    >
                      Open →
                    </a>
                  </td>

                  {/* Date */}
                  <td className="p-3 text-sm text-gray-600">
                    {sub.createdAt
                      ? new Date(sub.createdAt).toLocaleString()
                      : "N/A"}
                  </td>

                  {/* Status Badge */}
                  <td className="p-3">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        sub.status === "Reviewed"
                          ? "bg-green-100 text-green-700"
                          : "bg-yellow-100 text-yellow-700"
                      }`}
                    >
                      {sub.status || "Pending"}
                    </span>
                  </td>

                  {/* Marks */}
                  <td className="p-3 font-semibold">
                    {sub.marks !== undefined ? sub.marks : "-"}
                  </td>

                  {/* Action */}
                  {role === "faculty" && (
                    <td className="p-3">
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          placeholder="Marks"
                          value={marksInput[sub._id] || ""}
                          onChange={(e) =>
                            setMarksInput({
                              ...marksInput,
                              [sub._id]: e.target.value,
                            })
                          }
                          className="border px-2 py-1 w-20 rounded"
                        />

                        <button
                          onClick={() => updateMarks(sub._id)}
                          disabled={!marksInput[sub._id]}
                          className={`px-3 py-1 rounded text-white text-sm ${
                            marksInput[sub._id]
                              ? "bg-green-500 hover:bg-green-600"
                              : "bg-gray-400 cursor-not-allowed"
                          }`}
                        >
                          Save
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default SubmissionsList;