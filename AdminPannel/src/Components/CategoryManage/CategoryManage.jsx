import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FaCheckCircle,
  FaEdit,
  FaExclamationCircle,
  FaPlus,
  FaRedoAlt,
  FaSearch,
  FaTag,
  FaThLarge,
  FaTrash,
  FaTimes,
} from "react-icons/fa";
import "./CategoryManage.css";

const API_URL = (import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");
const CATEGORIES_URL = `${API_URL}/categories`;

const parseJsonResponse = async (res, fallbackMessage) => {
  const data = await res.json().catch(() => null);
  if (!res.ok || !data?.success) {
    throw new Error(data?.message || fallbackMessage);
  }
  return data;
};

const initialForm = {
  name: "",
  description: "",
  isActive: true,
};

const CategoryManage = () => {
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState("");

  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [search, setSearch] = useState("");
  const [busyId, setBusyId] = useState(null);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  const loadCategories = useCallback(async () => {
    try {
      setLoading(true);
      setFetchError("");
      const res = await fetch(CATEGORIES_URL);
      const result = await parseJsonResponse(res, "Failed to fetch categories");
      setCategories(Array.isArray(result.data) ? result.data : []);
    } catch (err) {
      setFetchError(err?.message || "Failed to load categories");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch(CATEGORIES_URL)
      .then((res) => parseJsonResponse(res, "Failed to fetch categories"))
      .then((result) => {
        if (!active) return;
        setCategories(Array.isArray(result.data) ? result.data : []);
        setFetchError("");
      })
      .catch((err) => {
        if (!active) return;
        setFetchError(err?.message || "Failed to load categories");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filteredCategories = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return categories;
    return categories.filter(
      (cat) =>
        cat.name?.toLowerCase().includes(q) ||
        cat.description?.toLowerCase().includes(q)
    );
  }, [categories, search]);

  const resetForm = () => {
    setForm(initialForm);
    setEditingId(null);
    setFormError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmedName = form.name.trim();
    if (!trimmedName) {
      setFormError("Category name is required");
      return;
    }

    try {
      setSubmitting(true);
      setFormError("");

      if (editingId) {
        const res = await fetch(`${CATEGORIES_URL}/${editingId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: trimmedName,
            description: form.description.trim(),
            isActive: form.isActive,
          }),
        });
        const result = await parseJsonResponse(res, "Failed to update category");
        const updated = result.data;
        setCategories((prev) =>
          prev.map((item) => (item._id === editingId ? updated : item))
        );
        setToast({ type: "success", message: "Category updated successfully" });
      } else {
        const res = await fetch(CATEGORIES_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: trimmedName,
            description: form.description.trim(),
            isActive: form.isActive,
          }),
        });
        const result = await parseJsonResponse(res, "Failed to save category");
        const created = result.data;
        setCategories((prev) => [created, ...prev]);
        setToast({ type: "success", message: "Category saved to database" });
      }

      resetForm();
    } catch (err) {
      const msg = err?.message || "Could not save category";
      setFormError(msg);
      setToast({ type: "error", message: msg });
    } finally {
      setSubmitting(false);
    }
  };

  const startEdit = (cat) => {
    setEditingId(cat._id);
    setForm({
      name: cat.name || "",
      description: cat.description || "",
      isActive: cat.isActive !== false,
    });
    setFormError("");
  };

  const handleToggleActive = async (cat) => {
    try {
      setBusyId(cat._id);
      const res = await fetch(`${CATEGORIES_URL}/${cat._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !cat.isActive }),
      });
      const result = await parseJsonResponse(res, "Failed to update status");
      const updated = result.data;
      setCategories((prev) =>
        prev.map((item) => (item._id === cat._id ? updated : item))
      );
      setToast({
        type: "success",
        message: `Category marked ${updated.isActive ? "Active" : "Inactive"}`,
      });
    } catch (err) {
      setToast({
        type: "error",
        message: err?.message || "Failed to update status",
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (cat) => {
    try {
      setBusyId(cat._id);
      const res = await fetch(`${CATEGORIES_URL}/${cat._id}`, {
        method: "DELETE",
      });
      await parseJsonResponse(res, "Failed to delete category");
      setCategories((prev) => prev.filter((item) => item._id !== cat._id));
      if (editingId === cat._id) resetForm();
      setToast({ type: "success", message: "Category deleted" });
    } catch (err) {
      setToast({
        type: "error",
        message: err?.message || "Failed to delete category",
      });
    } finally {
      setBusyId(null);
    }
  };

  return (
    <section className="CategoryManage">
      <header className="CategoryManage-header">
        <div className="CategoryManage-headerLeft">
          <div className="CategoryManage-headerIcon" aria-hidden="true">
            <FaThLarge />
          </div>
          <div>
            <h1 className="CategoryManage-heading">Product Categories</h1>
            <p className="CategoryManage-subheading">
              Add and manage categories synced with your database and product form
            </p>
          </div>
        </div>

        <button
          type="button"
          className="CategoryManage-navBtn"
          onClick={() => navigate("/products/add")}
        >
          <FaPlus />
          <span>Add Product</span>
        </button>
      </header>

      <div className="CategoryManage-grid">
        {/* Create / Edit Category Form */}
        <form className="CategoryManage-panel" onSubmit={handleSubmit} noValidate>
          <h2 className="CategoryManage-panelTitle">
            <span>{editingId ? "Edit Category" : "Add New Category"}</span>
          </h2>

          <div className="CategoryManage-field">
            <div className="CategoryManage-labelRow">
              <label htmlFor="category-name" className="CategoryManage-label">
                Category Name <span className="CategoryManage-required">*</span>
              </label>
              <span className="CategoryManage-counter">
                {form.name.length}/80
              </span>
            </div>
            <div
              className={`CategoryManage-inputWrap${
                formError ? " CategoryManage-inputWrap--invalid" : ""
              }`}
            >
              <span className="CategoryManage-inputIcon" aria-hidden="true">
                <FaTag />
              </span>
              <input
                id="category-name"
                type="text"
                className="CategoryManage-input"
                placeholder="e.g. Agarbatti, Dhoop Cones"
                maxLength={80}
                value={form.name}
                onChange={(e) => {
                  setForm((prev) => ({ ...prev, name: e.target.value }));
                  if (formError) setFormError("");
                }}
              />
            </div>
            {formError && <p className="CategoryManage-error">{formError}</p>}
          </div>

          <div className="CategoryManage-field">
            <div className="CategoryManage-labelRow">
              <label htmlFor="category-desc" className="CategoryManage-label">
                Description
              </label>
              <span className="CategoryManage-counter">
                {form.description.length}/300
              </span>
            </div>
            <textarea
              id="category-desc"
              className="CategoryManage-textarea"
              placeholder="Optional short description for this category"
              maxLength={300}
              value={form.description}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, description: e.target.value }))
              }
            />
          </div>

          <label className="CategoryManage-toggleRow">
            <span>
              <span className="CategoryManage-toggleLabel">Active Category</span>
              <span className="CategoryManage-toggleSub">
                Active categories appear in the Add Product dropdown
              </span>
            </span>
            <span className="CategoryManage-switch">
              <input
                type="checkbox"
                role="switch"
                aria-checked={form.isActive}
                className="CategoryManage-switchInput"
                checked={form.isActive}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, isActive: e.target.checked }))
                }
              />
              <span className="CategoryManage-switchTrack" aria-hidden="true">
                <span className="CategoryManage-switchThumb" />
              </span>
            </span>
          </label>

          <div className="CategoryManage-actions">
            {editingId && (
              <button
                type="button"
                className="CategoryManage-secondaryBtn"
                onClick={resetForm}
                disabled={submitting}
              >
                <FaTimes />
                <span>Cancel</span>
              </button>
            )}
            <button
              type="submit"
              className="CategoryManage-submitBtn"
              disabled={submitting}
            >
              <FaPlus />
              <span>
                {submitting
                  ? "Saving..."
                  : editingId
                  ? "Update Category"
                  : "Save Category"}
              </span>
            </button>
          </div>
        </form>

        {/* Categories List */}
        <div className="CategoryManage-panel">
          <h2 className="CategoryManage-panelTitle">
            <span>Saved Categories</span>
            <span className="CategoryManage-countBadge">
              {categories.length} total
            </span>
          </h2>

          <div className="CategoryManage-toolbar">
            <div className="CategoryManage-inputWrap CategoryManage-searchWrap">
              <span className="CategoryManage-inputIcon" aria-hidden="true">
                <FaSearch />
              </span>
              <input
                type="text"
                className="CategoryManage-input"
                placeholder="Search categories..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <button
              type="button"
              className="CategoryManage-refreshBtn"
              onClick={loadCategories}
              disabled={loading}
            >
              <FaRedoAlt />
              <span>Refresh</span>
            </button>
          </div>

          {loading ? (
            <div className="CategoryManage-empty">Loading categories...</div>
          ) : fetchError ? (
            <div className="CategoryManage-empty">
              <p className="CategoryManage-error">{fetchError}</p>
            </div>
          ) : filteredCategories.length === 0 ? (
            <div className="CategoryManage-empty">
              {categories.length === 0
                ? "No categories saved yet. Add your first category on the left."
                : "No categories match your search."}
            </div>
          ) : (
            <div className="CategoryManage-list">
              {filteredCategories.map((cat) => (
                <div key={cat._id} className="CategoryManage-item">
                  <div className="CategoryManage-itemInfo">
                    <div className="CategoryManage-itemTop">
                      <h3 className="CategoryManage-itemName">{cat.name}</h3>
                      {cat.slug && (
                        <span className="CategoryManage-slug">/{cat.slug}</span>
                      )}
                      <button
                        type="button"
                        className={`CategoryManage-status ${
                          cat.isActive
                            ? "CategoryManage-status--active"
                            : "CategoryManage-status--inactive"
                        }`}
                        onClick={() => handleToggleActive(cat)}
                        disabled={busyId === cat._id}
                        title="Click to toggle Active / Inactive"
                      >
                        {cat.isActive ? "Active" : "Inactive"}
                      </button>
                    </div>
                    {cat.description && (
                      <p className="CategoryManage-itemDesc">{cat.description}</p>
                    )}
                  </div>

                  <div className="CategoryManage-itemActions">
                    <button
                      type="button"
                      className="CategoryManage-iconBtn"
                      onClick={() => startEdit(cat)}
                      aria-label={`Edit ${cat.name}`}
                      disabled={busyId === cat._id}
                    >
                      <FaEdit />
                    </button>
                    <button
                      type="button"
                      className="CategoryManage-iconBtn CategoryManage-iconBtn--danger"
                      onClick={() => handleDelete(cat)}
                      aria-label={`Delete ${cat.name}`}
                      disabled={busyId === cat._id}
                    >
                      <FaTrash />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {toast && (
        <div
          className={`CategoryManage-toast CategoryManage-toast--${toast.type}`}
          role="status"
        >
          {toast.type === "error" ? <FaExclamationCircle /> : <FaCheckCircle />}
          <span>{toast.message}</span>
        </div>
      )}
    </section>
  );
};

export default CategoryManage;
