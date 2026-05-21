const API_BASE = 'http://localhost:5000/api';

// Create a listener queue for live API terminal monitoring in the UI
let apiLogListeners = [];

export const registerApiLogListener = (callback) => {
  apiLogListeners.push(callback);
  return () => {
    apiLogListeners = apiLogListeners.filter(cb => cb !== callback);
  };
};

const logApiCall = (method, url, status, reqBody = null, resBody = null) => {
  const logEntry = {
    id: Math.random().toString(36).substring(2, 9),
    timestamp: new Date().toLocaleTimeString(),
    method,
    url: url.replace(API_BASE, ''),
    status,
    reqBody,
    resBody,
    type: status >= 400 ? 'error' : status >= 300 ? 'warning' : 'success'
  };
  apiLogListeners.forEach(listener => listener(logEntry));
};

const request = async (method, path, body = null) => {
  const token = localStorage.getItem('rbac_token');
  const headers = {
    'Content-Type': 'application/json',
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const url = `${API_BASE}${path}`;
  const options = {
    method,
    headers,
  };

  if (body) {
    options.body = JSON.stringify(body);
  }

  try {
    const response = await fetch(url, options);
    let responseData = null;
    
    const text = await response.text();
    if (text) {
      try {
        responseData = JSON.parse(text);
      } catch (e) {
        responseData = text;
      }
    }

    logApiCall(method, url, response.status, body, responseData);

    if (!response.ok) {
      // Auto-purge stale or invalid sessions (e.g. after server reboot in-memory DB resets)
      if (response.status === 401 || (response.status === 404 && responseData?.error === 'User Not Found')) {
        localStorage.removeItem('rbac_token');
        localStorage.removeItem('rbac_user');
        setTimeout(() => {
          window.location.reload();
        }, 500);
      }

      // Throw formatted error
      const error = new Error(responseData?.message || 'Network response was not ok');
      error.status = response.status;
      error.error = responseData?.error || 'API Error';
      error.data = responseData;
      throw error;
    }

    return responseData;
  } catch (error) {
    if (!error.status) {
      logApiCall(method, url, 500, body, { message: error.message });
    }
    throw error;
  }
};

export const api = {
  // Authentication
  auth: {
    login: async (email, password) => {
      const data = await request('POST', '/auth/login', { email, password });
      if (data.token) {
        localStorage.setItem('rbac_token', data.token);
        localStorage.setItem('rbac_user', JSON.stringify(data.user));
      }
      return data;
    },
    register: async (name, email, password, role) => {
      const data = await request('POST', '/auth/register', { name, email, password, role });
      if (data.token) {
        localStorage.setItem('rbac_token', data.token);
        localStorage.setItem('rbac_user', JSON.stringify(data.user));
      }
      return data;
    },
    logout: () => {
      localStorage.removeItem('rbac_token');
      localStorage.removeItem('rbac_user');
      logApiCall('INFO', '/auth/logout', 200, null, { message: 'Logged out locally.' });
    },
    getCurrentUser: () => {
      const userStr = localStorage.getItem('rbac_user');
      try {
        return userStr ? JSON.parse(userStr) : null;
      } catch {
        return null;
      }
    },
    getToken: () => localStorage.getItem('rbac_token')
  },

  // Resource CRUD Operations (RBAC-protected)
  resources: {
    getAll: () => request('GET', '/resources'),
    getById: (id) => request('GET', `/resources/${id}`),
    create: (data) => request('POST', '/resources', data),
    update: (id, data) => request('PUT', `/resources/${id}`, data),
    delete: (id) => request('DELETE', `/resources/${id}`)
  },

  // User Management (Admin Only)
  users: {
    getAll: () => request('GET', '/users'),
    updateRole: (id, role) => request('PUT', `/users/${id}/role`, { role }),
    delete: (id) => request('DELETE', `/users/${id}`)
  },

  // Public/Info Metadata
  getInfo: () => request('GET', '/info')
};
