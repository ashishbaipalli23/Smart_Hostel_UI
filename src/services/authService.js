import api from "./api";
import { jwtDecode } from "jwt-decode";

class AuthService {
  async login(username, password) {
    try {
      // Demo credentials handling for quick testing without backend running
      if (username.startsWith("demo_")) {
        const roleMap = {
          "demo_admin": "ROLE_ADMIN",
          "demo_tenant": "ROLE_TENANT",
          "demo_staff": "ROLE_STAFF",
          "demo_super": "ROLE_SUPER_ADMIN"
        };
        const role = roleMap[username] || "ROLE_ADMIN";
        const userInfo = {
          username: username,
          name: username.replace("demo_", "").toUpperCase() + " User",
          email: `${username}@smarthostel.com`,
          phoneNumber: "+91 98765 43210",
          phone: "+91 98765 43210",
          role: role
        };
        sessionStorage.setItem("token", `mock_jwt_token_${role}`);
        sessionStorage.setItem("role", role);
        sessionStorage.setItem("user_info", JSON.stringify(userInfo));
        return { status: 200, msg: "Login successful (Demo Mode)", data: `mock_jwt_token_${role}` };
      }

      const response = await api.post("/v1/auth/login", {
        username,
        password,
      });

      if (response.data.status === 200 || response.data.data) {
        const token = response.data.data;
        sessionStorage.setItem("token", token);

        let userRole = "ROLE_TENANT";
        try {
          const decoded = jwtDecode(token);
          if (decoded && decoded.roles && decoded.roles.length > 0) {
            userRole = decoded.roles[0];
          } else if (decoded && decoded.role) {
            userRole = decoded.role;
          } else if (decoded && decoded.sub) {
            userRole = "ROLE_TENANT";
          }
        } catch (e) {
          console.warn("Could not decode JWT role");
        }

        sessionStorage.setItem("role", userRole);

        // Store user login info in session
        const userInfo = {
          username: username,
          email: username,
          name: username.includes("@") ? username.split("@")[0].toUpperCase() : username,
          phoneNumber: "+91 98765 43210",
          phone: "+91 98765 43210",
          role: userRole
        };
        sessionStorage.setItem("user_info", JSON.stringify(userInfo));

        return response.data;
      } else {
        throw new Error(response.data.msg || "Login failed");
      }
    } catch (error) {
      if (error.response && error.response.data) {
        throw new Error(error.response.data.msg || "Invalid credentials");
      }
      throw error;
    }
  }

  logout() {
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("role");
    sessionStorage.removeItem("user_info");
  }

  getToken() {
    return sessionStorage.getItem("token");
  }

  getUserRole() {
    const role = sessionStorage.getItem("role");
    if (role) return role;
    const user = this.getCurrentUser();
    if (user && user.role) return user.role;
    if (user && user.roles && user.roles.length > 0) return user.roles[0];
    return "ROLE_ADMIN";
  }

  setDemoRole(role) {
    sessionStorage.setItem("role", role);
  }

  getCurrentUser() {
    const stored = sessionStorage.getItem("user_info");
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch (e) {}
    }

    const token = this.getToken();
    if (!token) return null;

    try {
      const decoded = jwtDecode(token);
      return {
        username: decoded.sub || "user@smarthostel.com",
        email: decoded.sub || "user@smarthostel.com",
        name: decoded.sub ? decoded.sub.split("@")[0] : "Logged In User",
        phoneNumber: "+91 98765 43210",
        phone: "+91 98765 43210",
        role: this.getUserRole()
      };
    } catch (error) {
      return {
        username: "user@smarthostel.com",
        email: "user@smarthostel.com",
        name: "Logged In User",
        phoneNumber: "+91 98765 43210",
        role: this.getUserRole()
      };
    }
  }

  isAuthenticated() {
    const token = this.getToken();
    if (!token) return false;
    return true;
  }
}

export default new AuthService();
