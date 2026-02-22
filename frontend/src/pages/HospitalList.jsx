import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { hospitalAPI } from '../api/client';

function HospitalList() {
  const [hospitals, setHospitals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchHospitals();
  }, []);

  const fetchHospitals = async () => {
    try {
      setLoading(true);
      const response = await hospitalAPI.getAll();
      setHospitals(response.data);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleHospitalClick = (hospitalId) => {
    navigate(`/hospitals/${hospitalId}/doctors`);
  };

  if (loading) {
    return (
      <div className="container">
        <div className="loading">Loading hospitals...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container">
        <div className="error">
          <p>Error: {error}</p>
          <button onClick={fetchHospitals}>Retry</button>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="page-header">
        <h1>🏥 Hospitals</h1>
        <p>Select a hospital to view available doctors</p>
      </div>

      <div className="card-grid">
        {hospitals.map((hospital) => (
          <div
            key={hospital.id}
            className="card clickable"
            onClick={() => handleHospitalClick(hospital.id)}
          >
            <div className="card-icon">🏥</div>
            <h3>{hospital.name}</h3>
            <p className="text-secondary">{hospital.address}</p>
            <p className="text-secondary">{hospital.city}</p>
            {hospital.phone && (
              <p className="text-secondary">📞 {hospital.phone}</p>
            )}
            <button className="btn btn-primary" style={{ marginTop: '1rem' }}>
              View Doctors
            </button>
          </div>
        ))}
      </div>

      {hospitals.length === 0 && (
        <div className="empty-state">
          <p>No hospitals available</p>
        </div>
      )}
    </div>
  );
}

export default HospitalList;
