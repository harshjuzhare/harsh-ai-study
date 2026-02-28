import { Routes, Route } from "react-router-dom";
import Dashboard from "./pages/Dashboard";
import Chatbot from "./pages/Chatbot";
import Notes from "./pages/Notes";
import Quiz from "./pages/Quiz";
import PDFSummary from "./pages/PDFSummary";
import Login from "./pages/Login";
import Register from "./pages/Register";
import { Navigate } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoutes";


function App() {
  return (
    <Routes>
      <Route
  path="/dashboard"
  element={
    <ProtectedRoute>
      <Dashboard />
    </ProtectedRoute>
  }
/>

<Route
  path="/notes"
  element={
    <ProtectedRoute>
      <Notes />
    </ProtectedRoute>
  }
/>
      <Route path="/" element={<Navigate to="/dashboard" />} />
      <Route path="/Dashboard" element={<Dashboard />} />
      <Route path="/chat" element={<Chatbot />} />
      <Route path="/notes" element={<Notes />} />
      <Route path="/quiz" element={<Quiz />} />
      <Route path="/pdf" element={<PDFSummary />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
    </Routes>
  );
}

export default App;