import { useEffect, useState } from "react";
import axios from "axios";

function Leaderboard() {
  const [data, setData] = useState([]);

  useEffect(() => {
    axios.get("http://localhost:5000/api/student/leaderboard")
      .then(res => setData(res.data))
      .catch(err => console.log(err));
  }, []);

  return (
    <div style={{ marginTop: "30px" }}>
      <h2>Leaderboard</h2>

      {data.length === 0 ? (
        <p>No data</p>
      ) : (
        data.map((student, index) => (
          <div key={index} style={{ marginBottom: "10px" }}>
            <p>
              <b>Rank {index + 1}</b> | {student.email} | Marks: {student.totalMarks}
            </p>
          </div>
        ))
      )}
    </div>
  );
}

export default Leaderboard;