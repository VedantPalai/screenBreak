const App = (() => {
  const selectors = {
    navTabs: '[data-page]',
    pages: '.page',
    loginForm: '#login-form',
    guestButton: '#guest-signin',
    logoutButton: '#logout-btn',
    statusMessage: '#status-message',
    sessionTimer: '#session-timer',
    totalToday: '#total-today',
    startBtn: '#btn-start',
    pauseBtn: '#btn-pause',
    stopBtn: '#btn-stop',
    streakValue: '#streak',
    challengeList: '#challenge-list',
    randomChallenge: '#random-challenge',
    miniOutput: '#mini-result',
    pointsVal: '#points',
    rewardVal: '#reward',
    historyLog: '#history-log',
    standButton: '#stand-action',
    standTimer: '#stand-timer',
    standUpload: '#stand-upload',
  };

  const challenges = [
    'Read for 15 minutes without your phone nearby',
    'Do a 5-minute posture mobility sequence',
    'Jot 3 achievements in a handwritten journal',
    'Do a breathing box set: 4/4/4/4 for 3 rounds',
    'Take a walk and notice 5 things not on screen',
    'Set a 30-minute phone-free block with a friend',
    'Organize a desktop or workspace spot for 10 minutes',
    'Plan your next day in analog (paper and pen)',
  ];

  let state = {
    sessionSeconds: 0,
    liveSeconds: 0,
    dailySeconds: parseInt(localStorage.getItem('sb_daily')) || 0,
    points: parseInt(localStorage.getItem('sb_points')) || 0,
    streak: parseInt(localStorage.getItem('sb_streak')) || 0,
    isRunning: false,
    standRunning: false,
    user: localStorage.getItem('sb_user') || null,
  };

  let intervalId = null;
  let standInterval = null;

  const format = (s = 0) => {
    const hr = Math.floor(s / 3600).toString().padStart(2, '0');
    const mn = Math.floor((s % 3600) / 60).toString().padStart(2, '0');
    const sc = (s % 60).toString().padStart(2, '0');
    return `${hr}:${mn}:${sc}`;
  };

  const get = (query) => document.querySelector(query);
  const getAll = (query) => Array.from(document.querySelectorAll(query));

  const showPage = (name) => {
    getAll(selectors.pages).forEach((page) => {
      page.classList.toggle('hidden', page.id !== name);
      page.classList.toggle('active', page.id === name);
    });
    getAll(selectors.navTabs).forEach((tab) => {
      tab.classList.toggle('active', tab.dataset.page === name);
    });
    const page = document.getElementById(name);
    if (page) page.focus({ preventScroll: true });
  };

  const saveState = () => {
    localStorage.setItem('sb_daily', state.dailySeconds.toString());
    localStorage.setItem('sb_points', state.points.toString());
    localStorage.setItem('sb_streak', state.streak.toString());
    if (state.user) localStorage.setItem('sb_user', state.user);
  };

  const updateStatus = (msg) => {
    get(selectors.statusMessage).textContent = msg;
  };

  const syncDashboard = () => {
    get(selectors.sessionTimer).textContent = format(state.sessionSeconds);
    get(selectors.totalToday).textContent = format(state.dailySeconds + state.sessionSeconds);
    get(selectors.streakValue).textContent = state.streak;
    get(selectors.pointsVal).textContent = state.points;
    get(selectors.rewardVal).textContent = getReward(state.points);
  };

  const getReward = (pointTotal) => {
    if (pointTotal >= 180) return 'Weekend reward: outdoor plan';
    if (pointTotal >= 140) return 'Reward: journal + nature walk';
    if (pointTotal >= 100) return 'Reward: meditation session';
    if (pointTotal >= 60) return 'Reward: relaxing playlist';
    return 'Reward: keep stacking minutes';
  };

  const appendHistory = (entry) => {
    const history = JSON.parse(localStorage.getItem('sb_history') || '[]');
    history.unshift(`${new Date().toLocaleString()} — ${entry}`);
    localStorage.setItem('sb_history', JSON.stringify(history.slice(0, 120)));
    renderHistory();
  };

  const renderHistory = () => {
    const history = JSON.parse(localStorage.getItem('sb_history') || '[]');
    get(selectors.historyLog).textContent = history.length > 0 ? history.join('\n') : 'No history yet.';
  };

  const renderChallenge = () => {
    const challenge = challenges[Math.floor(Math.random() * challenges.length)];
    get(selectors.challengeList).innerHTML = `<p>${challenge}</p>`;
    appendHistory(`New challenge: ${challenge}`);
  };

  const startSession = () => {
    if (!state.isRunning) {
      state.isRunning = true;
      get(selectors.startBtn).disabled = true;
      get(selectors.pauseBtn).disabled = false;
      get(selectors.stopBtn).disabled = false;
      intervalId = setInterval(() => {
        state.sessionSeconds += 1;
        syncDashboard();
      }, 1000);
      updateStatus('Session active');
    }
  };

  const pauseSession = () => {
    clearInterval(intervalId);
    state.isRunning = false;
    get(selectors.startBtn).disabled = false;
    get(selectors.pauseBtn).disabled = true;
    updateStatus('Session paused');
  };

  const stopSession = () => {
    if (!state.isRunning && state.sessionSeconds === 0) return;
    clearInterval(intervalId);
    state.isRunning = false;

    const session = state.sessionSeconds;
    state.dailySeconds += session;
    state.sessionSeconds = 0;
    state.points += Math.max(1, Math.floor(session / 90));
    state.streak += 1;
    saveState();
    syncDashboard();
    appendHistory(`Session complete ${format(session)} (+${Math.max(1, Math.floor(session / 90))} pt)`);

    get(selectors.startBtn).disabled = false;
    get(selectors.pauseBtn).disabled = true;
    get(selectors.stopBtn).disabled = true;
    updateStatus('Session stopped');
  };

  const toggleStand = () => {
    if (!state.standRunning) {
      state.standRunning = true;
      get(selectors.standButton).textContent = 'Stop Standing';
      standInterval = setInterval(() => {
        state.liveSeconds += 1;
        if (state.liveSeconds % 60 === 0) {
          state.points += 2;
          saveState();
          syncDashboard();
          appendHistory('Earned 2 points from standing minute');
        }
        get(selectors.standTimer).textContent = format(state.liveSeconds);
      }, 1000);
      updateStatus('Stand challenge started');
    } else {
      clearInterval(standInterval);
      state.standRunning = false;
      get(selectors.standButton).textContent = 'Start Stand';
      state.dailySeconds += state.liveSeconds;
      state.liveSeconds = 0;
      saveState();
      syncDashboard();
      get(selectors.standTimer).textContent = '00:00:00';
      appendHistory('Stand challenge completed');
      updateStatus('Stand challenge stopped');
    }
  };

  const handleRisk = (evt) => {
    if (evt.target.dataset.game) {
      const mini = evt.target.dataset.game;
      const instructions = {
        breathing: 'Box breathing: Inhale 4s, hold 4s, exhale 4s, hold 4s for 3 rounds.',
        stretch: 'Neck rolls, shoulder openers, hip flexor release for 2 rounds each.',
        journaling: 'Write one reflection: What worked, what to improve, one gratitude item.',
      };
      get(selectors.miniOutput).textContent = instructions[mini];
      state.points += 3;
      appendHistory(`Completed mini-game: ${mini}`);
      syncDashboard();
      saveState();
    }
  };

  const clearAuth = () => {
    state.user = null;
    localStorage.removeItem('sb_user');
    updateStatus('Signed out');
    get(selectors.logoutButton).classList.add('hidden');
    showPage('intro');
  };

  const showLogIn = (username) => {
    state.user = username;
    localStorage.setItem('sb_user', username);
    updateStatus(`Signed in as ${username}`);
    get(selectors.logoutButton).classList.remove('hidden');
    renderHistory();
    syncDashboard();
    showPage('tracker');
  };

  const initEvents = () => {
    getAll(selectors.navTabs).forEach((tab) => {
      tab.addEventListener('click', () => showPage(tab.dataset.page));
    });

    get(selectors.loginForm).addEventListener('submit', (evt) => {
      evt.preventDefault();
      const user = document.getElementById('username').value.trim();
      const pass = document.getElementById('password').value;
      if (!user || !pass) {
        alert('Both username and password are required.');
        return;
      }
      showLogIn(user);
      appendHistory(`User ${user} logged in.`);
    });

    get(selectors.guestButton).addEventListener('click', () => showLogIn('Guest'));
    get(selectors.logoutButton).addEventListener('click', clearAuth);

    get(selectors.startBtn).addEventListener('click', startSession);
    get(selectors.pauseBtn).addEventListener('click', pauseSession);
    get(selectors.stopBtn).addEventListener('click', stopSession);

    get(selectors.randomChallenge).addEventListener('click', renderChallenge);
    get(selectors.challengeList).addEventListener('click', handleRisk);
    getAll('.workshop .btn').forEach((btn) => btn.addEventListener('click', handleRisk));

    get(selectors.standButton).addEventListener('click', toggleStand);

    get(selectors.standUpload).addEventListener('change', (event) => {
      const file = event.target.files[0];
      if (file) {
        appendHistory(`Stand proof uploaded: ${file.name}`);
        state.points += 10;
        saveState();
        syncDashboard();
      }
    });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        updateStatus('Tab hidden: focus timer is paused by design.');
        pauseSession();
      }
    });
  };

  const attachServiceWorker = () => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('sw.js').catch(() => {
        console.warn('Service worker registration failed');
      });
    }
  };

  const init = () => {
    initEvents();
    renderHistory();
    syncDashboard();

    if (state.user) {
      updateStatus(`Signed in as ${state.user}`);
      get(selectors.logoutButton).classList.remove('hidden');
      showPage('tracker');
    } else {
      updateStatus('Not signed in. Please log in or continue as guest.');
      showPage('intro');
    }

    attachServiceWorker();
  };

  return { init };
})();

window.addEventListener('DOMContentLoaded', App.init);