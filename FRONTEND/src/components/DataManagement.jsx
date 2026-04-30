import React, { useState } from 'react';
import CrimeEntryForm from './CrimeEntryForm';
import CityManager from './CityManager';
import CrimeManager from './CrimeManager';
import WeaponManager from './WeaponManager';
import { Database, MapPin, AlertOctagon, Crosshair } from 'lucide-react';

export default function DataManagement({ cities }) {
  const [activeTab, setActiveTab] = useState('reports');

  return (
    <div className="animate-fade-in" style={{ width: '100%', maxWidth: '1200px', margin: '0 auto' }}>
      <div className="header-container" style={{ paddingBottom: '1rem' }}>
        <h1 className="title-glow" style={{ fontSize: '2.5rem' }}>Data Management</h1>
        <p className="description">Manage reference data and input new crime reports.</p>
      </div>

      <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', marginBottom: '2rem', flexWrap: 'wrap' }}>
        <button 
          className={`nav-btn ${activeTab === 'reports' ? 'active' : ''}`}
          onClick={() => setActiveTab('reports')}
          style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
        >
          <Database size={18} /> Crime Reports
        </button>
        <button 
          className={`nav-btn ${activeTab === 'cities' ? 'active' : ''}`}
          onClick={() => setActiveTab('cities')}
          style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
        >
          <MapPin size={18} /> Manage Cities
        </button>
        <button 
          className={`nav-btn ${activeTab === 'crimes' ? 'active' : ''}`}
          onClick={() => setActiveTab('crimes')}
          style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
        >
          <AlertOctagon size={18} /> Crime Codes
        </button>
        <button 
          className={`nav-btn ${activeTab === 'weapons' ? 'active' : ''}`}
          onClick={() => setActiveTab('weapons')}
          style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
        >
          <Crosshair size={18} /> Manage Weapons
        </button>
      </div>

      <div className="management-content">
        {activeTab === 'reports' && <CrimeEntryForm cities={cities} />}
        {activeTab === 'cities' && <CityManager />}
        {activeTab === 'crimes' && <CrimeManager />}
        {activeTab === 'weapons' && <WeaponManager />}
      </div>
    </div>
  );
}
