/* =============================================
   FITPULSE — Dashboard Module
   
   Handles dashboard page functionality:
   - User profile display
   - Workout history
   - BMI history
   - Stats overview
   - Log new workouts
   
   Dependencies: storage.js, auth.js
   ============================================= */

const Dashboard = (() => {
  'use strict';

  let currentUser = null;
  let userData = null;

  // =============================================
  // INITIALIZATION
  // =============================================

  /**
   * Initialize the dashboard
   * Call this when the dashboard page loads
   * 
   * FUTURE: This would fetch data from API endpoints
   */
  async function init() {
    // Check authentication
    if (!Auth.requireAuth()) return;

    currentUser = await Auth.getCurrentUser();
    if (!currentUser) {
      Auth.requireAuth();
      return;
    }

    // Fetch all user data
    userData = await StorageService.fetchUserData(currentUser.id);

    // Render dashboard components
    renderProfile();
    renderStats();
    renderWorkoutHistory();
    renderBMIHistory();

    console.log('[Dashboard] Initialized for user:', currentUser.username);
  }

  // =============================================
  // RENDER FUNCTIONS
  // =============================================

  function renderProfile() {
    const profileEl = document.getElementById('dashProfile');
    if (!profileEl) return;

    const initials = currentUser.username.substring(0, 2).toUpperCase();
    const joinDate = new Date(currentUser.joinedDate).toLocaleDateString('en-US', {
      year: 'numeric', month: 'long', day: 'numeric'
    });

    profileEl.innerHTML = `
      <div class="dash-profile__avatar">${initials}</div>
      <div class="dash-profile__info">
        <h2 class="dash-profile__name">${currentUser.username}</h2>
        <p class="dash-profile__email">${currentUser.email}</p>
        <p class="dash-profile__joined">Member since ${joinDate}</p>
      </div>
    `;
  }

  function renderStats() {
    const statsEl = document.getElementById('dashStats');
    if (!statsEl || !userData) return;

    const { stats } = userData;

    statsEl.innerHTML = `
      <div class="dash-stat">
        <span class="dash-stat__number">${stats.totalWorkouts}</span>
        <span class="dash-stat__label">Workouts</span>
      </div>
      <div class="dash-stat">
        <span class="dash-stat__number">${stats.totalCalories.toLocaleString()}</span>
        <span class="dash-stat__label">Calories Burned</span>
      </div>
      <div class="dash-stat">
        <span class="dash-stat__number">${stats.totalMinutes}</span>
        <span class="dash-stat__label">Minutes Active</span>
      </div>
      <div class="dash-stat">
        <span class="dash-stat__number">${stats.latestBMI || '—'}</span>
        <span class="dash-stat__label">Current BMI</span>
      </div>
    `;
  }

  function renderWorkoutHistory() {
    const listEl = document.getElementById('dashWorkouts');
    if (!listEl || !userData) return;

    if (userData.workouts.length === 0) {
      listEl.innerHTML = '<p class="dash-empty">No workouts logged yet. Start training!</p>';
      return;
    }

    listEl.innerHTML = userData.workouts.map(w => {
      const date = new Date(w.date).toLocaleDateString('en-US', {
        month: 'short', day: 'numeric', year: 'numeric'
      });
      return `
        <div class="dash-workout-item">
          <div class="dash-workout-item__info">
            <h4>${w.workoutName}</h4>
            <span class="dash-workout-item__date">${date}</span>
          </div>
          <div class="dash-workout-item__meta">
            <span>🔥 ${w.caloriesBurned} cal</span>
            <span>🕐 ${w.duration} min</span>
          </div>
          <button class="btn btn--outline btn--sm" onclick="Dashboard.deleteWorkout('${w.id}')">Delete</button>
        </div>
      `;
    }).join('');
  }

  function renderBMIHistory() {
    const listEl = document.getElementById('dashBMI');
    if (!listEl || !userData) return;

    if (userData.bmiHistory.length === 0) {
      listEl.innerHTML = '<p class="dash-empty">No BMI records yet. Use the BMI calculator!</p>';
      return;
    }

    listEl.innerHTML = userData.bmiHistory.map(record => {
      const date = new Date(record.date).toLocaleDateString('en-US', {
        month: 'short', day: 'numeric', year: 'numeric'
      });
      return `
        <div class="dash-bmi-item">
          <span class="dash-bmi-item__value">${record.bmi}</span>
          <span class="dash-bmi-item__details">${record.height}cm / ${record.weight}kg</span>
          <span class="dash-bmi-item__date">${date}</span>
        </div>
      `;
    }).join('');
  }

  // =============================================
  // ACTIONS
  // =============================================

  /**
   * Log a workout from the dashboard
   * 
   * FUTURE API: POST /api/workouts
   */
  async function logWorkout(workoutName, caloriesBurned, duration) {
    if (!currentUser) return;

    try {
      await StorageService.saveWorkout({
        userId: currentUser.id,
        workoutName,
        caloriesBurned,
        duration,
        type: 'manual',
      });

      // Refresh data
      userData = await StorageService.fetchUserData(currentUser.id);
      renderStats();
      renderWorkoutHistory();
    } catch (error) {
      console.error('[Dashboard] Error logging workout:', error);
    }
  }

  /**
   * Delete a workout record
   * 
   * FUTURE API: DELETE /api/workouts/:id
   */
  async function deleteWorkout(workoutId) {
    try {
      await StorageService.deleteWorkout(workoutId);

      // Refresh data
      userData = await StorageService.fetchUserData(currentUser.id);
      renderStats();
      renderWorkoutHistory();
    } catch (error) {
      console.error('[Dashboard] Error deleting workout:', error);
    }
  }

  /**
   * Handle logout from dashboard
   */
  async function logout() {
    await Auth.logoutUser();
    window.location.href = '../index.html';
  }

  // =============================================
  // PUBLIC API
  // =============================================

  return {
    init,
    logWorkout,
    deleteWorkout,
    logout,
  };
})();
