import "./App.css";
import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
import { Task } from "./Task";

function App() {
  return (
    <div className="App">
      
      <Router>

        <Routes>
          <Route path="/" element={<Task />} />
        </Routes>
      </Router>

      
    </div>
  );
}

export default App;