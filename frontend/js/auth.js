/**
 * PharmFlow Authentication Module
 * Handles user authentication state and permissions
 */

class PharmFlowAuth {
  /**
   * Check if user is authenticated
   */
  static isAuthenticated() {
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('user');
    return !!(token && user);
  }

  /**
   * Get current user
   */
  static getCurrentUser() {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  }

  /**
   * Require authentication (redirect if not authenticated)
   */
  static requireAuth() {
    if (!this.isAuthenticated()) {
      window.location.href = '/login.html';
      return false;
    }
    return true;
  }

  /**
   * Redirect if already authenticated
   */
  static redirectIfAuthenticated() {
    if (this.isAuthenticated()) {
      window.location.href = '/index.html';
      return true;
    }
    return false;
  }

  /**
   * Check if user has required role
   */
  static hasRole(...roles) {
    const user = this.getCurrentUser();
    if (!user) return false;
    return roles.includes(user.role);
  }

  /**
   * Get user display name
   */
  static getUserDisplayName() {
    const user = this.getCurrentUser();
    if (!user) return 'Guest';
    return `${user.first_name} ${user.last_name}`;
  }

  /**
   * Get user initials
   */
  static getUserInitials() {
    const user = this.getCurrentUser();
    if (!user) return '?';
    return `${user.first_name.charAt(0)}${user.last_name.charAt(0)}`.toUpperCase();
  }

  /**
   * Logout user
   */
  static async logout() {
    try {
      await PharmFlowAPI.logout();
    } catch (error) {
      console.error('Logout error:', error);
      // Clear local storage even if API call fails
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login.html';
    }
  }

  /**
   * Refresh user data from server
   */
  static async refreshUser() {
    try {
      const response = await PharmFlowAPI.getMe();
      localStorage.setItem('user', JSON.stringify(response.user));
      return response.user;
    } catch (error) {
      console.error('Failed to refresh user:', error);
      return null;
    }
  }

  /**
   * Update user info in local storage
   */
  static updateLocalUser(updates) {
    const user = this.getCurrentUser();
    if (user) {
      const updatedUser = { ...user, ...updates };
      localStorage.setItem('user', JSON.stringify(updatedUser));
    }
  }
}

// Export for use in other files
window.PharmFlowAuth = PharmFlowAuth;

// Initialize auth on page load
document.addEventListener('DOMContentLoaded', () => {
  // Skip auth check on login and register pages
  const publicPages = ['/login.html', '/register.html'];
  const currentPage = window.location.pathname;
  
  if (!publicPages.some(page => currentPage.endsWith(page))) {
    // Require authentication for all other pages
    PharmFlowAuth.requireAuth();
    
    // Display user info if user menu exists
    updateUserMenu();
  }
});

/**
 * Update user menu in header
 */
function updateUserMenu() {
  const userNameElement = document.getElementById('user-name');
  const userInitialsElement = document.getElementById('user-initials');
  const userRoleElement = document.getElementById('user-role');
  
  if (userNameElement) {
    userNameElement.textContent = PharmFlowAuth.getUserDisplayName();
  }
  
  if (userInitialsElement) {
    userInitialsElement.textContent = PharmFlowAuth.getUserInitials();
  }
  
  if (userRoleElement) {
    const user = PharmFlowAuth.getCurrentUser();
    if (user) {
      userRoleElement.textContent = user.role.charAt(0).toUpperCase() + user.role.slice(1);
    }
  }
}

/**
 * Setup logout button
 */
document.addEventListener('DOMContentLoaded', () => {
  const logoutBtn = document.getElementById('logout-btn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', async (e) => {
      e.preventDefault();
      
      if (confirm('Are you sure you want to logout?')) {
        try {
          await PharmFlowAuth.logout();
        } catch (error) {
          console.error('Logout failed:', error);
        }
      }
    });
  }
});
