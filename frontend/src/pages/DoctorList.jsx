import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { hospitalAPI } from '../api/client';

function DoctorList() {
  const { hospitalId } = useParams();
  const navigate = useNavigate();
  const [hospital, setHospital] = useState(null);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchDoctors();
  }, [hospitalId]);

  const fetchDoctors = async () => {
    try {
      setLoading(true);
      const response = await hospitalAPI.getDoctors(hospitalId);
      setHospital(response.data.hospital);
      setDoctors(response.data.doctors);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleBookAppointment = (doctorId) => {
    navigate(`/book/${doctorId}`);
  };

  if (loading) {
    return (
      <div className="container">
        <div className="loading">Loading doctors...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container">
        <div className="error">
          <p>Error: {error}</p>
          <button onClick={fetchDoctors}>Retry</button>
          <button onClick={() => navigate('/')} style={{ marginLeft: '1rem' }}>
            Back to Hospitals
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <button onClick={() => navigate('/')} className="btn btn-secondary" style={{ marginBottom: '1rem' }}>
        ← Back to Hospitals
      </button>

      {hospital && (
        <div className="page-header">
          <h1>👨‍⚕️ Doctors at {hospital.name}</h1>
          <p>{hospital.address}, {hospital.city}</p>
        </div>
      )}

      <div className="doctor-list">
        {doctors.map((doctor) => (
          <div key={doctor.id} className="doctor-card">
            <div className="doctor-info">
              <div className="doctor-icon">👨‍⚕️</div>
              <div>
                <h3>{doctor.name}</h3>
                <p className="doctor-degree">{doctor.degree}</p>
                <p className="doctor-specialization">
                  <span className="badge">{doctor.specialization}</span>
                </p>
                {doctor.phone && (
                  <p className="text-secondary">📞 {doctor.phone}</p>
                )}
              </div>
            </div>
            <button
              className="btn btn-primary"
              onClick={() => handleBookAppointment(doctor.id)}
            >
              Book Appointment
            </button>
          </div>
        ))}
      </div>

      {doctors.length === 0 && (
        <div className="empty-state">
          <p>No doctors available at this hospital</p>
        </div>
      )}
    </div>
  );
}

export default DoctorList;
