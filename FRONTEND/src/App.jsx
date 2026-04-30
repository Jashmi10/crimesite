import React, { useState, useEffect } from 'react';
import { Shield, MapPin, Clock, Search, AlertOctagon, Crosshair, Users, Activity } from 'lucide-react';
import DataManagement from './components/DataManagement';
import { indianCities } from './indianCities';

function App() {
  const [activeTab, setActiveTab] = useState('predict'); // 'predict' or 'entry'
  const [cities, setCities] = useState([]);
  
  // Prediction Form State
  const [cityId, setCityId] = useState('');
  const [hour, setHour] = useState('07');
  const [minute, setMinute] = useState('30');
  const [ampm, setAmpm] = useState('PM');
  const [loading, setLoading] = useState(false);
  const [prediction, setPrediction] = useState(null);
  
  useEffect(() => {
    // Fetch cities on load
    fetch('https://crimesite-backend.onrender.com/api/cities')
      .then(res => res.json())
      .then(data => {
        if(data && Array.isArray(data) && data.length > 0){
          setCities(data);
        } else {
          // fallback to all Indian cities if DB is empty
          setCities(indianCities);
        }
      })
      .catch((err) => {
        console.error("Could not fetch cities, using fallback. Backend might not be connected.", err);
        setCities(indianCities);
      });
  }, []);

  const handlePredict = async (e) => {
    e.preventDefault();
    if (!cityId) {
      alert("Please select a city");
      return;
    }
    
    setLoading(true);
    
    try {
      const res = await fetch('https://crimesite-backend.onrender.com/api/predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ city_id: cityId, hour, minute, ampm })
      });
      
      const data = await res.json();
      setPrediction(data);
    } catch (error) {
      console.error("Prediction Error:", error);
      // Fallback dummy prediction if backend fails
      setTimeout(() => {
        setPrediction({
          crimes: [
            { type: 'Theft', likelihood: 'High' },
            { type: 'Assault', likelihood: 'Medium' }
          ],
          weapons: ['Knife', 'Firearm'],
          policeAllocation: '8 patrol units, 2 special units',
          vigilanceLevel: 'High',
          vigilanceDesc: 'High alert'
        });
      }, 800);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <nav>
        <div className="logo cursor-pointer" onClick={() => setActiveTab('predict')}>
          <Shield className="logo-icon" size={28} />
          <span>CRIMESITE</span>
        </div>
        <div className="nav-links">
          <button 
            className={`nav-btn ${activeTab === 'predict' ? 'active' : ''}`}
            onClick={() => setActiveTab('predict')}
          >
            Predictive Analytics
          </button>
          <button 
            className={`nav-btn ${activeTab === 'entry' ? 'active' : ''}`}
            onClick={() => setActiveTab('entry')}
          >
            Data Entry
          </button>
        </div>
      </nav>

      {activeTab === 'predict' && (
        <main className="animate-fade-in">
          <div className="header-container">
            <h1 className="title-glow">CRIMESITE</h1>
            <p className="tagline">"Predict. Prevent. Protect."</p>
            <p className="description">
              A dynamic crime analytics system that predicts crime trends and optimizes police resource allocation based on real-time and historical data.
            </p>
          </div>

          <div className="glass-panel form-container">
            <h2 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Search size={24} className="logo-icon" /> Analyze New Region
            </h2>
            
            <form onSubmit={handlePredict}>
              <div className="grid-2">
                <div className="input-group">
                  <label><MapPin size={16} style={{ display: 'inline', marginRight: '4px' }}/> City</label>
                  <select 
                    className="glass-input" 
                    value={cityId} 
                    onChange={(e) => setCityId(e.target.value)}
                    required
                  >
                    <option value="" disabled>Select City</option>
                    {cities.map((city) => (
                      <option key={city.city_id} value={city.city_id}>{city.city_name}</option>
                    ))}
                  </select>
                </div>
                
                <div className="input-group">
                  <label><Clock size={16} style={{ display: 'inline', marginRight: '4px' }}/> Time of Occurrence</label>
                  <div className="grid-time">
                    <select className="glass-input" value={hour} onChange={(e) => setHour(e.target.value)}>
                      {Array.from({length: 12}, (_, i) => i + 1).map(h => (
                        <option key={h} value={h.toString().padStart(2, '0')}>{h.toString().padStart(2, '0')}</option>
                      ))}
                    </select>
                    <select className="glass-input" value={minute} onChange={(e) => setMinute(e.target.value)}>
                      {Array.from({length: 60}, (_, i) => i).map(m => (
                        <option key={m} value={m.toString().padStart(2, '0')}>{m.toString().padStart(2, '0')}</option>
                      ))}
                    </select>
                    <select className="glass-input" value={ampm} onChange={(e) => setAmpm(e.target.value)}>
                      <option value="AM">AM</option>
                      <option value="PM">PM</option>
                    </select>
                  </div>
                </div>
              </div>
              
              <button type="submit" className="btn-primary" disabled={loading}>
                {loading ? 'Analyzing Trends...' : 'Analyze Crime Trends'}
              </button>
            </form>
          </div>

          {prediction && (
            <div className="dashboard animate-fade-in">
              <div className="glass-panel stat-card danger">
                <span className="stat-label"><AlertOctagon size={16} style={{display:'inline', marginRight:'4px'}}/> Most Likely Crimes</span>
                <div className="stat-value">
                  {prediction.crimes && prediction.crimes.length > 0 ? prediction.crimes[0].type : 'N/A'}
                </div>
                <div className="stat-subtext high">
                  {prediction.crimes && prediction.crimes.length > 0 ? `Likelihood: ${prediction.crimes[0].likelihood}` : ''}
                </div>
                {prediction.crimes && prediction.crimes.length > 1 && (
                  <div style={{marginTop: '0.5rem', fontSize: '0.9rem', color: 'var(--text-muted)'}}>
                    Also likely: {prediction.crimes[1].type} ({prediction.crimes[1].likelihood})
                  </div>
                )}
              </div>
              
              <div className="glass-panel stat-card warning">
                <span className="stat-label"><Crosshair size={16} style={{display:'inline', marginRight:'4px'}}/> Weapons Predicted</span>
                <div className="stat-value">
                  {prediction.weapons && prediction.weapons.length > 0 ? prediction.weapons[0] : 'None detected'}
                </div>
                <div className="stat-subtext">
                  {prediction.weapons && prediction.weapons.length > 1 ? `or ${prediction.weapons[1]}` : ''}
                </div>
              </div>

              <div className="glass-panel stat-card info">
                <span className="stat-label"><Users size={16} style={{display:'inline', marginRight:'4px'}}/> Recommended Allocation</span>
                <div className="stat-value" style={{fontSize: '1.25rem'}}>
                  {prediction.policeAllocation}
                </div>
                <div className="stat-subtext">Deploy immediately for mitigation</div>
              </div>

              <div className={`glass-panel stat-card ${prediction.vigilanceLevel === 'Critical' ? 'danger' : 'warning'}`}>
                <span className="stat-label"><Activity size={16} style={{display:'inline', marginRight:'4px'}}/> Vigilance Level</span>
                <div className="stat-value">{prediction.vigilanceLevel}</div>
                <div className={`stat-subtext ${prediction.vigilanceLevel === 'Critical' ? 'high' : ''}`}>
                  Requires: {prediction.vigilanceDesc || 'Monitoring'}
                </div>
              </div>
            </div>
          )}
        </main>
      )}

      {activeTab === 'entry' && (
        <main className="animate-fade-in">
           <DataManagement cities={cities} />
        </main>
      )}
    </>
  );
}

export default App;
