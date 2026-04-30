import React, { useState, useEffect } from 'react';
import { AlertOctagon, Plus, Edit2, Trash2, Save, X } from 'lucide-react';

export default function CrimeManager() {
  const [crimes, setCrimes] = useState([]);
  
  // Create State
  const [newDesc, setNewDesc] = useState('');
  const [newDomain, setNewDomain] = useState('');
  
  // Edit State
  const [editingId, setEditingId] = useState(null);
  const [editDesc, setEditDesc] = useState('');
  const [editDomain, setEditDomain] = useState('');
  
  const [status, setStatus] = useState(null);

  const fetchCrimes = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/crime-codes');
      const data = await res.json();
      setCrimes(data);
    } catch (err) {
      setStatus({ type: 'error', msg: 'Failed to fetch crime codes' });
    }
  };

  useEffect(() => {
    fetchCrimes();
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!newDesc.trim()) return;
    setStatus(null);
    try {
      const res = await fetch('http://localhost:5000/api/crime-codes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ crime_description: newDesc, crime_domain: newDomain })
      });
      const data = await res.json();
      if (res.ok) {
        setStatus({ type: 'success', msg: 'Crime code added successfully' });
        setNewDesc('');
        setNewDomain('');
        fetchCrimes();
      } else {
        setStatus({ type: 'error', msg: data.error });
      }
    } catch (err) {
      setStatus({ type: 'error', msg: 'Failed to add crime code' });
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this crime code?")) return;
    try {
      const res = await fetch(`http://localhost:5000/api/crime-codes/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (res.ok) {
        setStatus({ type: 'success', msg: 'Crime code deleted successfully' });
        fetchCrimes();
      } else {
        setStatus({ type: 'error', msg: data.error });
      }
    } catch (err) {
      setStatus({ type: 'error', msg: 'Failed to delete crime code' });
    }
  };

  const handleEdit = (item) => {
    setEditingId(item.crime_code);
    setEditDesc(item.crime_description);
    setEditDomain(item.crime_domain || '');
  };

  const handleSaveEdit = async (id) => {
    try {
      const res = await fetch(`http://localhost:5000/api/crime-codes/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ crime_description: editDesc, crime_domain: editDomain })
      });
      const data = await res.json();
      if (res.ok) {
        setStatus({ type: 'success', msg: 'Crime code updated successfully' });
        setEditingId(null);
        fetchCrimes();
      } else {
        setStatus({ type: 'error', msg: data.error });
      }
    } catch (err) {
      setStatus({ type: 'error', msg: 'Failed to update crime code' });
    }
  };

  return (
    <div className="glass-panel form-container" style={{ maxWidth: '900px' }}>
      <h2 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <AlertOctagon size={24} className="logo-icon" /> Manage Crime Codes
      </h2>
      
      {status && (
        <div style={{
          padding: '1rem', marginBottom: '1.5rem', borderRadius: '8px', 
          backgroundColor: status.type === 'success' ? 'rgba(74, 222, 128, 0.2)' : 'rgba(244, 63, 94, 0.2)',
          border: `1px solid ${status.type === 'success' ? '#4ade80' : '#f43f5e'}`
        }}>
          {status.msg}
        </div>
      )}

      <form onSubmit={handleAdd} className="grid-2" style={{ marginBottom: '2rem' }}>
        <div className="input-group">
            <label>Description</label>
            <input 
            type="text" 
            value={newDesc} 
            onChange={(e) => setNewDesc(e.target.value)} 
            className="glass-input" 
            placeholder="e.g. Grand Theft Auto" 
            required 
            />
        </div>
        <div className="input-group">
            <label>Domain (Optional)</label>
            <input 
            type="text" 
            value={newDomain} 
            onChange={(e) => setNewDomain(e.target.value)} 
            className="glass-input" 
            placeholder="e.g. Property" 
            />
        </div>
        <button type="submit" className="btn-primary" style={{ gridColumn: '1 / -1', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '5px' }}>
          <Plus size={18} /> Add Crime Code
        </button>
      </form>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {crimes.map(item => (
          <div key={item.crime_code} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1rem', backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)' }}>
            
            {editingId === item.crime_code ? (
              <div style={{ display: 'flex', gap: '10px', flexGrow: 1, alignItems: 'center' }}>
                <input 
                  type="text" 
                  value={editDesc} 
                  onChange={(e) => setEditDesc(e.target.value)} 
                  className="glass-input" 
                  style={{ margin: 0, padding: '0.5rem', flexGrow: 2 }}
                />
                <input 
                  type="text" 
                  value={editDomain} 
                  onChange={(e) => setEditDomain(e.target.value)} 
                  className="glass-input" 
                  style={{ margin: 0, padding: '0.5rem', flexGrow: 1 }}
                />
                <button onClick={() => handleSaveEdit(item.crime_code)} style={{ background: 'transparent', border: 'none', color: '#4ade80', cursor: 'pointer' }}><Save size={20} /></button>
                <button onClick={() => setEditingId(null)} style={{ background: 'transparent', border: 'none', color: '#f43f5e', cursor: 'pointer' }}><X size={20} /></button>
              </div>
            ) : (
              <>
                <div style={{ flexGrow: 1 }}>
                  <span style={{ color: 'var(--text-muted)', marginRight: '1rem', fontSize: '0.9rem' }}>ID: {item.crime_code}</span>
                  <span style={{ fontSize: '1.1rem', fontWeight: '500', marginRight: '1rem' }}>{item.crime_description}</span>
                  <span style={{ fontSize: '0.85rem', color: '#94a3b8', background: 'rgba(255,255,255,0.1)', padding: '2px 8px', borderRadius: '12px' }}>
                    {item.crime_domain || 'Uncategorized'}
                  </span>
                </div>
                <div style={{ display: 'flex', gap: '15px' }}>
                  <button onClick={() => handleEdit(item)} style={{ background: 'transparent', border: 'none', color: '#60a5fa', cursor: 'pointer' }}><Edit2 size={18} /></button>
                  <button onClick={() => handleDelete(item.crime_code)} style={{ background: 'transparent', border: 'none', color: '#f43f5e', cursor: 'pointer' }}><Trash2 size={18} /></button>
                </div>
              </>
            )}
            
          </div>
        ))}
        {crimes.length === 0 && <p style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No crime codes found.</p>}
      </div>
    </div>
  );
}
