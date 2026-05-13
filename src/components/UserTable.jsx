import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { getUsers, createUser, updateUser, deleteUser } from '../api/userService';
import './UserTable.css';

const ITEMS_PER_PAGE = 5;
const emptyForm      = { name: '', age: '', number: '', address: '' };

/* ── Highlight matched text ─────────────────────────────────── */
function highlight(text, query) {
  const str = String(text ?? '');
  if (!query.trim()) return str;
  const idx = str.toLowerCase().indexOf(query.toLowerCase().trim());
  if (idx === -1) return str;
  return (
    <>
      {str.slice(0, idx)}
      <mark className="hl">{str.slice(idx, idx + query.trim().length)}</mark>
      {str.slice(idx + query.trim().length)}
    </>
  );
}

/* ── Format field-level errors from API into a map ─────────── */
function toFieldErrors(apiErrors = []) {
  return apiErrors.reduce((acc, e) => {
    acc[e.field] = e.message;
    return acc;
  }, {});
}

export default function UserTable() {
  const navigate = useNavigate(); //  top level — fixed

  const [users,         setUsers]         = useState([]);
  const [form,          setForm]          = useState(emptyForm);
  const [fieldErrors,   setFieldErrors]   = useState({});
  const [serverError,   setServerError]   = useState('');
  const [editId,        setEditId]        = useState(null);
  const [showModal,     setShowModal]     = useState(false);
  const [loading,       setLoading]       = useState(false);
  const [submitting,    setSubmitting]    = useState(false);
  const [currentPage,   setCurrentPage]   = useState(1);
  const [search,        setSearch]        = useState('');

  /* ── Soft delete confirmation state ────────────────────────── */
  const [deleteTarget,  setDeleteTarget]  = useState(null);
  const [deleting,      setDeleting]      = useState(false);

  /* ── Fetch users ────────────────────────────────────────────── */
  const fetchUsers = useCallback(async (q = '') => {
    setLoading(true);
    setServerError('');
    try {
      const { data } = await getUsers(q);
      setUsers(data);
    } catch (err) {
      setServerError(err.response?.data?.message || 'Cannot connect to backend.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  /* ── Search ─────────────────────────────────────────────────── */
  const handleSearch = (e) => {
    const q = e.target.value;
    setSearch(q);
    setCurrentPage(1);
    fetchUsers(q);
  };

  const clearSearch = () => {
    setSearch('');
    setCurrentPage(1);
    fetchUsers('');
  };

  /* ── Pagination ─────────────────────────────────────────────── */
  const totalPages     = Math.max(1, Math.ceil(users.length / ITEMS_PER_PAGE));
  const displayedUsers = users.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  /* ── Modal helpers ──────────────────────────────────────────── */
  const openAdd = () => {
    setForm(emptyForm); setEditId(null);
    setFieldErrors({}); setServerError('');
    setShowModal(true);
  };

  const openEdit = (user) => {
    setForm({ name: user.name, age: user.age, number: user.number, address: user.address });
    setEditId(user._id);
    setFieldErrors({}); setServerError('');
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setFieldErrors({});
    setServerError('');
  };

  /* ── Submit (create or update) ──────────────────────────────── */
  const handleSubmit = async () => {
    setSubmitting(true);
    setFieldErrors({});
    setServerError('');
    try {
      if (editId) {
        await updateUser(editId, form);
      } else {
        await createUser(form);
      }
      closeModal();
      fetchUsers(search);
    } catch (err) {
      const data = err.response?.data;
      if (data?.errors) {
        setFieldErrors(toFieldErrors(data.errors));
      } else {
        setServerError(data?.message || 'Something went wrong.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  /* ── Delete: open confirmation modal ────────────────────────── */
  const handleDelete = (id, name) => {
    setDeleteTarget({ id, name });
  };

  /* ── Delete: confirmed ──────────────────────────────────────── */
  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await deleteUser(deleteTarget.id);
      setDeleteTarget(null);
      fetchUsers(search);
    } catch (err) {
      setServerError(err.response?.data?.message || 'Delete failed.');
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  /* ── Render ─────────────────────────────────────────────────── */
  return (
    <div className="container">
      <h2 className="title">User Management</h2>

      {serverError && !showModal && <div className="error-banner">{serverError}</div>}

      {/* Top Bar */}
      <div className="top-bar">
        <button className="btn btn-green" onClick={openAdd}>+ Add User</button>

        <div className="search-wrapper">
          <input
            className="search-input"
            type="text"
            placeholder="Search by ID (e.g. user_01)..."
            value={search}
            onChange={handleSearch}
          />
          {search && (
            <>
              <span className="search-count">
                {users.length} result{users.length !== 1 ? 's' : ''}
              </span>
              <span className="search-clear" onClick={clearSearch}>✕</span>
            </>
          )}
        </div>
      </div>

      {/* Table */}
      <table className="table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Age</th>
            <th>Number</th>
            <th>Address</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr className="empty-row"><td colSpan="6">Loading...</td></tr>
          ) : displayedUsers.length === 0 ? (
            <tr className="empty-row">
              <td colSpan="6">
                {search ? `No results for "${search}"` : 'No users found'}
              </td>
            </tr>
          ) : (
            displayedUsers.map((u, i) => {
              const rawId     = u.userId ?? ((currentPage - 1) * ITEMS_PER_PAGE + i + 1);
              const displayId = 'user_' + String(rawId).padStart(2, '0');
              return (
                <tr key={u._id}>
                  <td><span className="id-badge">{highlight(displayId, search)}</span></td>
                  <td>{u.name}</td>
                  <td>{u.age}</td>
                  <td>{u.number}</td>
                  <td>{u.address}</td>
                  <td>
                    <div className="action-cell">
                      <button className="btn btn-blue"   onClick={() => openEdit(u)}>Edit</button>
                      <button className="btn btn-orange" onClick={() => navigate(`/edit-address/${u._id}`)}>Edit Address</button>
                      <button className="btn btn-red"    onClick={() => handleDelete(u._id, u.name)}>Delete</button>
                    </div>
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>

      {/* Pagination */}
      {users.length > 0 && (
        <div className="pagination">
          <div className="pagination-info">
            Showing {Math.min((currentPage - 1) * ITEMS_PER_PAGE + 1, users.length)}–
            {Math.min(currentPage * ITEMS_PER_PAGE, users.length)} of {users.length} users
          </div>
          <div className="pagination-buttons">
            <button className="btn btn-gray"
              onClick={() => setCurrentPage(p => p - 1)}
              disabled={currentPage === 1}>◀ Prev</button>

            {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
              <button key={page}
                className={`page-btn ${currentPage === page ? 'active' : ''}`}
                onClick={() => setCurrentPage(page)}>
                {page}
              </button>
            ))}

            <button className="btn btn-gray"
              onClick={() => setCurrentPage(p => p + 1)}
              disabled={currentPage === totalPages}>Next ▶</button>
          </div>
        </div>
      )}

      {/* Add / Edit Modal */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal-box">
            <h3>{editId ? 'Update User' : 'Add User'}</h3>

            {serverError && <div className="error-banner">{serverError}</div>}

            {[
              { key: 'name',    label: 'Name',         type: 'text'   },
              { key: 'age',     label: 'Age',          type: 'number' },
              { key: 'number',  label: 'Phone Number', type: 'text'   },
              { key: 'address', label: 'Address',      type: 'text'   },
            ].map(({ key, label, type }) => (
              <div key={key} className="form-group">
                <label>{label}</label>
                <input
                  type={type}
                  placeholder={`Enter ${label.toLowerCase()}`}
                  value={form[key]}
                  className={fieldErrors[key] ? 'input-error' : ''}
                  onChange={e => {
                    setForm({ ...form, [key]: e.target.value });
                    setFieldErrors(prev => ({ ...prev, [key]: '' }));
                  }}
                />
                {fieldErrors[key] && (
                  <span className="field-error">⚠ {fieldErrors[key]}</span>
                )}
              </div>
            ))}

            <div className="modal-footer">
              <button className="btn btn-gray" onClick={closeModal} disabled={submitting}>
                Cancel
              </button>
              <button className="btn btn-green" onClick={handleSubmit} disabled={submitting}>
                {submitting ? 'Saving...' : editId ? 'Update' : 'Add'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="modal-overlay">
          <div className="modal-box delete-modal">
            <h3>Delete User?</h3>
            <p className="delete-msg">
              Are you sure you want to delete <strong>{deleteTarget.name}</strong>?
              <br />
              <span className="delete-note">This action cannot be undone.</span>
            </p>
            <div className="modal-footer">
              <button className="btn btn-gray" onClick={() => setDeleteTarget(null)} disabled={deleting}>
                Cancel
              </button>
              <button className="btn btn-red" onClick={confirmDelete} disabled={deleting}>
                {deleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}