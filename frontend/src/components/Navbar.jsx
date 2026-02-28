import { useNavigate } from "react-router-dom";
export default function Navbar() {
  const navigate = useNavigate();

const handleLogout = () => {
  localStorage.removeItem("token");
  navigate("/login");
};
  return (
    <div className="bg-purple-600 text-white p-4 flex justify-between items-center shadow-md">
      <h1 className="text-xl font-bold">AI Study Assistant</h1>
      <button
  onClick={handleLogout}
  className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600"
>
  Logout
</button>
      <div className="flex items-center gap-3">
        <span className="text-sm">Welcome, Harsh 👋</span>
        <div className="w-8 h-8 bg-white text-purple-600 rounded-full flex items-center justify-center font-bold">
          H
        </div>
      </div>
    </div>
  );
}