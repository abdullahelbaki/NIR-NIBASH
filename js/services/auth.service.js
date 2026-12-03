/**
 * Authentication Service
 * Manages user accounts, login, register, logout, and session state
 */

const USERS_STORAGE_KEY = 'Nirnibash_Users_v1';
const SESSION_STORAGE_KEY = 'Nirnibash_Session_v1';

const AuthService = {
  // Initialize and load users from localStorage
  getUsers() {
    try {
      const stored = localStorage.getItem(USERS_STORAGE_KEY);
      if (stored) return JSON.parse(stored);
    } catch (e) {
      console.error("Error reading users", e);
    }
    // Store default accounts
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(DEFAULT_USERS));
    return DEFAULT_USERS;
  },

  saveUsers(users) {
    try {
      localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
    } catch (e) {
      console.error("Error saving users", e);
    }
  },

  // Check current session
  getCurrentUser() {
    try {
      const session = localStorage.getItem(SESSION_STORAGE_KEY);
      return session ? JSON.parse(session) : null;
    } catch (e) {
      return null;
    }
  },

  isAuthenticated() {
    return this.getCurrentUser() !== null;
  },

  // User Login
  login(usernameOrEmail, password) {
    const users = this.getUsers();
    const query = (usernameOrEmail || '').trim().toLowerCase();

    const user = users.find(u => 
      (u.username.toLowerCase() === query || u.email.toLowerCase() === query) &&
      u.password === password
    );

    if (!user) {
      throw new Error('ব্যবহারকারী নাম (Username) অথবা পাসওয়ার্ড ভুল হয়েছে!');
    }

    // Set Session
    const sessionUser = {
      id: user.id,
      name: user.name,
      username: user.username,
      email: user.email,
      role: user.role || 'ম্যানেজার'
    };
    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(sessionUser));
    return sessionUser;
  },

  // User Registration
  register({ name, username, email, password, role }) {
    const users = this.getUsers();
    const cleanUsername = username.trim().toLowerCase();
    const cleanEmail = email.trim().toLowerCase();

    if (users.some(u => u.username.toLowerCase() === cleanUsername)) {
      throw new Error('এই ব্যবহারকারী নাম (Username) ইতিমধ্যে ব্যবহৃত হয়েছে!');
    }
    if (users.some(u => u.email.toLowerCase() === cleanEmail)) {
      throw new Error('এই ইমেইল দিয়ে ইতিমধ্যে একটি অ্যাকাউন্ট রয়েছে!');
    }

    const newUser = {
      id: 'u-' + Date.now().toString().slice(-4),
      name: name.trim(),
      username: cleanUsername,
      email: cleanEmail,
      password: password,
      role: role || 'ম্যানেজার'
    };

    users.push(newUser);
    this.saveUsers(users);

    // Auto login new user
    return this.login(newUser.username, newUser.password);
  },

  // Logout
  logout() {
    localStorage.removeItem(SESSION_STORAGE_KEY);
  }
};
