import axios from 'axios';
import { jwtDecode } from 'jwt-decode';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:9090/api';

class AuthService {
  async login(username, password) {
    try {
      const response = await axios.post(`${API_BASE_URL}/login`, {
        username,
        password
      });

      if (response.data.status === 200) {
        if (response.data.data) {
          const token = response.data.data;
          sessionStorage.setItem('token', token);

          // Decode token and set role in session storage
          try {
            const decoded = jwtDecode(token);
            if (decoded && decoded.roles && decoded.roles.length > 0) {
              sessionStorage.setItem('role', decoded.roles[0]);
            }
          } catch (e) {
            console.error("Failed to decode token for role extraction", e);
          }
        }
        return response.data;
      } else {
        throw new Error(response.data.msg || 'Login failed');
      }
    } catch (error) {
      if (error.response && error.response.data) {
        throw new Error(error.response.data.msg || 'Invalid credentials');
      }
      throw error;
    }
  }

  logout() {
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('role');
  }

  getToken() {
    return sessionStorage.getItem('token');
  }

  getCurrentUser() {
    const token = this.getToken();
    if (token) {
      try {
        return jwtDecode(token);
      } catch (error) {
        return null;
      }
    }
    return null;
  }

  isAuthenticated() {
    const user = this.getCurrentUser();
    if (!user) return false;

    // Check expiration
    if (user.exp * 1000 < Date.now()) {
      this.logout();
      return false;
    }
    return true;
  }
}

export default new AuthService();
