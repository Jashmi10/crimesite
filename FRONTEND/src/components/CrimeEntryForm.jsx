import React, { useState } from 'react';
import { ShieldAlert, Send, Database } from 'lucide-react';

export default function CrimeEntryForm({ cities }) {
  const [formData, setFormData] = useState({
    report_number: '',
    date_reported: '',
    date_of_occurrence: '',
    time_of_occurrence: '',
    victim_age: '',
    victim_gender: 'M',
    city_id: '',
    crime_code: '',
    weapon_id: '',
    deployment_id: ''
  });
  const [status, setStatus] = useState(null);
  const [crimeCodes, setCrimeCodes] = useState([]);
  const [weapons, setWeapons] = useState([]);

  React.useEffect(() => {
    fetch('http://localhost:5000/api/crime-codes')
      .then(res => res.json())
      .then(data => setCrimeCodes(Array.isArray(data) ? data : []))
      .catch(console.error);
      
    fetch('http://localhost:5000/api/weapons')
      .then(res => res.json())
      .then(data => setWeapons(Array.isArray(data) ? data : []))
      .catch(console.error);
  }, []);
  
  const handleChange = (e) => {
    setFormData({...formData, [e.target.name]: e.target.value});
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ type: 'loading', msg: 'Submitting record...' });
    
    try {
      const res = await fetch('http://localhost:5000/api/crimes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      
      const data = await res.json();
      if(res.ok) {
        setStatus({ type: 'success', msg: 'Crime record added successfully!' });
        setFormData({
            report_number: '', date_reported: '', date_of_occurrence: '',
            time_of_occurrence: '', victim_age: '', victim_gender: 'M', city_id: '',
            crime_code: '', weapon_id: '', deployment_id: ''
        });
      } else {
        setStatus({ type: 'error', msg: data.error || 'Failed to add record' });
      }
    } catch (err) {
      console.error(err);
      setStatus({ type: 'error', msg: 'Server error. Is the backend running?' });
    }
  };

  return (
    <>
      <div className="glass-panel form-container" style={{ maxWidth: '900px' }}>
        <h2 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <ShieldAlert size={24} className="logo-icon" /> New Crime Report
        </h2>
        
        {status && (
          <div style={{
            padding: '1rem', marginBottom: '1.5rem', borderRadius: '8px', 
            backgroundColor: status.type === 'success' ? 'rgba(74, 222, 128, 0.2)' : status.type === 'error' ? 'rgba(244, 63, 94, 0.2)' : 'rgba(59, 130, 246, 0.2)',
            border: `1px solid ${status.type === 'success' ? '#4ade80' : status.type === 'error' ? '#f43f5e' : '#3b82f6'}`
          }}>
            {status.msg}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="grid-2">
             <div className="input-group">
               <label>Report Number (ID)</label>
               <input type="number" name="report_number" value={formData.report_number} onChange={handleChange} className="glass-input" required />
             </div>
             
             <div className="input-group">
               <label>City</label>
               <select name="city_id" value={formData.city_id} onChange={handleChange} className="glass-input" required>
                 <option value="" disabled>Select City</option>
                 {cities.map((city) => (
                    <option key={city.city_id} value={city.city_id}>{city.city_name}</option>
                 ))}
               </select>
             </div>

             <div className="input-group">
               <label>Date Reported</label>
               <input type="date" name="date_reported" value={formData.date_reported} onChange={handleChange} className="glass-input" required />
             </div>

             <div className="input-group">
               <label>Date of Occurrence</label>
               <input type="date" name="date_of_occurrence" value={formData.date_of_occurrence} onChange={handleChange} className="glass-input" required />
             </div>

             <div className="input-group">
               <label>Time of Occurrence</label>
               <input type="time" name="time_of_occurrence" value={formData.time_of_occurrence} onChange={handleChange} className="glass-input" required />
             </div>

             <div className="input-group">
               <label>Victim Age</label>
               <input type="number" name="victim_age" value={formData.victim_age} onChange={handleChange} className="glass-input" />
             </div>

             <div className="input-group">
               <label>Victim Gender</label>
               <select name="victim_gender" value={formData.victim_gender} onChange={handleChange} className="glass-input">
                 <option value="M">Male (M)</option>
                 <option value="F">Female (F)</option>
                 <option value="O">Other (O)</option>
               </select>
             </div>

             <div className="input-group">
               <label>Crime Code</label>
               <select name="crime_code" value={formData.crime_code} onChange={handleChange} className="glass-input" required>
                 <option value="" disabled>Select Crime</option>
                 {crimeCodes.map((c) => (
                    <option key={c.crime_code} value={c.crime_code}>{c.crime_description}</option>
                 ))}
               </select>
             </div>

             <div className="input-group">
               <label>Weapon</label>
               <select name="weapon_id" value={formData.weapon_id} onChange={handleChange} className="glass-input" required>
                 <option value="" disabled>Select Weapon</option>
                 {weapons.map((w) => (
                    <option key={w.weapon_id} value={w.weapon_id}>{w.weapon_name}</option>
                 ))}
               </select>
             </div>

             <div className="input-group">
               <label>Deployment ID</label>
               <input type="number" name="deployment_id" value={formData.deployment_id} onChange={handleChange} className="glass-input" required placeholder="e.g. 1" />
             </div>
          </div>
          
          <button type="submit" className="btn-primary" style={{ marginTop: '1rem' }}>
            <Database size={20} /> Save to Database
          </button>
        </form>
      </div>
    </>
  );
}
