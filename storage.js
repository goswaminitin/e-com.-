/* =============================================
   FITPULSE — Storage Service (Data Abstraction Layer)
   
   This module abstracts all data operations.
   Currently uses LocalStorage — swap this file's
   implementation to connect any backend:
   
   → Firebase Firestore
   → MongoDB + Express REST API
   → Supabase PostgreSQL
   → MySQL + Express
   
   All methods return Promises for future async
   compatibility with real API calls.
   ============================================= */

const StorageService = (() => {
  'use strict';

  // ---- Configuration ----
  // FUTURE: Replace with actual API base URL
  // const API_BASE = 'http://localhost:3000/api';

  // ---- Storage Keys ----
  const KEYS = {
    USERS: 'fitpulse_users',
    CURRENT_USER: 'fitpulse_current_user',
    SESSION_TOKEN: 'fitpulse_session_token',
    WORKOUTS: 'fitpulse_workouts',
    BMI_HISTORY: 'fitpulse_bmi_history',
    SETTINGS: 'fitpulse_settings',
  };

  // ---- Helper: Generate unique ID ----
  function generateId(prefix = 'id') {
    return `${prefix}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  // ---- Helper: Get from LocalStorage ----
  function _get(key) {
    try {
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error(`[StorageService] Error reading ${key}:`, error);
      return null;
    }
  }

  // ---- Helper: Set to LocalStorage ----
  function _set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (error) {
      console.error(`[StorageService] Error writing ${key}:`, error);
      return false;
    }
  }

  // ---- Helper: Simulate network delay (remove when using real API) ----
  function _simulateDelay(ms = 300) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /* ---- FUTURE: HTTP Client Helper ----
   * Uncomment when connecting to a real REST API
   *
   * async function _apiRequest(method, endpoint, body = null) {
   *   const token = _get(KEYS.SESSION_TOKEN);
   *   const headers = {
   *     'Content-Type': 'application/json',
   *     ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
   *   };
   *   const response = await fetch(`${API_BASE}${endpoint}`, {
   *     method,
   *     headers,
   *     body: body ? JSON.stringify(body) : null,
   *   });
   *   if (!response.ok) {
   *     const error = await response.json();
   *     throw new Error(error.message || 'API request failed');
   *   }
   *   return response.json();
   * }
   */

  // =============================================
  // USER OPERATIONS
  // =============================================

  /**
   * Get all users
   * 
   * FUTURE API: GET /api/users
   * FIREBASE:   firebase.firestore().collection('users').get()
   * SUPABASE:   supabase.from('users').select('*')
   */
  async function getUsers() {
    await _simulateDelay(100);
    return _get(KEYS.USERS) || [];
  }

  /**
   * Get a single user by ID
   * 
   * FUTURE API: GET /api/users/:id
   * FIREBASE:   firebase.firestore().collection('users').doc(id).get()
   * SUPABASE:   supabase.from('users').select('*').eq('id', id).single()
   */
  async function getUser(userId) {
    await _simulateDelay(100);
    const users = _get(KEYS.USERS) || [];
    return users.find(u => u.id === userId) || null;
  }

  /**
   * Find user by email
   * 
   * FUTURE API: GET /api/users?email=...
   * FIREBASE:   firebase.firestore().collection('users').where('email', '==', email).get()
   * SUPABASE:   supabase.from('users').select('*').eq('email', email).single()
   */
  async function getUserByEmail(email) {
    await _simulateDelay(100);
    const users = _get(KEYS.USERS) || [];
    return users.find(u => u.email.toLowerCase() === email.toLowerCase()) || null;
  }

  /**
   * Create a new user
   * 
   * FUTURE API: POST /api/users
   * FIREBASE:   firebase.firestore().collection('users').add(userData)
   * SUPABASE:   supabase.from('users').insert(userData)
   */
  async function createUser(userData) {
    await _simulateDelay(200);
    const users = _get(KEYS.USERS) || [];

    // Check if email already exists
    if (users.some(u => u.email.toLowerCase() === userData.email.toLowerCase())) {
      throw new Error('A user with this email already exists.');
    }

    const newUser = {
      id: generateId('usr'),
      username: userData.username,
      email: userData.email,
      password: userData.password, // NOTE: In production, NEVER store plain text passwords
      joinedDate: new Date().toISOString(),
      avatar: null,
      bio: '',
      goals: [],
    };

    users.push(newUser);
    _set(KEYS.USERS, users);
    return newUser;
  }

  /**
   * Update user profile
   * 
   * FUTURE API: PUT /api/users/:id
   * FIREBASE:   firebase.firestore().collection('users').doc(id).update(updates)
   * SUPABASE:   supabase.from('users').update(updates).eq('id', id)
   */
  async function updateUser(userId, updates) {
    await _simulateDelay(200);
    const users = _get(KEYS.USERS) || [];
    const index = users.findIndex(u => u.id === userId);

    if (index === -1) {
      throw new Error('User not found.');
    }

    users[index] = { ...users[index], ...updates };
    _set(KEYS.USERS, users);
    return users[index];
  }

  // =============================================
  // SESSION MANAGEMENT
  // =============================================

  /**
   * Save current session
   * 
   * FUTURE: Replace with JWT tokens / Firebase Auth tokens
   * The session object stores the authenticated user's ID
   */
  function saveSession(userId) {
    const token = generateId('tok');
    _set(KEYS.SESSION_TOKEN, token);
    _set(KEYS.CURRENT_USER, userId);
    return token;
  }

  /**
   * Get current session
   * 
   * FUTURE: Validate JWT token / Firebase Auth state
   */
  function getSession() {
    const token = _get(KEYS.SESSION_TOKEN);
    const userId = _get(KEYS.CURRENT_USER);
    if (token && userId) {
      return { token, userId };
    }
    return null;
  }

  /**
   * Clear session (logout)
   * 
   * FUTURE: Invalidate JWT / Firebase signOut()
   */
  function clearSession() {
    localStorage.removeItem(KEYS.SESSION_TOKEN);
    localStorage.removeItem(KEYS.CURRENT_USER);
  }

  // =============================================
  // WORKOUT OPERATIONS
  // =============================================

  /**
   * Save a workout log
   * 
   * FUTURE API: POST /api/workouts
   * FIREBASE:   firebase.firestore().collection('workoutLogs').add(data)
   * SUPABASE:   supabase.from('workout_logs').insert(data)
   */
  async function saveWorkout(workoutData) {
    await _simulateDelay(200);
    const workouts = _get(KEYS.WORKOUTS) || [];

    const newWorkout = {
      id: generateId('wk'),
      userId: workoutData.userId,
      workoutName: workoutData.workoutName,
      caloriesBurned: Number(workoutData.caloriesBurned),
      duration: Number(workoutData.duration),
      date: workoutData.date || new Date().toISOString(),
      type: workoutData.type || 'general',
    };

    workouts.push(newWorkout);
    _set(KEYS.WORKOUTS, workouts);
    return newWorkout;
  }

  /**
   * Get workouts for a user
   * 
   * FUTURE API: GET /api/workouts?userId=...
   * FIREBASE:   firebase.firestore().collection('workoutLogs').where('userId', '==', uid).get()
   * SUPABASE:   supabase.from('workout_logs').select('*').eq('user_id', uid)
   */
  async function getWorkouts(userId) {
    await _simulateDelay(150);
    const workouts = _get(KEYS.WORKOUTS) || [];
    return workouts
      .filter(w => w.userId === userId)
      .sort((a, b) => new Date(b.date) - new Date(a.date));
  }

  /**
   * Delete a workout
   * 
   * FUTURE API: DELETE /api/workouts/:id
   * FIREBASE:   firebase.firestore().collection('workoutLogs').doc(id).delete()
   * SUPABASE:   supabase.from('workout_logs').delete().eq('id', id)
   */
  async function deleteWorkout(workoutId) {
    await _simulateDelay(150);
    const workouts = _get(KEYS.WORKOUTS) || [];
    const filtered = workouts.filter(w => w.id !== workoutId);
    _set(KEYS.WORKOUTS, filtered);
    return true;
  }

  // =============================================
  // BMI HISTORY OPERATIONS
  // =============================================

  /**
   * Save a BMI record
   * 
   * FUTURE API: POST /api/bmi
   * FIREBASE:   firebase.firestore().collection('bmiHistory').add(data)
   * SUPABASE:   supabase.from('bmi_history').insert(data)
   */
  async function saveBMI(bmiData) {
    await _simulateDelay(200);
    const history = _get(KEYS.BMI_HISTORY) || [];

    const newRecord = {
      id: generateId('bmi'),
      userId: bmiData.userId,
      bmi: Number(bmiData.bmi.toFixed(1)),
      height: Number(bmiData.height),
      weight: Number(bmiData.weight),
      date: new Date().toISOString(),
      unit: bmiData.unit || 'metric',
    };

    history.push(newRecord);
    _set(KEYS.BMI_HISTORY, history);
    return newRecord;
  }

  /**
   * Get BMI history for a user
   * 
   * FUTURE API: GET /api/bmi?userId=...
   * FIREBASE:   firebase.firestore().collection('bmiHistory').where('userId', '==', uid).get()
   * SUPABASE:   supabase.from('bmi_history').select('*').eq('user_id', uid)
   */
  async function getBMIHistory(userId) {
    await _simulateDelay(150);
    const history = _get(KEYS.BMI_HISTORY) || [];
    return history
      .filter(h => h.userId === userId)
      .sort((a, b) => new Date(b.date) - new Date(a.date));
  }

  // =============================================
  // AGGREGATE DATA
  // =============================================

  /**
   * Fetch all user data (profile + workouts + BMI)
   * 
   * FUTURE API: GET /api/users/:id/dashboard
   * Useful for loading the dashboard in one call
   */
  async function fetchUserData(userId) {
    const [user, workouts, bmiHistory] = await Promise.all([
      getUser(userId),
      getWorkouts(userId),
      getBMIHistory(userId),
    ]);

    return {
      user,
      workouts,
      bmiHistory,
      stats: {
        totalWorkouts: workouts.length,
        totalCalories: workouts.reduce((sum, w) => sum + w.caloriesBurned, 0),
        totalMinutes: workouts.reduce((sum, w) => sum + w.duration, 0),
        latestBMI: bmiHistory.length > 0 ? bmiHistory[0].bmi : null,
      },
    };
  }

  // =============================================
  // SEED DEMO DATA (Run on first visit)
  // =============================================

  function seedDemoData() {
    const existingUsers = _get(KEYS.USERS);
    if (existingUsers && existingUsers.length > 0) {
      return; // Already seeded
    }

    console.log('[StorageService] Seeding demo data...');

    // Demo user
    const demoUser = {
      id: 'usr_demo_001',
      username: 'FitnessPro',
      email: 'demo@fitpulse.com',
      password: 'demo123',
      joinedDate: '2025-01-15T10:30:00Z',
      avatar: null,
      bio: 'Fitness enthusiast on a journey to greatness. 💪',
      goals: ['Lose weight', 'Build muscle', 'Improve endurance'],
    };

    // Demo workouts
    const demoWorkouts = [
      { id: 'wk_demo_001', userId: 'usr_demo_001', workoutName: 'Full Body Burn', caloriesBurned: 250, duration: 30, date: '2026-06-01T07:00:00Z', type: 'strength' },
      { id: 'wk_demo_002', userId: 'usr_demo_001', workoutName: 'HIIT Cardio Blast', caloriesBurned: 400, duration: 25, date: '2026-05-30T06:30:00Z', type: 'cardio' },
      { id: 'wk_demo_003', userId: 'usr_demo_001', workoutName: 'Yoga Flow', caloriesBurned: 180, duration: 45, date: '2026-05-28T18:00:00Z', type: 'flexibility' },
      { id: 'wk_demo_004', userId: 'usr_demo_001', workoutName: 'Core Destroyer', caloriesBurned: 200, duration: 20, date: '2026-05-27T07:15:00Z', type: 'core' },
      { id: 'wk_demo_005', userId: 'usr_demo_001', workoutName: 'Strength Builder', caloriesBurned: 500, duration: 60, date: '2026-05-25T08:00:00Z', type: 'strength' },
    ];

    // Demo BMI records
    const demoBMI = [
      { id: 'bmi_demo_001', userId: 'usr_demo_001', bmi: 24.2, height: 175, weight: 74, date: '2026-06-01T08:00:00Z', unit: 'metric' },
      { id: 'bmi_demo_002', userId: 'usr_demo_001', bmi: 24.8, height: 175, weight: 76, date: '2026-05-01T08:00:00Z', unit: 'metric' },
      { id: 'bmi_demo_003', userId: 'usr_demo_001', bmi: 25.3, height: 175, weight: 77.5, date: '2026-04-01T08:00:00Z', unit: 'metric' },
    ];

    _set(KEYS.USERS, [demoUser]);
    _set(KEYS.WORKOUTS, demoWorkouts);
    _set(KEYS.BMI_HISTORY, demoBMI);

    console.log('[StorageService] Demo data seeded successfully.');
  }

  // =============================================
  // PUBLIC API
  // =============================================

  return {
    // Users
    getUsers,
    getUser,
    getUserByEmail,
    createUser,
    updateUser,

    // Sessions
    saveSession,
    getSession,
    clearSession,

    // Workouts
    saveWorkout,
    getWorkouts,
    deleteWorkout,

    // BMI
    saveBMI,
    getBMIHistory,

    // Aggregate
    fetchUserData,

    // Setup
    seedDemoData,

    // Expose keys for advanced usage
    KEYS,
  };
})();
