/**
 * PharmFlow API Client
 * Handles all communication with the backend server
 */

// API Configuration
const API_BASE_URL = window.location.hostname === 'localhost' 
  ? 'http://localhost:3000/api' 
  : `${window.location.origin}/api`;

class PharmFlowAPI {
  /**
   * Make authenticated API request
   */
  static async request(endpoint, options = {}) {
    const token = localStorage.getItem('token');
    
    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...(token && { 'Authorization': `Bearer ${token}` }),
        ...options.headers
      },
      ...options
    };
    
    try {
      const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
      
      // Handle 401 Unauthorized (token expired)
      if (response.status === 401) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/login.html';
        throw new Error('Session expired. Please login again.');
      }
      
      // Parse response
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || data.error || 'Request failed');
      }
      
      return data;
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  }

  // ====================================
  // Authentication
  // ====================================

  static async login(email, password) {
    const data = await this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });
    
    if (data.token) {
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
    }
    
    return data;
  }

  static async register(userData) {
    return await this.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData)
    });
  }

  static async logout() {
    try {
      await this.request('/auth/logout', { method: 'POST' });
    } finally {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login.html';
    }
  }

  static async getMe() {
    return await this.request('/auth/me');
  }

  static async updateProfile(updates) {
    return await this.request('/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(updates)
    });
  }

  static async changePassword(currentPassword, newPassword) {
    return await this.request('/auth/change-password', {
      method: 'POST',
      body: JSON.stringify({ currentPassword, newPassword })
    });
  }

  // ====================================
  // Patients
  // ====================================

  static async getPatients(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    return await this.request(`/patients${queryString ? '?' + queryString : ''}`);
  }

  static async getPatient(id) {
    return await this.request(`/patients/${id}`);
  }

  static async createPatient(patientData) {
    return await this.request('/patients', {
      method: 'POST',
      body: JSON.stringify(patientData)
    });
  }

  static async updatePatient(id, updates) {
    return await this.request(`/patients/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates)
    });
  }

  static async deletePatient(id) {
    return await this.request(`/patients/${id}`, {
      method: 'DELETE'
    });
  }

  static async searchPatients(query) {
    return await this.request(`/patients/search?q=${encodeURIComponent(query)}`);
  }

  // ====================================
  // Assessments
  // ====================================

  static async getAssessments(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    return await this.request(`/assessments${queryString ? '?' + queryString : ''}`);
  }

  static async getAssessment(id) {
    return await this.request(`/assessments/${id}`);
  }

  static async createAssessment(assessmentData) {
    return await this.request('/assessments', {
      method: 'POST',
      body: JSON.stringify(assessmentData)
    });
  }

  static async updateAssessment(id, updates) {
    return await this.request(`/assessments/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates)
    });
  }

  static async deleteAssessment(id) {
    return await this.request(`/assessments/${id}`, {
      method: 'DELETE'
    });
  }

  static async getFollowUps() {
    return await this.request('/assessments/followups');
  }

  // ====================================
  // Dashboard
  // ====================================

  static async getDashboardStats() {
    return await this.request('/dashboard/stats');
  }

  static async getRecentPatients(limit = 10) {
    return await this.request(`/dashboard/recent-patients?limit=${limit}`);
  }

  static async getFollowUpPatients() {
    return await this.request('/dashboard/followups-required');
  }
}

// Export for use in other files
window.PharmFlowAPI = PharmFlowAPI;
