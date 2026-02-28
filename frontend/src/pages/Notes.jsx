import { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";

export default function Notes() {

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [notes, setNotes] = useState([]);
  const [editId, setEditId] = useState(null);
  const [search, setSearch] = useState("");

  const navigate = useNavigate();

  const token = localStorage.getItem("token");

  /* ==============================
     PROTECT PAGE
  ============================== */
  useEffect(() => {

    if (!token) {
      navigate("/login");
    } else {
      fetchNotes();
    }

  }, []);

  /* ==============================
     FETCH NOTES (WITH TOKEN)
  ============================== */
  const fetchNotes = async () => {

    try {

      const res = await axios.get(
        "http://localhost:5000/api/notes",
        {
          headers: {
            Authorization: token
          }
        }
      );

      setNotes(res.data);

    } catch (error) {

      console.log("Fetch error:", error);

      if (error.response?.status === 401) {
        localStorage.removeItem("token");
        navigate("/login");
      }

    }

  };

  /* ==============================
     ADD OR UPDATE NOTE
  ============================== */
  const addNote = async () => {

    if (!title.trim() || !description.trim()) return;

    try {

      if (editId) {

        await axios.put(
          `http://localhost:5000/api/notes/${editId}`,
          { title, description },
          {
            headers: {
              Authorization: token
            }
          }
        );

        setEditId(null);

      } else {

        await axios.post(
          "http://localhost:5000/api/notes",
          { title, description },
          {
            headers: {
              Authorization: token
            }
          }
        );

      }

      setTitle("");
      setDescription("");
      fetchNotes();

    } catch (error) {

      console.log("Save error:", error);

    }

  };

  /* ==============================
     EDIT NOTE
  ============================== */
  const editNote = (note) => {

    setTitle(note.title);
    setDescription(note.description);
    setEditId(note._id);

  };

  /* ==============================
     DELETE NOTE
  ============================== */
  const deleteNote = async (id) => {

    try {

      await axios.delete(
        `http://localhost:5000/api/notes/${id}`,
        {
          headers: {
            Authorization: token
          }
        }
      );

      fetchNotes();

    } catch (error) {

      console.log("Delete error:", error);

    }

  };

  /* ==============================
     SEARCH FILTER
  ============================== */
  const filteredNotes = notes.filter(
    (note) =>
      note.title.toLowerCase().includes(search.toLowerCase()) ||
      note.description.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <Navbar />
      <div className="flex">
        <Sidebar />

        <div className="flex-1 p-8 bg-gray-100 min-h-screen">

          <h2 className="text-2xl font-bold mb-6">
            📝 My Notes
          </h2>

          {/* SEARCH */}
          <div className="mb-6">
            <input
              type="text"
              placeholder="🔍 Search notes..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full p-3 border rounded-lg"
            />
          </div>

          {/* FORM */}
          <div className="bg-white p-6 rounded-xl shadow-md mb-8">

            <input
              type="text"
              placeholder="Note Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full mb-4 p-3 border rounded-lg"
            />

            <textarea
              placeholder="Note Description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full mb-4 p-3 border rounded-lg"
            />

            <button
              onClick={addNote}
              className="bg-purple-600 text-white px-6 py-2 rounded-lg"
            >
              {editId ? "Update Note" : "Add Note"}
            </button>

          </div>

          {/* NOTES GRID */}
          <div className="grid grid-cols-3 gap-6">

            {filteredNotes.length === 0 ? (

              <p className="text-gray-500">
                No notes found.
              </p>

            ) : (

              filteredNotes.map((note) => (

                <div
                  key={note._id}
                  className="bg-white p-5 rounded-xl shadow-md relative"
                >

                  <h3 className="text-lg font-bold mb-2">
                    {note.title}
                  </h3>

                  <p className="text-gray-600 mb-3">
                    {note.description}
                  </p>

                  <p className="text-xs text-gray-400">
                    {new Date(note.createdAt).toLocaleDateString()}
                  </p>

                  <div className="absolute top-3 right-3 flex gap-2">

                    <button
                      onClick={() => editNote(note)}
                      className="text-blue-500"
                    >
                      ✏️
                    </button>

                    <button
                      onClick={() => deleteNote(note._id)}
                      className="text-red-500"
                    >
                      ❌
                    </button>

                  </div>

                </div>

              ))

            )}

          </div>

        </div>
      </div>
    </div>
  );
}