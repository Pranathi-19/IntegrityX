import { useState } from "react";
import axios from "axios";

function SubmissionForm({ onSubmitSuccess }) {
  const [repoUrl, setRepoUrl] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await axios.post(
        "http://localhost:5000/api/submission",
        { repoUrl },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setMessage(res.data.message);
      setRepoUrl("");

      // 🔥 Notify Dashboard to refresh
      onSubmitSuccess();

    } catch (err) {
      console.log(err);
      setMessage("Submission failed ❌");
    }
  };

  return (
    <div style={{ marginTop: "20px" }}>
      <h2>Submit Assignment</h2>

      <input
        type="text"
        placeholder="Enter GitHub Repo URL"
        value={repoUrl}
        onChange={(e) => setRepoUrl(e.target.value)}
        style={{ padding: "10px", width: "300px" }}
      />

      <br /><br />

      <button onClick={handleSubmit}>
        Submit
      </button>

      <p>{message}</p>
    </div>
  );
}

export default SubmissionForm;