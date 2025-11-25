import React, { useState } from "react";
import AddStudent from "./AddStudent";
import RecognizeTest from "./RecognizeTest";

function App() {
  const [page, setPage] = useState("add");

  return (
    <div style={{ padding: 20 }}>
      <button onClick={() => setPage("add")}>Add Student</button>
      <button onClick={() => setPage("recognize")} style={{ marginLeft: 10 }}>
        Recognize Face
      </button>

      <hr />

      {page === "add" && <AddStudent />}
      {page === "recognize" && <RecognizeTest />}
    </div>
  );
}

export default App;
