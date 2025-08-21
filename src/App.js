import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { FaStar } from "react-icons/fa";
import { ChevronDownIcon } from "@heroicons/react/24/solid";
import "./App.css";

function App() {
  const [recipes, setRecipes] = useState([]);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(15);
  const [total, setTotal] = useState(0);
  const [selected, setSelected] = useState(null);
  const [filters, setFilters] = useState({ title: "", cuisine: "" });
  const [loading, setLoading] = useState(false);

const fetchRecipes = useCallback(async () => {
  setLoading(true);
  try {
    let url = `https://securin-recipe-assignment-backend.onrender.com/api/recipes?page=${page}&limit=${limit}`;
    if (filters.title || filters.cuisine) {
      const params = new URLSearchParams();
      if (filters.title) params.append("title", filters.title);
      if (filters.cuisine) params.append("cuisine", filters.cuisine);
      url = `https://securin-recipe-assignment-backend.onrender.com/api/recipes/search?${params.toString()}`;
    }
    const res = await axios.get(url);
    setRecipes(res.data.data || []);
    if (res.data.total !== undefined) {
      setTotal(res.data.total);
    } else {
      setTotal(res.data.data?.length || 0);
    }
  } catch (err) {
    console.error("❌ Error fetching recipes:", err.message);
  } finally {
    setLoading(false);
  }
}, [page, limit, filters]); // 👈 dependencies

useEffect(() => {
  fetchRecipes();
}, [fetchRecipes]); // 👈 now valid


  return (
    <div className="app-container">
      <h1 className="app-title">🍲 Recipe Explorer</h1>

      {/* Filters */}
      <div className="filter-container">
        <input
          type="text"
          placeholder="Search Title"
          className="input-field"
          value={filters.title}
          onChange={(e) => setFilters({ ...filters, title: e.target.value })}
        />
        <input
          type="text"
          placeholder="Search Cuisine"
          className="input-field"
          value={filters.cuisine}
          onChange={(e) => setFilters({ ...filters, cuisine: e.target.value })}
        />
      </div>

      {/* Table */}
      <div className="table-container">
        <table className="recipe-table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Cuisine</th>
              <th>Rating</th>
              <th>Total Time</th>
              <th>Serves</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="5" className="text-center">Loading...</td>
              </tr>
            ) : recipes.length === 0 ? (
              <tr>
                <td colSpan="5" className="text-center">No results found</td>
              </tr>
            ) : (
              recipes.map((r) => (
                <tr key={r.id} className="recipe-row" onClick={() => setSelected(r)}>
                  <td className="truncate">{r.title}</td>
                  <td>{r.cuisine}</td>
                  <td className="rating">
                    {[...Array(5)].map((_, i) => (
                      <FaStar
                        key={i}
                        className={i < Math.round(r.rating || 0) ? "star-filled" : "star-empty"}
                      />
                    ))}
                  </td>
                  <td>{r.total_time || "—"} mins</td>
                  <td>{r.serves || "—"}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="pagination-container">
        <div>
          <label>Rows per page: </label>
          <select
            value={limit}
            onChange={(e) => setLimit(Number(e.target.value))}
            className="select-box"
          >
            {[15, 20, 30, 50].map((n) => (
              <option key={n} value={n}>{n}</option>
            ))}
          </select>
        </div>
        <div className="pagination-buttons">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="btn"
          >
            Prev
          </button>
          <span>Page {page}</span>
          <button
            onClick={() => setPage((p) => p + 1)}
            disabled={page * limit >= total}
            className="btn"
          >
            Next
          </button>
        </div>
      </div>

      {/* Drawer */}
      {selected && (
        <div className="drawer-overlay">
          <div className="drawer">
            <button onClick={() => setSelected(null)} className="drawer-close">Close</button>
            <h2 className="drawer-title">
              {selected.title} <span className="drawer-subtitle">({selected.cuisine})</span>
            </h2>
            <p><strong>Description:</strong> {selected.description}</p>

            {/* Expandable times */}
            <details className="details">
              <summary className="details-summary">
                <span><strong>Total Time:</strong> {selected.total_time} mins</span>
                <ChevronDownIcon className="icon" />
              </summary>
              <p>Prep Time: {selected.prep_time} mins</p>
              <p>Cook Time: {selected.cook_time} mins</p>
            </details>

            {/* Nutrients */}
            <h3 className="nutrition-title">Nutrition</h3>
            <table className="nutrition-table">
              <tbody>
                {selected.nutrients &&
                  Object.entries(selected.nutrients).map(([k, v]) => (
                    <tr key={k}>
                      <td>{k}</td>
                      <td>{v}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
