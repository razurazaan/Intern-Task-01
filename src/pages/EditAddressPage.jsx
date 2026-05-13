import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getUsers, updateAddress } from '../api/userService';
import '../components/UserTable.css';

export default function EditAddressPage() {
  const { id }       = useParams();
  const navigate     = useNavigate();

  const [address,   setAddress]   = useState('');
  const [userName,  setUserName]  = useState('');
  const [userId,    setUserId]    = useState('');
  const [error,     setError]     = useState('');
  const [loading,   setLoading]   = useState(true);
  const [saving,    setSaving]    = useState(false);

  /* ── Load user on mount ─────────────────────────────────────── */
  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await getUsers();
        const user = data.find(u => u._id === id);
        if (!user) { setError('User not found.'); return; }
        setAddress(user.address || '');
        setUserName(user.name);
        setUserId('user_' + String(user.userId).padStart(2, '0'));
      } catch {
        setError('Could not load user. Make sure backend is running.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  /* ── Save ───────────────────────────────────────────────────── */
  const handleSave = async () => {
    if (!address.trim()) { setError('Address cannot be empty.'); return; }
    if (address.trim().length < 5) { setError('Address must be at least 5 characters.'); return; }
    setSaving(true);
    setError('');
    try {
      await updateAddress(id, address.trim());
      navigate('/Intern-Task-01');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update address.');
    } finally {
      setSaving(false);
    }
  };

  /* ── Render ─────────────────────────────────────────────────── */
  if (loading) {
    return (
      <div className="container">
        <p style={{ textAlign: 'center', marginTop: '60px', color: '#888' }}>Loading</p>
      </div>
    );
  }

  return (
    <div className="container" style={{ maxWidth: '540px', margin: '60px auto' }}>

      {/* Header */}
      <div style={{ marginBottom: '28px' }}>
        <button
          className="btn btn-gray"
          style={{ marginBottom: '16px', fontSize: '13px' }}
          onClick={() => navigate('/Intern-Task-01')}
        >
          ← Back
        </button>
        <h2 className="title" style={{ marginBottom: '4px' }}> Edit Address</h2>
        <p style={{ color: '#777', fontSize: '14px', margin: 0 }}>
          <span className="id-badge" style={{ marginRight: '8px' }}>{userId}</span>
          {userName}
        </p>
      </div>

      {/* Error */}
      {error && <div className="error-banner" style={{ marginBottom: '16px' }}>{error}</div>}

      {/* Form */}
      <div className="form-group">
        <label style={{ fontWeight: '600', marginBottom: '6px', display: 'block' }}>
          Address
        </label>
        <input
          type="text"
          value={address}
          onChange={e => { setAddress(e.target.value); setError(''); }}
          placeholder="Enter new address"
          className={error ? 'input-error' : ''}
          style={{ width: '100%', fontSize: '15px', padding: '10px 12px' }}
          onKeyDown={e => e.key === 'Enter' && handleSave()}
          autoFocus
        />
        {error && <span className="field-error">{error}</span>}
      </div>

      {/* Buttons */}
      <div style={{ display: 'flex', gap: '10px', marginTop: '24px' }}>
        <button
          className="btn btn-gray"
          onClick={() => navigate('/Intern-Task-01')}
          disabled={saving}
          style={{ flex: 1 }}
        >
          Cancel
        </button>
        <button
          className="btn btn-green"
          onClick={handleSave}
          disabled={saving}
          style={{ flex: 2 }}
        >
          {saving ? 'Saving...' : 'Save Address'}
        </button>
      </div>
    </div>
  );
}