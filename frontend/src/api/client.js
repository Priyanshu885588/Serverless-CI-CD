import axios from 'axios';

// Create Axios instance with base configuration
const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - add any custom headers or logging
apiClient.interceptors.request.use(
  (config) => {
    // Can add auth tokens here if needed
    console.log(`API Request: ${config.method.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => {
    console.error('Request error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor - handle errors globally
apiClient.interceptors.response.use(
  (response) => {
    console.log(`API Response: ${response.config.url} - Status: ${response.status}`);
    return response.data; // Return only the data portion
  },
  (error) => {
    // Handle different error scenarios
    if (error.response) {
      // Server responded with error status
      console.error('API Error Response:', error.response.data);
      const message = error.response.data.message || 'An error occurred';
      return Promise.reject(new Error(message));
    } else if (error.request) {
      // Request made but no response
      console.error('No response received:', error.request);
      return Promise.reject(new Error('No response from server. Please check your connection.'));
    } else {
      // Error in request setup
      console.error('Request setup error:', error.message);
      return Promise.reject(error);
    }
  }
);

// API service functions
export const hospitalAPI = {
  getAll: () => apiClient.get('/hospitals'),
  getById: (id) => apiClient.get(`/hospitals/${id}`),
  getDoctors: (id) => apiClient.get(`/hospitals/${id}/doctors`),
};

export const doctorAPI = {
  getAll: () => apiClient.get('/doctors'),
  getById: (id) => apiClient.get(`/doctors/${id}`),
  getAvailableSlots: (id, date) => apiClient.get(`/doctors/${id}/available-slots?date=${date}`),
};

export const patientAPI = {
  getAll: () => apiClient.get('/patients'),
  getById: (id) => apiClient.get(`/patients/${id}`),
  create: (data) => apiClient.post('/patients', data),
};

export const appointmentAPI = {
  create: (data) => apiClient.post('/appointments', data),
  getById: (id) => apiClient.get(`/appointments/${id}`),
  createFollowUp: (id, data) => apiClient.post(`/appointments/${id}/follow-up`, data),
  getPatientHistory: (patientId) => apiClient.get(`/appointments/patient/${patientId}`),
  updateSummary: (id, data) => apiClient.put(`/appointments/${id}/summary`, data),
  updateStatus: (id, data) => apiClient.put(`/appointments/${id}/status`, data),
};

export default apiClient;
