import bcrypt from 'bcryptjs';
import { ROLES } from './config.js';

// Setup Mock Data
const users = [];
const resources = [];

// Seed Default Users
const seedUsers = () => {
  const salt = bcrypt.genSaltSync(10);
  
  users.push({
    id: 'u1',
    name: 'Sarah Connor',
    email: 'admin@example.com',
    passwordHash: bcrypt.hashSync('Password123', salt),
    role: ROLES.ADMIN,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5).toISOString() // 5 days ago
  });

  users.push({
    id: 'u2',
    name: 'John Doe',
    email: 'editor@example.com',
    passwordHash: bcrypt.hashSync('Password123', salt),
    role: ROLES.EDITOR,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString() // 2 days ago
  });

  users.push({
    id: 'u3',
    name: 'Jane Smith',
    email: 'viewer@example.com',
    passwordHash: bcrypt.hashSync('Password123', salt),
    role: ROLES.VIEWER,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 12).toISOString() // 12 hours ago
  });
};

// Seed Default Resources (Projects/Documents)
const seedResources = () => {
  resources.push({
    id: 'r1',
    title: 'Project Antigravity Research',
    description: 'Top secret research details for advanced gravitational control propulsion systems.',
    status: 'Active',
    category: 'Research & Dev',
    owner: 'Sarah Connor',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString()
  });

  resources.push({
    id: 'r2',
    title: 'Q3 Product Marketing Launch Plan',
    description: 'Comprehensive marketing schedule, social media campaigns, and influencer partnerships.',
    status: 'In Review',
    category: 'Marketing',
    owner: 'John Doe',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString()
  });

  resources.push({
    id: 'r3',
    title: 'Q1 Financial Balance Sheet',
    description: 'Detailed analysis of corporate assets, liabilities, equity, and operational cash flows.',
    status: 'Approved',
    category: 'Finance',
    owner: 'Jane Smith',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 6).toISOString()
  });
};

// Execute seeding
seedUsers();
seedResources();

// Database Access Methods
export const db = {
  // Users
  users: {
    getAll: () => users.map(({ passwordHash, ...user }) => user),
    getById: (id) => {
      const user = users.find(u => u.id === id);
      if (!user) return null;
      const { passwordHash, ...safeUser } = user;
      return safeUser;
    },
    getByEmail: (email) => users.find(u => u.email.toLowerCase() === email.toLowerCase()),
    create: (userData) => {
      const id = 'u' + (users.length + 1);
      const salt = bcrypt.genSaltSync(10);
      const newUser = {
        id,
        name: userData.name,
        email: userData.email,
        passwordHash: bcrypt.hashSync(userData.password, salt),
        role: userData.role || ROLES.VIEWER,
        createdAt: new Date().toISOString()
      };
      users.push(newUser);
      const { passwordHash, ...safeUser } = newUser;
      return safeUser;
    },
    updateRole: (id, newRole) => {
      const user = users.find(u => u.id === id);
      if (!user) return null;
      user.role = newRole;
      const { passwordHash, ...safeUser } = user;
      return safeUser;
    },
    delete: (id) => {
      const index = users.findIndex(u => u.id === id);
      if (index === -1) return false;
      users.splice(index, 1);
      return true;
    }
  },

  // Resources (Documents/Projects)
  resources: {
    getAll: () => resources,
    getById: (id) => resources.find(r => r.id === id),
    create: (resourceData, ownerName) => {
      const id = 'r' + (resources.length + 1) + Math.random().toString(36).substring(2, 5);
      const newResource = {
        id,
        title: resourceData.title,
        description: resourceData.description,
        status: resourceData.status || 'Draft',
        category: resourceData.category || 'General',
        owner: ownerName,
        createdAt: new Date().toISOString()
      };
      resources.push(newResource);
      return newResource;
    },
    update: (id, resourceData) => {
      const resource = resources.find(r => r.id === id);
      if (!resource) return null;
      
      resource.title = resourceData.title !== undefined ? resourceData.title : resource.title;
      resource.description = resourceData.description !== undefined ? resourceData.description : resource.description;
      resource.status = resourceData.status !== undefined ? resourceData.status : resource.status;
      resource.category = resourceData.category !== undefined ? resourceData.category : resource.category;
      resource.updatedAt = new Date().toISOString();
      
      return resource;
    },
    delete: (id) => {
      const index = resources.findIndex(r => r.id === id);
      if (index === -1) return false;
      resources.splice(index, 1);
      return true;
    }
  }
};
