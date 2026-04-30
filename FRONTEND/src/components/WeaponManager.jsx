import React, { useState, useEffect } from 'react';
import { Crosshair, Plus, Edit2, Trash2, Save, X } from 'lucide-react';

export default function WeaponManager() {
  const [weapons, setWeapons] = useState([]);
  const [newName, setNewName] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState('');
  const [status, setStatus] = useState(null);

  const fetchWeapons = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/weapons');
      const data = await res.json();
      setWeapons(data);
    } catch (err) {
      setStatus({ type: 'error', msg: 'Failed to fetch weapons' });
    }
  };

  useEffect(() => {
    fetchWeapons();
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!newName.trim()) return;
    setStatus(null);
    try {
      const res = await fetch('http://localhost:5000/api/weapons', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ weapon_name: newName })
      });
      const data = await res.json();
      if (res.ok) {
        setStatus({ type: 'success', msg: 'Weapon added successfully' });
        setNewName('');
        fetchWeapons();
      } else {
        setStatus({ type: 'error', msg: data.error });
      }
    } catch (err) {
      setStatus({ type: 'error', msg: 'Failed to add weapon' });
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this weapon?")) return;
    try {
      const res = await fetch(`http://localhost:5000/api/weapons/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (res.ok) {
        setStatus({ type: 'success', msg: 'Weapon deleted successfully' });
        fetchWeapons();
      } else {
        setStatus({ type: 'error', msg: data.error });
      }
    } catch (err) {
      setStatus({ type: 'error', msg: 'Failed to delete weapon' });
    }
  };

  const handleEdit = (item) => {
    setEditingId(item.weapon_id);
    setEditName(item.weapon_name);
  };

  const handleSaveEdit = async (id) => {
    try {
      const res = await fetch(`http://localhost:5000/api/weapons/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ weapon_name: editName })
      });
      const data = await res.json();
      if (res.ok) {
        setStatus({ type: 'success', msg: 'Weapon updated successfully' });
        setEditingId(null);
        fetchWeapons();
      } else {
        setStatus({ type: 'error', msg: data.error });
      }
    } catch (err) {
      setStatus({ type: 'error', msg: 'Failed to update weapon' });
    }
  };

  return (
    <div className="glass-panel form-container" style={{ maxWidth: '800px' }}>
      <h2 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <Crosshair size={24} className="logo-icon" /> Manage Weapons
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

      <form onSubmit={handleAdd} style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
        <input 
          type="text" 
          value={newName} 
          onChange={(e) => setNewName(e.target.value)} 
          className="glass-input" 
          placeholder="New Weapon Name..." 
          style={{ flexGrow: 1, margin: 0 }} 
          required 
        />
        <button type="submit" className="btn-primary" style={{ padding: '0 1.5rem', display: 'flex', alignItems: 'center', gap: '5px' }}>
          <Plus size={18} /> Add Weapon
        </button>
      </form>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {weapons.map(item => (
          <div key={item.weapon_id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1rem', backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)' }}>
            
            {editingId === item.weapon_id ? (
              <div style={{ display: 'flex', gap: '10px', flexGrow: 1 }}>
                <input 
                  type="text" 
                  value={editName} 
                  onChange={(e) => setEditName(e.target.value)} 
                  className="glass-input" 
                  style={{ margin: 0, padding: '0.5rem', flexGrow: 1 }}
                />
                <button onClick={() => handleSaveEdit(item.weapon_id)} style={{ background: 'transparent', border: 'none', color: '#4ade80', cursor: 'pointer' }}><Save size={20} /></button>
                <button onClick={() => setEditingId(null)} style={{ background: 'transparent', border: 'none', color: '#f43f5e', cursor: 'pointer' }}><X size={20} /></button>
              </div>
            ) : (
              <>
                <div>
                  <span style={{ color: 'var(--text-muted)', marginRight: '1rem', fontSize: '0.9rem' }}>ID: {item.weapon_id}</span>
                  <span style={{ fontSize: '1.1rem', fontWeight: '500' }}>{item.weapon_name}</span>
                </div>
                <div style={{ display: 'flex', gap: '15px' }}>
                  <button onClick={() => handleEdit(item)} style={{ background: 'transparent', border: 'none', color: '#60a5fa', cursor: 'pointer' }}><Edit2 size={18} /></button>
                  <button onClick={() => handleDelete(item.weapon_id)} style={{ background: 'transparent', border: 'none', color: '#f43f5e', cursor: 'pointer' }}><Trash2 size={18} /></button>
                </div>
              </>
            )}
            
          </div>
        ))}
        {weapons.length === 0 && <p style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No weapons found.</p>}
      </div>
    </div>
  );
}
