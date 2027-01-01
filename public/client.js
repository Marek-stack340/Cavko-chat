const TICTACTOE_PENDING_TOKEN_KEY = 'chatPendingTicTacToeToken';
const requestedTicTacToeToken = new URLSearchParams(window.location.search).get('ttt');
if (requestedTicTacToeToken) {
  localStorage.setItem(TICTACTOE_PENDING_TOKEN_KEY, requestedTicTacToeToken);
  const cleanUrl = new URL(window.location.href);
  cleanUrl.searchParams.delete('ttt');
  window.history.replaceState({}, '', `${cleanUrl.pathname}${cleanUrl.search}${cleanUrl.hash}`);
}
const socket = io({ auth: { token: localStorage.getItem('chatAuthToken') || '' } });
const messagesDiv = document.getElementById('messages');
const sendBtn = document.getElementById('send-btn');
const quickQuizBtn = document.getElementById('quick-quiz-btn');
const messageInput = document.getElementById('message-input');
const replyPreview = document.getElementById('reply-preview');
const replyPreviewAuthor = document.getElementById('reply-preview-author');
const replyPreviewText = document.getElementById('reply-preview-text');
const replyCancelButton = document.getElementById('reply-cancel');
let replyTarget = null;
const activeUsersCount = document.getElementById('active-users-count');
const usersList = document.getElementById('users-list');
const currentUsernameDisplay = document.getElementById('current-username-display');
const navLogout = document.getElementById('nav-logout');
const navHelp = document.getElementById('nav-help');
const navProfile = document.getElementById('nav-profile');
const navFriends = document.getElementById('nav-friends');
const navIgnore = document.getElementById('nav-ignore');
const navSettings = document.getElementById('nav-settings');
const navQuicklink = document.getElementById('nav-quicklink');
const navMessenger = document.getElementById('nav-messenger');
const chatApp = document.querySelector('.chat-app');
const newsHistoryToggle = document.getElementById('news-history-toggle');
const newsHistoryPanel = document.getElementById('news-history-panel');
const newsHistoryClose = document.getElementById('news-history-close');
const newsHistoryBackdrop = document.getElementById('news-history-backdrop');
const newsHistoryList = document.getElementById('news-history-list');
const quicklinkOverlay = document.getElementById('quicklink-overlay');
const quicklinkClose = document.getElementById('quicklink-close');
const quicklinkTargetInput = document.getElementById('quicklink-target-input');
const quicklinkNewForm = document.getElementById('quicklink-new');
const quicklinkThread = document.getElementById('quicklink-thread');
const privateThreadHeader = document.getElementById('private-thread-header');
const privateThreadName = document.getElementById('private-thread-name');
const privateThreadAvatar = document.getElementById('private-thread-avatar');

const privateStatus = document.getElementById('private-status');
const privateTargetNameDisplay = document.getElementById('private-target-name');

// Nastavenia odosielania
const sendSettingsModal = document.getElementById('send-settings-modal');
const sendSettingsPrivateToggle = document.getElementById('send-settings-private-toggle');
const sendSettingsTarget = document.getElementById('send-settings-target');
const sendSettingsSave = document.getElementById('send-settings-save');
const sendSettingsCancel = document.getElementById('send-settings-cancel');

const countdownOverlay = document.getElementById('countdown-overlay');
const countdownValueEl = document.getElementById('countdown-value');
const countdownLabelEl = document.getElementById('countdown-label');
const profileModal = document.getElementById('profile-modal');
const profileCloseBtn = document.getElementById('profile-close');
const profileCancelBtn = document.getElementById('profile-cancel');
const profileSaveBtn = document.getElementById('profile-save');
const profileAvatarInput = document.getElementById('profile-avatar-input');
const profileAvatarPreview = document.getElementById('profile-avatar-preview');
const profileAvatarRemove = document.getElementById('profile-avatar-remove');
const profileAvatarEmpty = document.getElementById('profile-avatar-empty');
const profileBioInput = document.getElementById('profile-bio');
const profileAgeInput = document.getElementById('profile-age');
const profileBirthdateInput = document.getElementById('profile-birthdate');
const profileCityInput = document.getElementById('profile-city');
const profileStatusInput = document.getElementById('profile-status');
const profileHobbiesInput = document.getElementById('profile-hobbies');
const profileStreakDays = document.getElementById('profile-streak-days');
const profileStreakProgress = document.getElementById('profile-streak-progress');
const profileGoldCups = document.getElementById('profile-gold-cups');
const profilePhotoPrompt = document.getElementById('profile-photo-prompt');
const profilePhotoPromptYes = document.getElementById('profile-photo-prompt-yes');
const profilePhotoPromptNo = document.getElementById('profile-photo-prompt-no');
const snakeGameButton = document.getElementById('snake-game-button');
const snakeGameModal = document.getElementById('snake-game-modal');
const snakeGameBoard = document.getElementById('snake-game-board');
const snakeGameScore = document.getElementById('snake-game-score');
const snakeGameOverlay = document.getElementById('snake-game-overlay');
const snakeGameClose = document.getElementById('snake-game-close');
const snakeGameRetry = document.getElementById('snake-game-retry');
const snakeGameBack = document.getElementById('snake-game-back');
const quizGameButton = document.getElementById('quiz-game-button');
const wordGameButton = document.getElementById('word-game-button');
const sudokuGameButton = document.getElementById('sudoku-game-button');
const gameLauncherButton = document.getElementById('game-launch-button');
const gameModal = document.getElementById('game-modal');
const gameTitle = document.getElementById('game-title');
const gameBody = document.getElementById('game-body');
const adventCalendarModal = document.getElementById('advent-calendar-modal');
const adventCalendarContent = document.getElementById('advent-calendar-content');
const adventCalendarClose = document.getElementById('advent-calendar-close');
let ticTacToeJoinPending = false;
const gameClose = document.getElementById('game-close');
const topicNameInput = document.getElementById('topic-name-input');
const createTopicBtn = document.getElementById('create-topic-btn');
const securityBadge = document.getElementById('security-badge');
const securityMessage = document.getElementById('security-message');
const securityCheckBtn = document.getElementById('security-check-btn');
const commandsToggle = document.getElementById('commands-toggle');
const commandsBlock = document.getElementById('commands-block');
const moderationCenterBtn = document.getElementById('moderation-center-btn');
const moderationBellBtn = document.getElementById('moderation-bell-btn');
const moderationNotificationBadge = document.getElementById('moderation-notification-badge');
const moderationCenterModal = document.getElementById('moderation-center-modal');
const moderationCenterClose = document.getElementById('moderation-center-close');
const moderationGateModal = document.getElementById('moderation-gate-modal');
const moderationGateForm = document.getElementById('moderation-gate-form');
const moderationGatePassword = document.getElementById('moderation-gate-password');
const moderationGateError = document.getElementById('moderation-gate-error');
const moderationGateClose = document.getElementById('moderation-gate-close');
let moderationPanelUnlocked = false;
const moderationDiscardReportBtn = document.getElementById('moderation-discard-report-btn');
const moderationBellOpen = document.getElementById('moderation-bell-open');
const moderationStats = document.getElementById('moderation-stats');
const moderationContent = document.getElementById('moderation-content');
const moderationRolePill = document.getElementById('moderation-pill-role');
const moderationRoleSubtitle = document.getElementById('moderation-role-subtitle');
const moderationTabs = document.querySelectorAll('.moderation-tab');
const adminDashboard = document.getElementById('admin-dashboard');
const adminThemeToggle = document.getElementById('admin-theme-toggle');
const adminRefreshButton = document.getElementById('admin-refresh');
const adminLogoutButton = document.getElementById('admin-logout');
const moderationActionModal = document.getElementById('moderation-action-modal');
const moderationActionClose = document.getElementById('moderation-action-close');
const moderationActionCancel = document.getElementById('moderation-action-cancel');
const moderationActionConfirm = document.getElementById('moderation-action-confirm');
const moderationActionTarget = document.getElementById('moderation-action-target');
const moderationActionRoom = document.getElementById('moderation-action-room');
const moderationActionReason = document.getElementById('moderation-action-reason');
const moderationActionDuration = document.getElementById('moderation-action-duration');
const moderationActionNote = document.getElementById('moderation-action-note');
const appealModal = document.getElementById('appeal-modal');
const appealUsernameInput = document.getElementById('appeal-username');
const appealTypeInput = document.getElementById('appeal-type');
const appealReasonInput = document.getElementById('appeal-reason');
const appealTextInput = document.getElementById('appeal-text');
const appealSubmitBtn = document.getElementById('appeal-submit-btn');
const appealModalClose = document.getElementById('appeal-modal-close');
const banOverlay = document.getElementById('ban-overlay');
const banTitleEl = document.getElementById('ban-title');
const banSubtitleEl = document.getElementById('ban-subtitle');
const banWarningEl = document.getElementById('ban-warning');
const banReasonEl = document.getElementById('ban-reason');
const banHoursEl = document.getElementById('ban-hours');
const banStartEl = document.getElementById('ban-start');
const banEndEl = document.getElementById('ban-end');
const banRetryBtn = document.getElementById('ban-retry-btn');
const banLogoutBtn = document.getElementById('ban-logout-btn');
const banCloseBtn = document.getElementById('ban-close-btn');
const banAppealBtn = document.getElementById('ban-appeal-btn');

if (chatApp) {
  chatApp.setAttribute('data-theme', 'light');
}

function openModerationActionModal({ type = 'ban', target = '', room = currentRoom || 'Spoločná', reason = 'Porušenie pravidiel', durationHours = 24, note = '' } = {}) {
  if (!moderationActionModal || !moderationActionTarget || !moderationActionRoom || !moderationActionReason || !moderationActionDuration || !moderationActionNote) return;
  pendingModerationAction = { type, target, room, reason, durationHours, note };
  moderationActionTarget.value = target;
  moderationActionRoom.value = room;
  moderationActionReason.value = reason;
  moderationActionDuration.value = String(durationHours || 0);
  moderationActionNote.value = note;
  moderationActionModal.style.display = 'flex';
}

function closeModerationActionModal() {
  if (moderationActionModal) moderationActionModal.style.display = 'none';
  pendingModerationAction = null;
}

function showBanOverlay(data = {}) {
  if (!banOverlay) return;

  const isTest = Boolean(data.isTest || data.testMode);
  const isKick = data.mode === 'kick' || /vyhoden|kick/i.test(String(data.reason || ''));
  const reason = data.reason || (isKick ? 'Vyhodenie z miestnosti' : 'Porušenie pravidiel');
  const hours = Number(data.hours || 0);
  const startDate = data.startedAt ? new Date(data.startedAt) : new Date();
  const endDate = data.endsAt ? new Date(data.endsAt) : new Date(startDate.getTime() + Math.max(hours, 0) * 60 * 60 * 1000);
  const hoursLabel = data.durationLabel || (isKick ? 'Dočasne' : `${hours || 24} hodín`);

  if (banTitleEl) {
    banTitleEl.textContent = isKick ? 'Bol si kicknutý z chatu' : 'Účet zablokovaný';
  }
  if (banSubtitleEl) {
    banSubtitleEl.textContent = isKick
      ? 'Prístup do Čavko chatu je dočasne obmedzený.'
      : 'Prístup do Čavko chatu je dočasne odobraný';
  }
  if (banWarningEl) {
    if (isTest) {
      banWarningEl.innerHTML = 'TESTOVACÍ REŽIM – NEJDE O SKUTOČNÝ TREST<br><br><strong>Toto je iba ukážka moderátorskej stránky. Tvoj účet nie je zablokovaný a tvoj prístup do chatu zostáva aktívny.</strong>';
    } else {
      banWarningEl.textContent = isKick
        ? 'Moderátorský tím rozhodol o tvojom vykopnutí z chatu.'
        : 'Moderátorským rozhodnutím došlo k pozastaveniu tvojho účtu.';
    }
  }
  if (banReasonEl) banReasonEl.textContent = reason;
  if (banHoursEl) banHoursEl.textContent = hoursLabel;
  if (banStartEl) banStartEl.textContent = new Intl.DateTimeFormat('sk-SK', { day: '2-digit', month: '2-digit', year: 'numeric' }).format(startDate);
  if (banEndEl) banEndEl.textContent = new Intl.DateTimeFormat('sk-SK', { day: '2-digit', month: '2-digit', year: 'numeric' }).format(endDate);

  banOverlay.style.display = 'flex';
  if (isTest) {
    if (chatApp) chatApp.style.display = 'block';
    banOverlay.dataset.testMode = 'true';
    banOverlay.classList.add('test-mode');
  } else {
    if (chatApp) chatApp.style.display = 'none';
    banOverlay.classList.remove('test-mode');
    delete banOverlay.dataset.testMode;
  }
  document.body.classList.add('ban-screen-active');
}

function hideBanOverlay() {
  if (banOverlay) banOverlay.style.display = 'none';
  if (chatApp) chatApp.style.display = 'block';
  document.body.classList.remove('ban-screen-active');
  banOverlay && banOverlay.classList.remove('test-mode');
  delete banOverlay?.dataset.testMode;
}

if (banRetryBtn) {
  banRetryBtn.addEventListener('click', () => {
    if (banOverlay && banOverlay.dataset.testMode === 'true') {
      hideBanOverlay();
      return;
    }
    window.location.reload();
  });
}

if (banLogoutBtn) {
  banLogoutBtn.addEventListener('click', () => {
    if (banOverlay && banOverlay.dataset.testMode === 'true') {
      hideBanOverlay();
      return;
    }
    localStorage.clear();
    window.location.href = '/';
  });
}

if (banCloseBtn) {
  banCloseBtn.addEventListener('click', () => {
    if (banOverlay && banOverlay.dataset.testMode === 'true') {
      hideBanOverlay();
      return;
    }
    hideBanOverlay();
    window.location.href = '/';
  });
}

if (banAppealBtn) {
  banAppealBtn.addEventListener('click', () => {
    showAppealForm({
      type: 'BAN',
      reason: (banReasonEl && banReasonEl.textContent) || 'Porušenie pravidiel',
      user: currentUsername || localStorage.getItem('chatUsername') || 'Používateľ'
    });
  });
}

const moderationState = {
  summary: { totalReports: 0, totalAppeals: 0, openAppeals: 0, totalActions: 0, activeUsers: 0 },
  reports: [],
  appeals: [],
  notifications: [],
  history: []
};
let unreadNotificationCount = 0;
let activeModerationTab = 'overview';
let pendingModerationAction = null;
let selectedNotificationIds = new Set();
let robotConversationEnabled = false;

function getCurrentRoleName() {
  const matchingUser = Array.isArray(activeUsers)
    ? activeUsers.find((user) => normalizeModerationName(user.username || '') === normalizeModerationName(currentUsername || localStorage.getItem('chatUsername') || ''))
    : null;
  const actualRole = currentUserRole || (matchingUser && matchingUser.role) || null;

  if (actualRole === 'owner' || actualRole === 'admin') return 'owner';
  if (actualRole === 'moderator') return 'moderator';
  if (actualRole === 'tester') return 'user';

  return 'user';
}

function updateModerationAccess() {
  const allowed = ['owner', 'moderator'].includes(getCurrentRoleName());
  messagesDiv?.classList.toggle('can-moderate', allowed);
  if (moderationCenterBtn) moderationCenterBtn.style.display = allowed ? 'inline-flex' : 'none';
  if (moderationBellBtn) moderationBellBtn.style.display = allowed ? 'inline-flex' : 'none';
  if (moderationRolePill) {
    const role = getCurrentRoleName();
    moderationRolePill.textContent = role === 'owner' ? 'Správca celého chatu' : (role === 'moderator' ? 'Moderátor' : 'Používateľ');
  }
  if (moderationRoleSubtitle) {
    const role = getCurrentRoleName();
    moderationRoleSubtitle.textContent = role === 'owner' ? '[Správca celého chatu]' : (role === 'moderator' ? '[Moderátor chatu]' : '[Používateľ]');
  }
}

function formatModerationDate(value) {
  if (!value) return '—';
  try {
    return new Intl.DateTimeFormat('sk-SK', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(value));
  } catch (error) {
    return '—';
  }
}

function formatRelativeAdminTime(value) {
  const timestamp = new Date(value || '').getTime();
  if (!Number.isFinite(timestamp)) return 'čas neznámy';
  const elapsed = Math.max(0, Date.now() - timestamp);
  if (elapsed < 60000) return 'teraz';
  if (elapsed < 3600000) return `pred ${Math.floor(elapsed / 60000)} min`;
  if (elapsed < 86400000) return `pred ${Math.floor(elapsed / 3600000)} h`;
  return formatModerationDate(value);
}

function getAdminActivitySeries() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const history = moderationState.history || [];

  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today);
    date.setDate(today.getDate() - (6 - index));
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    const count = history.filter((entry) => {
      const eventDate = new Date(entry.timestamp || entry.createdAt || '');
      if (!Number.isFinite(eventDate.getTime())) return false;
      const eventKey = `${eventDate.getFullYear()}-${String(eventDate.getMonth() + 1).padStart(2, '0')}-${String(eventDate.getDate()).padStart(2, '0')}`;
      return eventKey === key;
    }).length;

    return {
      count,
      label: new Intl.DateTimeFormat('sk-SK', { weekday: 'short' }).format(date).replace('.', ''),
      date
    };
  });
}

function renderAdminActivityChart() {
  const series = getAdminActivitySeries();
  const maxCount = Math.max(1, ...series.map((item) => item.count));
  const points = series.map((item, index) => `${38 + index * 92},${150 - (item.count / maxCount) * 108}`).join(' ');
  const areaPoints = `${points} 590,150 38,150`;

  return `
    <svg class="admin-activity-chart" viewBox="0 0 628 204" role="img" aria-label="Moderátorské akcie za posledných sedem dní">
      <defs>
        <linearGradient id="admin-chart-fill" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stop-color="#1685ff" stop-opacity="0.58"/>
          <stop offset="1" stop-color="#1685ff" stop-opacity="0.04"/>
        </linearGradient>
      </defs>
      <g class="admin-chart-grid">
        <line x1="38" y1="42" x2="590" y2="42"/>
        <line x1="38" y1="78" x2="590" y2="78"/>
        <line x1="38" y1="114" x2="590" y2="114"/>
        <line x1="38" y1="150" x2="590" y2="150"/>
      </g>
      <polygon points="${areaPoints}" fill="url(#admin-chart-fill)"/>
      <polyline points="${points}" class="admin-chart-line"/>
      ${series.map((item, index) => `<circle cx="${38 + index * 92}" cy="${150 - (item.count / maxCount) * 108}" r="5" class="admin-chart-point"><title>${item.count} akcií</title></circle>`).join('')}
      ${series.map((item, index) => `<text x="${38 + index * 92}" y="190" text-anchor="middle">${escapeHtml(item.label)}</text>`).join('')}
    </svg>
  `;
}

function getAdminRecentEvents() {
  const notifications = moderationState.notifications || [];
  if (notifications.length) {
    return notifications
      .map((item) => ({
        title: item.title || 'Oznámenie',
        body: item.message || item.body || '—',
        time: item.createdAt || item.timestamp,
        tone: item.type === 'report' ? 'report' : (item.type === 'appeal' ? 'appeal' : 'notice'),
        icon: item.type === 'report' ? '⚑' : (item.type === 'appeal' ? '↗' : '●')
      }))
      .sort((a, b) => new Date(b.time || 0) - new Date(a.time || 0))
      .slice(0, 5);
  }

  return [
    ...(moderationState.reports || []).map((item) => ({
      title: 'Nahlásená správa',
      body: `${item.reportedUser || 'Používateľ'} · ${item.reason || 'Bez dôvodu'}`,
      time: item.createdAt,
      tone: 'report',
      icon: '⚑'
    })),
    ...(moderationState.appeals || []).map((item) => ({
      title: 'Nové odvolanie',
      body: `${item.username || 'Používateľ'} · ${item.type || 'Odvolanie'}`,
      time: item.createdAt,
      tone: 'appeal',
      icon: '↗'
    })),
    ...(moderationState.history || []).map((item) => ({
      title: item.type || 'Moderátorská akcia',
      body: `${item.actor || 'Moderátor'} → ${item.target || '—'} · ${item.reason || '—'}`,
      time: item.timestamp || item.createdAt,
      tone: 'action',
      icon: '●'
    }))
  ].sort((a, b) => new Date(b.time || 0) - new Date(a.time || 0)).slice(0, 5);
}

function applyAdminDashboardTheme(theme) {
  if (!adminDashboard) return;
  const isLight = theme === 'light';
  adminDashboard.classList.toggle('is-light', isLight);
  if (adminThemeToggle) {
    adminThemeToggle.textContent = isLight ? '☾' : '☼';
    adminThemeToggle.setAttribute('aria-label', isLight ? 'Prepnúť na tmavý vzhľad' : 'Prepnúť na svetlý vzhľad');
  }
}

function toggleAdminDashboardTheme() {
  const nextTheme = adminDashboard && adminDashboard.classList.contains('is-light') ? 'dark' : 'light';
  localStorage.setItem('cavkoAdminTheme', nextTheme);
  applyAdminDashboardTheme(nextTheme);
}

applyAdminDashboardTheme(localStorage.getItem('cavkoAdminTheme') || 'dark');

function getRoleBadgeMarkup(role) {
  const normalizedRole = String(role || '').toLowerCase();
  if (normalizedRole === 'moderator') {
    return '<span class="moderation-role-badge moderator" title="Moderátor">🛡 Moderátor</span>';
  }
  if (normalizedRole === 'owner') {
    return '<span class="moderation-role-badge owner" title="Správca celého chatu">👑 Správca celého chatu</span>';
  }
  return '<span class="moderation-role-badge user" title="Používateľ">Užívateľ</span>';
}

function setModerationCountBadge(element, value) {
  if (!element) return;
  const count = Math.max(0, Number(value) || 0);
  element.textContent = String(count);
  element.hidden = count === 0;
  element.style.display = count > 0 ? 'inline-flex' : 'none';
}

function renderModerationStats() {
  if (!moderationStats) return;
  const stats = moderationState.summary || {};
  const metrics = [
    { label: 'Aktívni používatelia', value: stats.activeUsers || 0, detail: 'aktuálne online', icon: '♟', tone: 'blue' },
    { label: 'Odoslané správy', value: stats.totalMessages || 0, detail: 'v aktuálnej relácii', icon: '•••', tone: 'violet' },
    { label: 'Nahlásenia', value: stats.totalReports || 0, detail: 'na kontrolu', icon: '⚑', tone: 'orange' },
    { label: 'Bezpečnosť', value: moderationPanelUnlocked ? 'Aktívna' : 'Uzamknutá', detail: 'heslom chránený panel', icon: '⛨', tone: 'green' }
  ];
  moderationStats.innerHTML = `
    ${metrics.map((metric) => `
      <article class="admin-stat-card ${metric.tone}">
        <span class="admin-stat-icon" aria-hidden="true">${metric.icon}</span>
        <div class="admin-stat-copy"><span>${metric.label}</span><strong>${escapeHtml(metric.value)}</strong><small>${metric.detail}</small></div>
      </article>
    `).join('')}
  `;

  const reportCount = document.getElementById('admin-report-count');
  const appealCount = document.getElementById('admin-appeal-count');
  const notificationCount = document.getElementById('admin-notification-count');
  const userName = document.getElementById('admin-user-name');
  const userRole = document.getElementById('admin-user-role');
  const connectionDot = document.getElementById('admin-connection-dot');
  const connectionLabel = document.getElementById('admin-connection-label');
  const currentDate = document.getElementById('admin-now');
  setModerationCountBadge(reportCount, stats.totalReports);
  setModerationCountBadge(appealCount, stats.openAppeals);
  setModerationCountBadge(notificationCount, unreadNotificationCount);
  if (userName) userName.textContent = currentUsername || 'Administrátor';
  if (userRole) userRole.textContent = getCurrentRoleName() === 'owner' ? 'Administrátor' : 'Moderátor';
  if (connectionDot) connectionDot.classList.toggle('is-online', socket.connected);
  if (connectionLabel) connectionLabel.textContent = socket.connected ? 'Online' : 'Odpojené';
  if (currentDate) currentDate.textContent = new Intl.DateTimeFormat('sk-SK', { day: 'numeric', month: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date());
}

function dismissModerationNotification(notificationId) {
  if (!notificationId) return;

  moderationState.notifications = (moderationState.notifications || []).filter((notification) => {
    const currentId = notification && (notification.id || notification._id || `${notification.title || 'notification'}-${notification.timestamp || Date.now()}`);
    return String(currentId) !== String(notificationId);
  });

  selectedNotificationIds.delete(String(notificationId));
  unreadNotificationCount = Math.max(0, unreadNotificationCount - 1);
  renderModerationPanel();
}

function dismissSelectedNotifications() {
  const ids = Array.from(selectedNotificationIds);
  if (!ids.length) return;

  const confirmMessage = ids.length > 1
    ? 'Naozaj chceš zmazať tieto notifikácie? Po potvrdení sa odstránia.'
    : 'Naozaj chceš zmazať túto notifikáciu? Po potvrdení sa odstráni.';

  const confirmed = window.confirm(confirmMessage);
  if (!confirmed) return;

  ids.forEach((notificationId) => dismissModerationNotification(notificationId));
  selectedNotificationIds.clear();
  renderModerationPanel();
}

function parseReportSelection(input, reports) {
  if (!Array.isArray(reports) || !reports.length) return [];
  const normalized = String(input || '').trim();
  if (!normalized) return [];
  if (normalized.toLowerCase() === 'všetky') return reports.map((item) => String(item.id));

  const asNumber = Number(normalized);
  if (Number.isInteger(asNumber) && asNumber > 0) {
    const entry = reports[asNumber - 1];
    return entry ? [String(entry.id)] : [];
  }

  const exact = reports.find((entry) => String(entry.id).toLowerCase() === normalized.toLowerCase());
  return exact ? [String(exact.id)] : [];
}

function showDiscardReportConfirm(reportIds) {
  const ids = Array.isArray(reportIds) ? reportIds.filter(Boolean) : [];
  if (!ids.length) return;

  const existing = document.getElementById('moderation-discard-report-modal');
  if (existing) existing.remove();

  const modal = document.createElement('div');
  modal.id = 'moderation-discard-report-modal';
  modal.className = 'moderation-custom-confirm';
  modal.innerHTML = `
    <div class="moderation-custom-confirm-box">
      <div class="moderation-custom-confirm-title">Naozaj chceš aby report bol zmazaný?</div>
      <div class="moderation-custom-confirm-actions">
        <button type="button" class="moderation-action approve moderation-confirm-yes">Áno</button>
        <button type="button" class="moderation-action reject moderation-confirm-no">Nie</button>
      </div>
    </div>
  `;

  document.body.appendChild(modal);

  modal.querySelector('.moderation-confirm-yes')?.addEventListener('click', () => {
    socket.emit('moderation:discard-report', { ids });
    modal.remove();
  });

  modal.querySelector('.moderation-confirm-no')?.addEventListener('click', () => {
    modal.remove();
  });
}

function discardSelectedReports() {
  const reports = moderationState.reports || [];
  if (!reports.length) {
    if (moderationContent) {
      moderationContent.innerHTML = '<div class="moderation-empty">Žiadne reporty na zmazanie.</div>';
    }
    return;
  }

  const optionsText = reports.map((item, index) => `${index + 1}. ${item.reportedUser || 'Používateľ'} · ${String(item.reason || '—').slice(0, 50)}`).join('\n');
  const answer = window.prompt(`Ktorý report chceš zahodiť?\n\n${optionsText}\n\nNapíš číslo reportu alebo "všetky":`, '');
  if (answer === null) return;

  const selectedIds = parseReportSelection(answer, reports);
  if (!selectedIds.length) {
    showToast('Neplatný výber reportu.');
    return;
  }

  showDiscardReportConfirm(selectedIds);
}

function renderAdminOverview() {
  const events = getAdminRecentEvents();
  const activitySeries = getAdminActivitySeries();
  const hasActivity = activitySeries.some((item) => item.count > 0);
  const systemOnline = socket.connected;

  moderationContent.innerHTML = `
    <div class="admin-overview-grid">
      <section class="admin-panel-card admin-chart-card">
        <div class="admin-panel-heading">
          <div><h2>Štatistiky za posledných 7 dní</h2><p>Moderátorské akcie podľa dňa</p></div>
          <span class="admin-chart-legend"><i></i>Akcie</span>
        </div>
        ${renderAdminActivityChart()}
        ${hasActivity ? '' : '<p class="admin-chart-empty">Zatiaľ nie sú zaznamenané moderátorské akcie.</p>'}
      </section>

      <section class="admin-panel-card admin-events-card">
        <div class="admin-panel-heading">
          <div><h2>Najnovšie udalosti</h2><p>Aktivita moderácie a komunity</p></div>
          <button class="admin-text-action" type="button" data-admin-tab="notifications">Zobraziť všetko <span aria-hidden="true">→</span></button>
        </div>
        ${events.length ? `<div class="admin-event-list">${events.map((event) => `
          <article class="admin-event-row">
            <span class="admin-event-icon ${escapeHtml(event.tone)}" aria-hidden="true">${escapeHtml(event.icon)}</span>
            <span class="admin-event-copy"><strong>${escapeHtml(event.title)}</strong><small>${escapeHtml(event.body)}</small></span>
            <time>${escapeHtml(formatRelativeAdminTime(event.time))}</time>
          </article>
        `).join('')}</div>` : '<p class="admin-empty-state">Zatiaľ tu nie sú žiadne udalosti.</p>'}
      </section>

      <section class="admin-panel-card admin-quick-card">
        <div class="admin-panel-heading"><div><h2>Rýchle akcie</h2><p>Najčastejšie moderátorské úlohy</p></div></div>
        <div class="admin-quick-grid">
          <button class="admin-quick-action blue" type="button" data-admin-tab="users"><span aria-hidden="true">♟</span><strong>Spravovať<br>používateľov</strong></button>
          <button class="admin-quick-action red" type="button" data-admin-tab="reports"><span aria-hidden="true">⚑</span><strong>Skontrolovať<br>hlásenia</strong></button>
          <button class="admin-quick-action orange" type="button" data-admin-tab="users"><span aria-hidden="true">⊗</span><strong>Spravovať<br>blokovania</strong></button>
          <button class="admin-quick-action violet" type="button" data-admin-tab="security"><span aria-hidden="true">⚙</span><strong>Stav<br>bezpečnosti</strong></button>
        </div>
      </section>

      <section class="admin-panel-card admin-system-card">
        <div class="admin-system-copy">
          <div class="admin-system-heading"><span class="admin-system-check" aria-hidden="true">✓</span><div><h2>${systemOnline ? 'Systém je pripojený' : 'Spojenie prerušené'}</h2><p>${systemOnline ? 'Živé spojenie s chatovým serverom.' : 'Čaká sa na obnovenie spojenia so serverom.'}</p></div></div>
          <div class="admin-system-meta"><span>Ochrana panelu</span><strong>${moderationPanelUnlocked ? 'Heslom odomknutá' : 'Uzamknutá'}</strong></div>
          <button class="admin-system-refresh" id="admin-system-refresh" type="button">Obnoviť stav <span aria-hidden="true">→</span></button>
        </div>
        <div class="admin-server-stack" aria-hidden="true"><i></i><i></i><i></i></div>
      </section>
    </div>
  `;

  document.getElementById('admin-system-refresh')?.addEventListener('click', () => socket.emit('moderation-center:request'));
}

function renderModerationContent() {
  if (!moderationContent) return;
  const reports = moderationState.reports || [];
  const appeals = moderationState.appeals || [];
  const history = moderationState.history || [];
  const notifications = moderationState.notifications || [];

  if (activeModerationTab === 'notifications') {
    if (!notifications.length) {
      moderationContent.innerHTML = '<div class="moderation-empty">Žiadne notifikácie na zobrazenie.</div>';
      return;
    }

    moderationContent.innerHTML = `
      <div class="moderation-actions-row moderation-notification-toolbar">
        <button class="moderation-action reject moderation-discard-selected" type="button">${selectedNotificationIds.size ? `Zahodiť notifikácie (${selectedNotificationIds.size})` : 'Zahodiť notifikácie'}</button>
        ${selectedNotificationIds.size ? '<button class="moderation-action request moderation-clear-selection" type="button">Vymazať výber</button>' : ''}
      </div>
      ${notifications.map((notification) => {
        const id = notification && (notification.id || notification._id || `${notification.title || 'notification'}-${notification.timestamp || Date.now()}`);
        const selected = selectedNotificationIds.has(String(id));
        return `
          <div class="moderation-item moderation-notification-item ${selected ? 'selected' : ''}">
            <label class="moderation-notification-select">
              <input class="moderation-notification-checkbox" type="checkbox" data-notification-id="${escapeHtml(String(id))}" ${selected ? 'checked' : ''}>
              <span>Vybrať</span>
            </label>
            <div class="moderation-item-head"><strong>${escapeHtml(notification.title || 'Notifikácia')}</strong><span>${escapeHtml(notification.type || 'info')}</span></div>
            <div class="moderation-item-row"><span>Správa:</span><strong>${escapeHtml(notification.message || notification.body || '—')}</strong></div>
            <div class="moderation-item-row"><span>Zdroj:</span><strong>${escapeHtml(notification.source || notification.actor || 'Systém')}</strong></div>
            <div class="moderation-item-row"><span>Čas:</span><strong>${formatModerationDate(notification.timestamp || notification.createdAt)}</strong></div>
            <div class="moderation-actions-row">
              <button class="moderation-action reject moderation-dismiss-notification" data-notification-id="${escapeHtml(String(id))}" type="button">Zahodiť túto notifikáciu</button>
            </div>
          </div>
        `;
      }).join('')}
    `;

    moderationContent.querySelectorAll('.moderation-dismiss-notification').forEach((button) => {
      button.addEventListener('click', () => {
        dismissModerationNotification(button.dataset.notificationId);
      });
    });

    moderationContent.querySelectorAll('.moderation-notification-checkbox').forEach((checkbox) => {
      checkbox.addEventListener('change', (event) => {
        const id = event.target.dataset.notificationId;
        if (!id) return;
        if (event.target.checked) {
          selectedNotificationIds.add(String(id));
        } else {
          selectedNotificationIds.delete(String(id));
        }
        renderModerationPanel();
      });
    });

    const discardSelectedBtn = moderationContent.querySelector('.moderation-discard-selected');
    if (discardSelectedBtn) {
      discardSelectedBtn.addEventListener('click', () => {
        if (!selectedNotificationIds.size) {
          moderationContent.querySelectorAll('.moderation-notification-checkbox').forEach((checkbox) => {
            checkbox.checked = true;
            selectedNotificationIds.add(String(checkbox.dataset.notificationId));
          });
          if (!selectedNotificationIds.size) return;
        }
        dismissSelectedNotifications();
      });
    }

    const clearSelectionBtn = moderationContent.querySelector('.moderation-clear-selection');
    if (clearSelectionBtn) {
      clearSelectionBtn.addEventListener('click', () => {
        selectedNotificationIds.clear();
        moderationContent.querySelectorAll('.moderation-notification-checkbox').forEach((checkbox) => {
          checkbox.checked = false;
        });
        renderModerationPanel();
      });
    }
    return;
  }

  if (activeModerationTab === 'users') {
    const userQuery = (document.getElementById('moderation-user-search') || {}).value || '';
    const targetName = String(userQuery || '').trim().toLowerCase();
    const usersToShow = Array.isArray(activeUsers)
      ? activeUsers.filter((user) => !targetName || user.username.toLowerCase().includes(targetName))
      : [];

    moderationContent.innerHTML = `
      <div class="moderation-user-controls">
        <input id="moderation-user-search" class="moderation-user-search" type="text" value="${String(userQuery || '').replace(/"/g, '&quot;')}" placeholder="Vyhľadaj používateľa podľa prezývky...">
        <div class="moderation-actions-row">
          <input id="moderation-role-target" class="moderation-user-search" type="text" placeholder="Napíš meno používateľa a priraď moderátora" value="">
          <button class="moderation-action approve moderation-role-assign-manual" type="button">Priradiť moderátora</button>
        </div>
      </div>
      ${!usersToShow.length ? '<div class="moderation-empty">Nenašli sa žiadni používatelia.</div>' : ''}
      ${usersToShow.map((user) => {
        const punishments = history.filter((entry) => (entry.target || '').toLowerCase() === user.username.toLowerCase());
        const recent = punishments.slice(0, 3).map((entry) => `<li>${escapeHtml(entry.type || 'Akcia')} · ${escapeHtml(entry.reason || '—')} · ${formatModerationDate(entry.timestamp)}</li>`).join('');
        const roleBadge = getRoleBadgeMarkup(user.role);
        const canManageModeratorRole = ['owner', 'moderator'].includes(getCurrentRoleName()) && user.role !== 'owner';
        return `
          <div class="moderation-item moderation-user-card">
            <div class="moderation-item-head">
              <strong>${escapeHtml(user.username)}</strong>
              ${roleBadge}
            </div>
            <div class="moderation-item-row"><span>Stav:</span><strong>${user.role === 'owner' ? 'Správca celého chatu' : (user.role === 'moderator' ? 'Moderátor' : (user.role === 'tester' ? 'Tester' : 'Aktívny'))}</strong></div>
            <div class="moderation-item-row"><span>Miesto:</span><strong>${escapeHtml(currentRoom || 'Spoločná')}</strong></div>
            <div class="moderation-item-row"><span>História trestov:</span><strong>${punishments.length ? 'Nie' : 'Žiadne'}</strong></div>
            <ul class="moderation-user-history">${recent || '<li>Žiadne záznamy.</li>'}</ul>
            <div class="moderation-actions-row">
              <button class="moderation-action request moderation-user-action" data-action="kick" data-target="${escapeHtml(user.username)}" type="button">Kick</button>
              <button class="moderation-action reject moderation-user-action" data-action="ban" data-target="${escapeHtml(user.username)}" type="button">Ban</button>
              ${canManageModeratorRole ? `<button class="moderation-action ${user.role === 'moderator' ? 'approve' : 'request'} moderation-role-toggle" data-target="${escapeHtml(user.username)}" data-role="${user.role === 'moderator' ? 'user' : 'moderator'}" type="button">${user.role === 'moderator' ? 'Odobrať rolu' : 'Priradiť rolu: Moderátor'}</button>` : ''}
            </div>
          </div>
        `;
      }).join('')}
    `;

    moderationContent.querySelectorAll('.moderation-user-action').forEach((button) => {
      button.addEventListener('click', () => {
        const { action, target } = button.dataset;
        openModerationActionModal({
          type: action === 'ban' ? 'ban' : 'kick',
          target,
          room: currentRoom || 'Spoločná',
          reason: action === 'ban' ? 'Porušenie pravidiel' : 'Vyhodenie z miestnosti',
          durationHours: action === 'ban' ? 24 : 0
        });
      });
    });

    moderationContent.querySelectorAll('.moderation-role-toggle').forEach((button) => {
      button.addEventListener('click', () => {
        const target = button.dataset.target;
        const nextRole = button.dataset.role === 'moderator' ? 'moderator' : 'user';
        if (!target) return;
        socket.emit('moderation:assign-role', { target, role: nextRole });
      });
    });

    const manualAssignBtn = moderationContent.querySelector('.moderation-role-assign-manual');
    if (manualAssignBtn) {
      manualAssignBtn.addEventListener('click', () => {
        const input = document.getElementById('moderation-role-target');
        const target = String(input && input.value ? input.value : '').trim();
        if (!target) {
          showToast('Napíš meno používateľa, ktorému chceš priradiť rolu Moderátor.');
          return;
        }
        socket.emit('moderation:assign-role', { target, role: 'moderator' });
      });
    }

    const userSearchInput = document.getElementById('moderation-user-search');
    if (userSearchInput) {
      userSearchInput.addEventListener('input', (event) => {
        const query = String(event.target.value || '').trim().toLowerCase();
        const cards = moderationContent.querySelectorAll('.moderation-user-card');
        let visibleCount = 0;

        cards.forEach((card) => {
          const username = (card.querySelector('.moderation-item-head strong')?.textContent || '').trim().toLowerCase();
          const matches = !query || username.includes(query);
          card.style.display = matches ? '' : 'none';
          if (matches) visibleCount += 1;
        });

        let emptyState = moderationContent.querySelector('.moderation-empty-filtered');
        if (!emptyState && !visibleCount) {
          emptyState = document.createElement('div');
          emptyState.className = 'moderation-empty moderation-empty-filtered';
          emptyState.textContent = 'Nenašli sa žiadni používatelia.';
          moderationContent.appendChild(emptyState);
        }

        if (emptyState) {
          emptyState.style.display = visibleCount ? 'none' : 'block';
        }
      });
    }
    return;
  }

  if (activeModerationTab === 'reports') {
    if (!reports.length) {
      moderationContent.innerHTML = '<div class="moderation-empty">Žiadne nové nahlásenia.</div>';
      return;
    }
    moderationContent.innerHTML = reports.map((item) => `
      <div class="moderation-item">
        <div class="moderation-item-head"><strong>${escapeHtml(item.reportedUser || 'Používateľ')}</strong><span>${escapeHtml(item.status || 'pending')}</span></div>
        <div class="moderation-item-row"><span>Reportér:</span><strong>${escapeHtml(item.reporter || '—')}</strong></div>
        <div class="moderation-item-row"><span>Miesto:</span><strong>${escapeHtml(item.room || 'Spoločná')}</strong></div>
        <div class="moderation-item-row"><span>Dôvod:</span><strong>${escapeHtml(item.reason || '—')}</strong></div>
        <div class="moderation-item-row"><span>Čas:</span><strong>${formatModerationDate(item.createdAt)}</strong></div>
      </div>
    `).join('');
    return;
  }

  if (activeModerationTab === 'appeals') {
    if (!appeals.length) {
      moderationContent.innerHTML = '<div class="moderation-empty">Žiadne odvolania čakajúce na spracovanie.</div>';
      return;
    }
    moderationContent.innerHTML = appeals.map((item) => `
      <div class="moderation-item">
        <div class="moderation-item-head"><strong>${escapeHtml(item.id)}</strong><span>${escapeHtml(item.status || 'pending')}</span></div>
        <div class="moderation-item-row"><span>Používateľ:</span><strong>${escapeHtml(item.username || '—')}</strong></div>
        <div class="moderation-item-row"><span>Typ:</span><strong>${escapeHtml(item.type || 'BAN')}</strong></div>
        <div class="moderation-item-row"><span>Dôvod:</span><strong>${escapeHtml(item.reason || '—')}</strong></div>
        <div class="moderation-item-row"><span>Text:</span><strong>${escapeHtml(item.text || '—')}</strong></div>
        <div class="moderation-item-row"><span>Čas:</span><strong>${formatModerationDate(item.createdAt)}</strong></div>
        <div class="moderation-actions-row">
          <button class="moderation-action approve" data-appeal-id="${escapeHtml(item.id)}" data-action="approved">Schváliť</button>
          <button class="moderation-action reject" data-appeal-id="${escapeHtml(item.id)}" data-action="rejected">Zamietnuť</button>
          <button class="moderation-action request" data-appeal-id="${escapeHtml(item.id)}" data-action="review">Ďalšie info</button>
        </div>
      </div>
    `).join('');
    moderationContent.querySelectorAll('.moderation-action').forEach((button) => {
      button.addEventListener('click', () => {
        const { appealId, action } = button.dataset;
        socket.emit('appeal:decide', { id: appealId, decision: action });
      });
    });
    return;
  }

  if (activeModerationTab === 'history') {
    if (!history.length) {
      moderationContent.innerHTML = '<div class="moderation-empty">História moderátorských akcií je prázdna.</div>';
      return;
    }
    moderationContent.innerHTML = history.slice(0, 12).map((item) => `
      <div class="moderation-item">
        <div class="moderation-item-head"><strong>${escapeHtml(item.type || 'Akcia')}</strong><span>${item.isTest ? 'TEST' : 'SKUTOČNÉ'}</span></div>
        <div class="moderation-item-row"><span>Actor:</span><strong>${escapeHtml(item.actor || '—')}</strong></div>
        <div class="moderation-item-row"><span>Target:</span><strong>${escapeHtml(item.target || '—')}</strong></div>
        <div class="moderation-item-row"><span>Dôvod:</span><strong>${escapeHtml(item.reason || '—')}</strong></div>
        <div class="moderation-item-row"><span>Dĺžka:</span><strong>${item.durationHours ? `${escapeHtml(item.durationHours)} h` : '—'}</strong></div>
        <div class="moderation-item-row"><span>Čas:</span><strong>${formatModerationDate(item.timestamp || item.createdAt)}</strong></div>
      </div>
    `).join('');
    return;
  }

  if (activeModerationTab === 'stats') {
    moderationContent.innerHTML = `
      <section class="admin-panel-card admin-stats-detail">
        <div class="admin-panel-heading"><div><h2>Štatistiky moderácie</h2><p>Aktuálne hodnoty zo servera</p></div></div>
        ${renderAdminActivityChart()}
        <div class="admin-stat-table">
          <div><span>Aktívni používatelia</span><strong>${moderationState.summary.activeUsers || 0}</strong></div>
          <div><span>Správy v aktuálnej relácii</span><strong>${moderationState.summary.totalMessages || 0}</strong></div>
          <div><span>Aktívne nahlásenia</span><strong>${reports.length}</strong></div>
          <div><span>Otvorené odvolania</span><strong>${moderationState.summary.openAppeals || 0}</strong></div>
          <div><span>Moderátorské akcie</span><strong>${moderationState.summary.totalActions || 0}</strong></div>
        </div>
      </section>
    `;
    return;
  }

  if (activeModerationTab === 'settings') {
    const currentTheme = adminDashboard && adminDashboard.classList.contains('is-light') ? 'Svetlý' : 'Tmavý';
    moderationContent.innerHTML = `
      <section class="admin-panel-card admin-settings-card">
        <div class="admin-panel-heading"><div><h2>Nastavenia panela</h2><p>Predvoľby sa ukladajú v tomto prehliadači.</p></div></div>
        <div class="admin-setting-row"><div><strong>Farebný vzhľad</strong><small>Aktuálny režim: ${currentTheme}</small></div><button class="admin-setting-button" type="button" data-admin-theme-toggle>Prepnúť vzhľad</button></div>
        <div class="admin-setting-row"><div><strong>Bezpečnostná brána</strong><small>Panel vyžaduje overenie heslom.</small></div><span class="admin-setting-status">Aktívna</span></div>
      </section>
    `;
    return;
  }

  if (activeModerationTab === 'security') {
    moderationContent.innerHTML = `
      <section class="admin-panel-card admin-info-card">
        <div class="admin-panel-heading"><div><h2>Bezpečnostná relácia</h2><p>Stav prístupu k moderátorskému panelu</p></div></div>
        <div class="admin-security-state"><span aria-hidden="true">⛨</span><div><strong>${moderationPanelUnlocked ? 'Panel odomknutý' : 'Panel uzamknutý'}</strong><p>${moderationPanelUnlocked ? 'Server overil heslo pre túto reláciu.' : 'Na prístup je potrebné opätovné overenie heslom.'}</p></div></div>
        <div class="admin-stat-table">
          <div><span>Úloha</span><strong>${escapeHtml(getCurrentRoleName())}</strong></div>
          <div><span>Socket spojenie</span><strong>${socket.connected ? 'Aktívne' : 'Neaktívne'}</strong></div>
          <div><span>Nezodpovedané odvolania</span><strong>${moderationState.summary.openAppeals || 0}</strong></div>
        </div>
      </section>
    `;
    return;
  }

  if (activeModerationTab === 'system') {
    moderationContent.innerHTML = `
      <section class="admin-panel-card admin-info-card">
        <div class="admin-panel-heading"><div><h2>Stav systému</h2><p>Informácie o aktuálnom spojení a paneli</p></div></div>
        <div class="admin-system-detail"><span class="admin-system-indicator ${socket.connected ? 'online' : ''}"></span><strong>${socket.connected ? 'Chatový server je dostupný' : 'Chatový server nie je dostupný'}</strong></div>
        <div class="admin-stat-table">
          <div><span>Real-time spojenie</span><strong>${socket.connected ? 'Socket.IO pripojené' : 'Čaká sa na spojenie'}</strong></div>
          <div><span>Aktívni používatelia</span><strong>${moderationState.summary.activeUsers || 0}</strong></div>
          <div><span>Čas kontroly</span><strong>${escapeHtml(new Intl.DateTimeFormat('sk-SK', { hour: '2-digit', minute: '2-digit', second: '2-digit' }).format(new Date()))}</strong></div>
        </div>
        <button class="admin-setting-button" type="button" data-admin-refresh>Obnoviť stav</button>
      </section>
    `;
    return;
  }

  renderAdminOverview();
}

function renderModerationPanel() {
  renderModerationStats();
  renderModerationContent();
  if (moderationNotificationBadge) {
    moderationNotificationBadge.textContent = String(unreadNotificationCount || 0);
    moderationNotificationBadge.style.display = unreadNotificationCount > 0 ? 'inline-flex' : 'none';
  }
  if (moderationBellOpen) {
    moderationBellOpen.textContent = `🔔 Notifikácie (${unreadNotificationCount || 0})`;
  }
}

function openModerationGate() {
  if (!moderationGateModal) return;
  if (moderationGateError) moderationGateError.textContent = '';
  if (moderationGatePassword) moderationGatePassword.value = '';
  moderationGateModal.style.display = 'flex';
  moderationGatePassword?.focus();
}

function closeModerationGate() {
  if (moderationGateModal) moderationGateModal.style.display = 'none';
  if (moderationGatePassword) moderationGatePassword.value = '';
}

function openModerationCenter() {
  if (!moderationCenterModal) return;
  if (!moderationPanelUnlocked) {
    openModerationGate();
    return;
  }
  moderationCenterModal.style.display = 'flex';
  socket.emit('moderation-center:request');
}

function closeModerationCenter() {
  if (moderationCenterModal) moderationCenterModal.style.display = 'none';
}

function showAppealForm({ type = 'BAN', reason = 'Porušenie pravidiel', user = currentUsername || localStorage.getItem('chatUsername') || 'Používateľ' } = {}) {
  if (!appealModal || !appealUsernameInput || !appealTypeInput || !appealReasonInput) return;
  appealUsernameInput.value = user;
  appealTypeInput.value = type;
  appealReasonInput.value = reason;
  appealTextInput.value = '';
  appealModal.style.display = 'flex';
}

function closeAppealForm() {
  if (appealModal) appealModal.style.display = 'none';
}

function playCinkTone() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const audioContext = new AudioCtx();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    oscillator.type = 'triangle';
    oscillator.frequency.value = 1200;
    gainNode.gain.value = 0.09;
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    oscillator.start();
    setTimeout(() => { oscillator.stop(); audioContext.close(); }, 130);
  } catch (error) {
    // browser sound fallback
  }
}

if (moderationCenterBtn) {
  moderationCenterBtn.addEventListener('click', openModerationCenter);
}
if (moderationGateClose) {
  moderationGateClose.addEventListener('click', closeModerationGate);
}
if (moderationGateForm) {
  moderationGateForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const password = moderationGatePassword ? moderationGatePassword.value : '';
    if (moderationGatePassword) moderationGatePassword.value = '';
    if (moderationGateError) moderationGateError.textContent = '';
    socket.emit('moderation-panel:unlock', { password });
  });
}
if (moderationDiscardReportBtn) {
  moderationDiscardReportBtn.addEventListener('click', discardSelectedReports);
}
if (moderationCenterClose) moderationCenterClose.addEventListener('click', closeModerationCenter);
if (moderationBellBtn) moderationBellBtn.addEventListener('click', () => {
  activeModerationTab = 'notifications';
  moderationTabs.forEach((item) => item.classList.toggle('active', item.dataset.tab === 'notifications'));
  renderModerationContent();
  openModerationCenter();
});
if (moderationBellOpen) moderationBellOpen.addEventListener('click', () => {
  activeModerationTab = 'notifications';
  moderationTabs.forEach((item) => item.classList.toggle('active', item.dataset.tab === 'notifications'));
  renderModerationContent();
  openModerationCenter();
});
if (moderationActionClose) moderationActionClose.addEventListener('click', closeModerationActionModal);
if (moderationActionCancel) moderationActionCancel.addEventListener('click', closeModerationActionModal);
if (moderationActionConfirm) moderationActionConfirm.addEventListener('click', () => {
  if (!pendingModerationAction) return;
  const selectedMode = document.querySelector('input[name="moderation-mode"]:checked')?.value || 'test';
  const payload = {
    ...pendingModerationAction,
    mode: selectedMode,
    reason: moderationActionReason && moderationActionReason.value ? moderationActionReason.value : pendingModerationAction.reason,
    room: moderationActionRoom && moderationActionRoom.value ? moderationActionRoom.value : pendingModerationAction.room,
    durationHours: Number(moderationActionDuration && moderationActionDuration.value ? moderationActionDuration.value : pendingModerationAction.durationHours || 0),
    note: moderationActionNote && moderationActionNote.value ? moderationActionNote.value : pendingModerationAction.note || '',
    actor: currentUsername || localStorage.getItem('chatUsername') || 'Správca'
  };
  socket.emit('moderation:execute', payload);
  closeModerationActionModal();
});
if (appealModalClose) appealModalClose.addEventListener('click', closeAppealForm);
if (appealSubmitBtn) {
  appealSubmitBtn.addEventListener('click', () => {
    const text = (appealTextInput && appealTextInput.value || '').trim();
    if (!text) {
      showToast('Napíš dôvod, prečo si myslíš, že ide o omyl.');
      return;
    }
    socket.emit('submit-appeal', {
      type: appealTypeInput ? appealTypeInput.value : 'BAN',
      reason: appealReasonInput ? appealReasonInput.value : 'Porušenie pravidiel',
      text,
      room: currentRoom || 'Spoločná',
      user: currentUsername || localStorage.getItem('chatUsername') || 'Používateľ'
    });
    closeAppealForm();
  });
}
moderationTabs.forEach((tab) => {
  tab.addEventListener('click', () => {
    activeModerationTab = tab.dataset.tab;
    moderationTabs.forEach((item) => {
      const isActive = item === tab;
      item.classList.toggle('active', isActive);
      if (isActive) item.setAttribute('aria-current', 'page');
      else item.removeAttribute('aria-current');
    });
    renderModerationContent();
  });
});

moderationContent?.addEventListener('click', (event) => {
  const tabButton = event.target.closest('[data-admin-tab]');
  if (tabButton) {
    const tabName = tabButton.dataset.adminTab;
    const targetTab = Array.from(moderationTabs).find((tab) => tab.dataset.tab === tabName);
    targetTab?.click();
    return;
  }
  if (event.target.closest('[data-admin-theme-toggle]')) {
    toggleAdminDashboardTheme();
    renderModerationContent();
    return;
  }
  if (event.target.closest('[data-admin-refresh]')) socket.emit('moderation-center:request');
});

adminThemeToggle?.addEventListener('click', toggleAdminDashboardTheme);
adminRefreshButton?.addEventListener('click', () => socket.emit('moderation-center:request'));
adminLogoutButton?.addEventListener('click', () => navLogout?.click());

let publicMessageHistory = [];
let currentRoom = normalizeRoomName(localStorage.getItem('chatCurrentRoom') || 'Spoločná');
const newsHistoryStorageKey = 'chatNewsHistoryV1';
function loadNewsHistoryEntries() {
  try {
    const stored = localStorage.getItem(newsHistoryStorageKey);
    if (!stored) {
      return [
        {
          title: 'Otázka dňa',
          body: 'V chate sa teraz každý deň zobrazuje nová otázka dňa, aby bol priestor pre zábavné a príjemné rozhovory.',
          createdAt: '2026-11-13T00:00:00.000Z'
        },
        {
          title: 'Modernizácia chatu',
          body: 'Chat bol upravený tak, aby bol čistejší, jednoduchší a lepšie prispôsobený každodenným rozhovorom.',
          createdAt: '2026-11-13T00:00:00.000Z'
        },
        {
          title: 'Filter nadávok',
          body: 'Filter nadávok bol upravený. Namiesto dvojitých hashtagov sa nadávky maskujú na znaky #.',
          createdAt: '2026-07-19T00:00:00.000Z'
        }
      ];
    }
    const parsed = JSON.parse(stored);
    return Array.isArray(parsed) ? parsed : [];
  } catch (_) {
    return [];
  }
}
const SHARED_PROFILE_KEY = 'chatProfileV1';

// Each nickname has its own profile, so people sharing one device do not see each other's photo.
function profileOwnerKey(username) {
  return String(username || '').trim().toLocaleLowerCase('en-US');
}

function profileStorageKey() {
  return `${SHARED_PROFILE_KEY}:${profileOwnerKey(localStorage.getItem('chatUsername'))}`;
}

// Older versions kept one profile for the whole browser. Only its owner knows whose it is.
function claimSharedProfile(username) {
  const shared = localStorage.getItem(SHARED_PROFILE_KEY);
  if (!shared || localStorage.getItem(profileStorageKey())) return;
  const askedKey = `${SHARED_PROFILE_KEY}Asked`;
  const asked = (localStorage.getItem(askedKey) || '').split('|');
  if (asked.includes(profileOwnerKey(username))) return;
  if (window.confirm(`V tomto zariadení je uložený starší profil s fotkou alebo údajmi. Patrí tebe, ${username}? Ak nie, stlač Zrušiť.`)) {
    localStorage.removeItem(SHARED_PROFILE_KEY);
    localStorage.removeItem(askedKey);
    localStorage.setItem(profileStorageKey(), shared);
    return;
  }
  localStorage.setItem(askedKey, [...asked.filter(Boolean), profileOwnerKey(username)].join('|'));
}

function loadProfileData() {
  try {
    const raw = localStorage.getItem(profileStorageKey());
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch (_) {
    return {};
  }
}
function saveProfileData(data) {
  localStorage.setItem(profileStorageKey(), JSON.stringify(data));
}
function resizeProfileAvatarSource(source) {
  const originalMatch = /^data:image\/(?:jpeg|png|webp);base64,([A-Za-z0-9+/]+={0,2})$/.exec(source);
  if (originalMatch) {
    const base64 = originalMatch[1];
    const padding = base64.endsWith('==') ? 2 : base64.endsWith('=') ? 1 : 0;
    if (base64.length * 3 / 4 - padding <= 64 * 1024) return Promise.resolve(source);
  }
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onerror = () => reject(new Error('Súbor nie je platný obrázok.'));
    image.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = image.naturalWidth;
      canvas.height = image.naturalHeight;
      const context = canvas.getContext('2d');
      if (!context) {
        reject(new Error('Fotku sa nepodarilo spracovať.'));
        return;
      }
      context.fillStyle = '#ffffff';
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      for (const quality of [0.9, 0.8, 0.7, 0.6, 0.5, 0.4, 0.3]) {
        const dataUrl = canvas.toDataURL('image/jpeg', quality);
        const base64 = dataUrl.slice(dataUrl.indexOf(',') + 1);
        const padding = base64.endsWith('==') ? 2 : base64.endsWith('=') ? 1 : 0;
        const byteLength = base64.length * 3 / 4 - padding;
        if (byteLength <= 64 * 1024) {
          resolve(dataUrl);
          return;
        }
      }
      reject(new Error('Fotka je príliš veľká. Zvoľ menší alebo jednoduchší obrázok.'));
    };
    image.src = source;
  });
}
function createProfileAvatarDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Fotku sa nepodarilo načítať.'));
    reader.onload = () => resizeProfileAvatarSource(String(reader.result || '')).then(resolve, reject);
    reader.readAsDataURL(file);
  });
}
let weeklyChallengeProgress = { streakDays: 0, daysToGoldCup: 7, goldCups: 0 };

function renderWeeklyChallengeProfile() {
  if (profileStreakDays) profileStreakDays.textContent = String(weeklyChallengeProgress.streakDays);
  if (profileStreakProgress) profileStreakProgress.textContent = `${weeklyChallengeProgress.streakDays % 7}/7 dní do zlatého pohára`;
  if (profileGoldCups) profileGoldCups.textContent = String(weeklyChallengeProgress.goldCups);
}

function renderProfileForm() {
  const data = loadProfileData();
  renderWeeklyChallengeProfile();
  if (profileBioInput) profileBioInput.value = data.bio || '';
  if (profileAgeInput) profileAgeInput.value = data.age || '';
  if (profileBirthdateInput) profileBirthdateInput.value = data.birthdate || '';
  if (profileCityInput) profileCityInput.value = data.city || '';
  if (profileStatusInput) profileStatusInput.value = data.status || '';
  if (profileHobbiesInput) profileHobbiesInput.value = data.hobbies || '';

  if (profileAvatarPreview && profileAvatarEmpty) {
    if (data.avatarDataUrl) {
      profileAvatarPreview.src = data.avatarDataUrl;
      profileAvatarPreview.style.display = 'block';
      profileAvatarEmpty.style.display = 'none';
      if (profileAvatarRemove) profileAvatarRemove.style.display = 'grid';
    } else {
      profileAvatarPreview.removeAttribute('src');
      profileAvatarPreview.style.display = 'none';
      profileAvatarEmpty.style.display = 'flex';
      if (profileAvatarRemove) profileAvatarRemove.style.display = 'none';
    }
  }
}
function openProfileModal() {
  renderProfileForm();
  if (profileModal) profileModal.style.display = 'flex';
}
function closeProfileModal() {
  if (profileModal) profileModal.style.display = 'none';
}
function closeProfilePhotoPrompt() {
  if (profilePhotoPrompt) profilePhotoPrompt.style.display = 'none';
}
function openProfilePhotoPrompt() {
  if (profilePhotoPrompt) profilePhotoPrompt.style.display = 'flex';
}
let newsHistoryEntries = loadNewsHistoryEntries();
let lastClearTime = Number(localStorage.getItem('chatClearAt') || 0) || 0;
let countdownState = null;
const PHOTO_PROMPT_SEEN_KEY = 'chatPhotoPromptSeen';

// The photo offer is shown once for each nickname in this browser.
function claimPhotoPrompt(username) {
  let seen = [];
  try {
    const saved = JSON.parse(localStorage.getItem(PHOTO_PROMPT_SEEN_KEY));
    if (Array.isArray(saved)) seen = saved;
  } catch (error) {
    // A damaged record only means that the offer is shown once more.
  }
  const key = profileOwnerKey(username);
  if (seen.includes(key)) return false;
  localStorage.setItem(PHOTO_PROMPT_SEEN_KEY, JSON.stringify([...seen, key].slice(-50)));
  return true;
}
let profilePhotoPromptPending = false;
let adventCalendarShown = false;
let quizLobbyPlayers = new Set();
let activeWordGame = null;
let quizRoundState = null;
const chatLoadingOverlay = document.getElementById('chat-loading-overlay');
const quizQuestions = [
  { category: 'Geografia', question: 'Ktoré mesto je hlavné mesto Slovenska?', answer: 'Bratislava' },
  { category: 'Veda', question: 'Ktorá planéta je známa ako Červená planéta?', answer: 'Mars' },
  { category: 'História', question: 'Kto bol prvým človekom na Mesiaci?', answer: 'Neil Armstrong', altAnswers: ['Armstrong'] },
  { category: 'Kultúra', question: 'Aký je slovenský názov pre jablko?', answer: 'Jablko' },
  { category: 'Matematika', question: 'Koľko je 7 × 8?', answer: '56' },
  { category: 'Zvieratá', question: 'Aké zviera je najväčšie na svete?', answer: 'Modrá veľryba', altAnswers: ['Vráskavec obrovský', 'Veľryba'] },
  { category: 'Technológia', question: 'Čo znamená skratka CPU?', answer: 'Central Processing Unit', altAnswers: ['CPU'] },
  { category: 'Sport', question: 'V ktorom športovom odvetví sa hrajú sety a body?', answer: 'Tenis' },
  { category: 'Astronómia', question: 'Aký je názov najbližšej planéty k Slnku?', answer: 'Merkúr' },
  { category: 'Literatúra', question: 'Kto napísal román Hamlet?', answer: 'William Shakespeare', altAnswers: ['Shakespeare'] },
  { category: 'Geografia', question: 'Ako sa volá hlavné mesto Turecka?', answer: 'Ankara' },
  { category: 'Veda', question: 'Aký chemický prvok má značku O?', answer: 'Kyslík' },
  { category: 'História', question: 'Ktorý český kráľ bol známy ako svätý?', answer: 'Václav I', altAnswers: ['Svätý Václav', 'Václav Svätý', 'Václav'] },
  { category: 'Sport', question: 'V akom športe sa hrá na ihrisku s 11 hráčmi?', answer: 'Futbal' },
  { category: 'Astronómia', question: 'Ktorá planéta má najviac prstencov?', answer: 'Saturn' },
  { category: 'Technológia', question: 'Čo znamená skratka Wi‑Fi?', answer: 'Wireless Fidelity', altAnswers: ['Wifi', 'Wi-Fi'] },
  { category: 'Zvieratá', question: 'Ako sa volá najrýchlejšie zviera na svete?', answer: 'Gepard' },
  { category: 'Matematika', question: 'Koľko je 9 × 9?', answer: '81' },
  { category: 'Kultúra', question: 'Ako sa volá najvyšší vrch Slovenska?', answer: 'Gerlachovský štít', altAnswers: ['Gerlachovský', 'Gerlach'] },
  { category: 'Literatúra', question: 'Kto napísal román Malý princ?', answer: 'Antoine de Saint-Exupéry', altAnswers: ['Saint-Exupéry', 'Saint Exupery', 'Exupéry'] },
  { category: 'Matematika', question: 'Koľko je 2 × 2?', answer: '4' },
  { category: 'Matematika', question: 'Koľko je 2 × 3?', answer: '6' },
  { category: 'Matematika', question: 'Koľko je 2 × 4?', answer: '8' },
  { category: 'Matematika', question: 'Koľko je 2 × 5?', answer: '10' },
  { category: 'Matematika', question: 'Koľko je 2 × 6?', answer: '12' },
  { category: 'Matematika', question: 'Koľko je 2 × 7?', answer: '14' },
  { category: 'Matematika', question: 'Koľko je 2 × 8?', answer: '16' },
  { category: 'Matematika', question: 'Koľko je 2 × 9?', answer: '18' },
  { category: 'Matematika', question: 'Koľko je 2 × 10?', answer: '20' },
  { category: 'Matematika', question: 'Koľko je 2 × 11?', answer: '22' },
  { category: 'Matematika', question: 'Koľko je 2 × 12?', answer: '24' },
  { category: 'Matematika', question: 'Koľko je 3 × 3?', answer: '9' },
  { category: 'Matematika', question: 'Koľko je 3 × 4?', answer: '12' },
  { category: 'Matematika', question: 'Koľko je 3 × 5?', answer: '15' },
  { category: 'Matematika', question: 'Koľko je 3 × 6?', answer: '18' },
  { category: 'Matematika', question: 'Koľko je 3 × 7?', answer: '21' },
  { category: 'Matematika', question: 'Koľko je 3 × 8?', answer: '24' },
  { category: 'Matematika', question: 'Koľko je 3 × 9?', answer: '27' },
  { category: 'Matematika', question: 'Koľko je 3 × 10?', answer: '30' },
  { category: 'Matematika', question: 'Koľko je 3 × 11?', answer: '33' },
  { category: 'Matematika', question: 'Koľko je 3 × 12?', answer: '36' },
  { category: 'Matematika', question: 'Koľko je 4 × 4?', answer: '16' },
  { category: 'Matematika', question: 'Koľko je 4 × 5?', answer: '20' },
  { category: 'Matematika', question: 'Koľko je 4 × 6?', answer: '24' },
  { category: 'Matematika', question: 'Koľko je 4 × 7?', answer: '28' },
  { category: 'Matematika', question: 'Koľko je 4 × 8?', answer: '32' },
  { category: 'Matematika', question: 'Koľko je 4 × 9?', answer: '36' },
  { category: 'Matematika', question: 'Koľko je 4 × 10?', answer: '40' },
  { category: 'Matematika', question: 'Koľko je 4 × 11?', answer: '44' },
  { category: 'Matematika', question: 'Koľko je 4 × 12?', answer: '48' },
  { category: 'Matematika', question: 'Koľko je 5 × 5?', answer: '25' },
  { category: 'Matematika', question: 'Koľko je 5 × 6?', answer: '30' },
  { category: 'Matematika', question: 'Koľko je 5 × 7?', answer: '35' },
  { category: 'Matematika', question: 'Koľko je 5 × 8?', answer: '40' },
  { category: 'Matematika', question: 'Koľko je 5 × 9?', answer: '45' },
  { category: 'Matematika', question: 'Koľko je 5 × 10?', answer: '50' },
  { category: 'Matematika', question: 'Koľko je 5 × 11?', answer: '55' },
  { category: 'Matematika', question: 'Koľko je 5 × 12?', answer: '60' },
  { category: 'Matematika', question: 'Koľko je 6 × 6?', answer: '36' },
  { category: 'Matematika', question: 'Koľko je 6 × 7?', answer: '42' },
  { category: 'Matematika', question: 'Koľko je 6 × 8?', answer: '48' },
  { category: 'Matematika', question: 'Koľko je 6 × 9?', answer: '54' },
  { category: 'Matematika', question: 'Koľko je 6 × 10?', answer: '60' },
  { category: 'Matematika', question: 'Koľko je 6 × 11?', answer: '66' },
  { category: 'Matematika', question: 'Koľko je 6 × 12?', answer: '72' },
  { category: 'Matematika', question: 'Koľko je 7 × 7?', answer: '49' },
  { category: 'Matematika', question: 'Koľko je 7 × 9?', answer: '63' },
  { category: 'Matematika', question: 'Koľko je 7 × 10?', answer: '70' },
  { category: 'Matematika', question: 'Koľko je 7 × 11?', answer: '77' },
  { category: 'Matematika', question: 'Koľko je 7 × 12?', answer: '84' },
  { category: 'Matematika', question: 'Koľko je 8 × 8?', answer: '64' },
  { category: 'Matematika', question: 'Koľko je 8 × 9?', answer: '72' },
  { category: 'Matematika', question: 'Koľko je 8 × 10?', answer: '80' },
  { category: 'Matematika', question: 'Koľko je 8 × 11?', answer: '88' },
  { category: 'Matematika', question: 'Koľko je 8 × 12?', answer: '96' },
  { category: 'Matematika', question: 'Koľko je 9 × 10?', answer: '90' },
  { category: 'Matematika', question: 'Koľko je 9 × 11?', answer: '99' },
  { category: 'Matematika', question: 'Koľko je 9 × 12?', answer: '108' },
  { category: 'Matematika', question: 'Koľko je 10 × 10?', answer: '100' },
  { category: 'Matematika', question: 'Koľko je 10 × 11?', answer: '110' },
  { category: 'Matematika', question: 'Koľko je 10 × 12?', answer: '120' },
  { category: 'Matematika', question: 'Koľko je 11 × 11?', answer: '121' },
  { category: 'Matematika', question: 'Koľko je 11 × 12?', answer: '132' },
  { category: 'Matematika', question: 'Koľko je 12 × 12?', answer: '144' },
  { category: 'Matematika', question: 'Aká je druhá mocnina čísla 1?', answer: '1' },
  { category: 'Matematika', question: 'Aká je druhá mocnina čísla 2?', answer: '4' },
  { category: 'Matematika', question: 'Aká je druhá mocnina čísla 3?', answer: '9' },
  { category: 'Matematika', question: 'Aká je druhá mocnina čísla 4?', answer: '16' },
  { category: 'Matematika', question: 'Aká je druhá mocnina čísla 5?', answer: '25' },
  { category: 'Matematika', question: 'Aká je druhá mocnina čísla 6?', answer: '36' },
  { category: 'Matematika', question: 'Aká je druhá mocnina čísla 7?', answer: '49' },
  { category: 'Matematika', question: 'Aká je druhá mocnina čísla 8?', answer: '64' },
  { category: 'Matematika', question: 'Aká je druhá mocnina čísla 9?', answer: '81' },
  { category: 'Matematika', question: 'Aká je druhá mocnina čísla 10?', answer: '100' },
  { category: 'Matematika', question: 'Aká je druhá mocnina čísla 11?', answer: '121' },
  { category: 'Matematika', question: 'Aká je druhá mocnina čísla 12?', answer: '144' },
  { category: 'Matematika', question: 'Aká je druhá mocnina čísla 13?', answer: '169' },
  { category: 'Matematika', question: 'Aká je druhá mocnina čísla 14?', answer: '196' },
  { category: 'Matematika', question: 'Aká je druhá mocnina čísla 15?', answer: '225' },
  { category: 'Matematika', question: 'Aká je druhá mocnina čísla 16?', answer: '256' },
  { category: 'Matematika', question: 'Aká je druhá mocnina čísla 17?', answer: '289' },
  { category: 'Matematika', question: 'Aká je druhá mocnina čísla 18?', answer: '324' },
  { category: 'Matematika', question: 'Aká je druhá mocnina čísla 19?', answer: '361' },
  { category: 'Matematika', question: 'Aká je druhá mocnina čísla 20?', answer: '400' },
  { category: 'Matematika', question: 'Aká je druhá mocnina čísla 21?', answer: '441' },
  { category: 'Matematika', question: 'Aká je druhá mocnina čísla 22?', answer: '484' },
  { category: 'Matematika', question: 'Aká je druhá mocnina čísla 23?', answer: '529' },
  { category: 'Matematika', question: 'Aká je druhá mocnina čísla 24?', answer: '576' },
  { category: 'Matematika', question: 'Aká je druhá mocnina čísla 25?', answer: '625' },
  { category: 'Matematika', question: 'Aká je druhá mocnina čísla 26?', answer: '676' },
  { category: 'Matematika', question: 'Aká je druhá mocnina čísla 27?', answer: '729' },
  { category: 'Matematika', question: 'Aká je druhá mocnina čísla 28?', answer: '784' },
  { category: 'Matematika', question: 'Aká je druhá mocnina čísla 29?', answer: '841' },
  { category: 'Matematika', question: 'Aká je druhá mocnina čísla 30?', answer: '900' },
  { category: 'Matematika', question: 'Aká je druhá mocnina čísla 31?', answer: '961' },
  { category: 'Matematika', question: 'Aká je druhá mocnina čísla 32?', answer: '1024' },
  { category: 'Matematika', question: 'Aká je druhá mocnina čísla 33?', answer: '1089' },
  { category: 'Matematika', question: 'Aká je druhá mocnina čísla 34?', answer: '1156' },
  { category: 'Matematika', question: 'Aká je druhá mocnina čísla 35?', answer: '1225' },
  { category: 'Matematika', question: 'Aká je druhá mocnina čísla 36?', answer: '1296' },
  { category: 'Matematika', question: 'Aká je druhá mocnina čísla 37?', answer: '1369' },
  { category: 'Matematika', question: 'Aká je druhá mocnina čísla 38?', answer: '1444' },
  { category: 'Matematika', question: 'Aká je druhá mocnina čísla 39?', answer: '1521' },
  { category: 'Matematika', question: 'Aká je druhá mocnina čísla 40?', answer: '1600' },
  { category: 'Matematika', question: 'Aká je druhá mocnina čísla 41?', answer: '1681' },
  { category: 'Matematika', question: 'Aká je druhá mocnina čísla 42?', answer: '1764' },
  { category: 'Matematika', question: 'Aká je druhá mocnina čísla 43?', answer: '1849' },
  { category: 'Matematika', question: 'Aká je druhá mocnina čísla 44?', answer: '1936' },
  { category: 'Matematika', question: 'Aká je druhá mocnina čísla 45?', answer: '2025' },
  { category: 'Matematika', question: 'Aká je druhá mocnina čísla 46?', answer: '2116' },
  { category: 'Matematika', question: 'Aká je druhá mocnina čísla 47?', answer: '2209' },
  { category: 'Matematika', question: 'Aká je druhá mocnina čísla 48?', answer: '2304' },
  { category: 'Matematika', question: 'Aká je druhá mocnina čísla 49?', answer: '2401' },
  { category: 'Matematika', question: 'Aká je druhá mocnina čísla 50?', answer: '2500' },
  { category: 'Matematika', question: 'Aká je druhá mocnina čísla 51?', answer: '2601' },
  { category: 'Matematika', question: 'Aká je druhá mocnina čísla 52?', answer: '2704' },
  { category: 'Matematika', question: 'Aká je druhá mocnina čísla 53?', answer: '2809' },
  { category: 'Matematika', question: 'Aká je druhá mocnina čísla 54?', answer: '2916' },
  { category: 'Matematika', question: 'Aká je druhá mocnina čísla 55?', answer: '3025' },
  { category: 'Matematika', question: 'Aká je druhá mocnina čísla 56?', answer: '3136' },
  { category: 'Matematika', question: 'Aká je druhá mocnina čísla 57?', answer: '3249' },
  { category: 'Matematika', question: 'Aká je druhá mocnina čísla 58?', answer: '3364' },
  { category: 'Matematika', question: 'Aká je druhá mocnina čísla 59?', answer: '3481' },
  { category: 'Matematika', question: 'Aká je druhá mocnina čísla 60?', answer: '3600' },
  { category: 'Matematika', question: 'Aká je tretia mocnina čísla 1?', answer: '1' },
  { category: 'Matematika', question: 'Aká je tretia mocnina čísla 2?', answer: '8' },
  { category: 'Matematika', question: 'Aká je tretia mocnina čísla 3?', answer: '27' },
  { category: 'Matematika', question: 'Aká je tretia mocnina čísla 4?', answer: '64' },
  { category: 'Matematika', question: 'Aká je tretia mocnina čísla 5?', answer: '125' },
  { category: 'Matematika', question: 'Aká je tretia mocnina čísla 6?', answer: '216' },
  { category: 'Matematika', question: 'Aká je tretia mocnina čísla 7?', answer: '343' },
  { category: 'Matematika', question: 'Aká je tretia mocnina čísla 8?', answer: '512' },
  { category: 'Matematika', question: 'Aká je tretia mocnina čísla 9?', answer: '729' },
  { category: 'Matematika', question: 'Aká je tretia mocnina čísla 10?', answer: '1000' },
  { category: 'Matematika', question: 'Aká je tretia mocnina čísla 11?', answer: '1331' },
  { category: 'Matematika', question: 'Aká je tretia mocnina čísla 12?', answer: '1728' },
  { category: 'Matematika', question: 'Aká je tretia mocnina čísla 13?', answer: '2197' },
  { category: 'Matematika', question: 'Aká je tretia mocnina čísla 14?', answer: '2744' },
  { category: 'Matematika', question: 'Aká je tretia mocnina čísla 15?', answer: '3375' },
  { category: 'Matematika', question: 'Aká je tretia mocnina čísla 16?', answer: '4096' },
  { category: 'Matematika', question: 'Aká je tretia mocnina čísla 17?', answer: '4913' },
  { category: 'Matematika', question: 'Aká je tretia mocnina čísla 18?', answer: '5832' },
  { category: 'Matematika', question: 'Aká je tretia mocnina čísla 19?', answer: '6859' },
  { category: 'Matematika', question: 'Aká je tretia mocnina čísla 20?', answer: '8000' },
  { category: 'Matematika', question: 'Akému číslu zodpovedá rímska číslica I?', answer: '1' },
  { category: 'Matematika', question: 'Akému číslu zodpovedá rímska číslica II?', answer: '2' },
  { category: 'Matematika', question: 'Akému číslu zodpovedá rímska číslica III?', answer: '3' },
  { category: 'Matematika', question: 'Akému číslu zodpovedá rímska číslica IV?', answer: '4' },
  { category: 'Matematika', question: 'Akému číslu zodpovedá rímska číslica V?', answer: '5' },
  { category: 'Matematika', question: 'Akému číslu zodpovedá rímska číslica VI?', answer: '6' },
  { category: 'Matematika', question: 'Akému číslu zodpovedá rímska číslica VII?', answer: '7' },
  { category: 'Matematika', question: 'Akému číslu zodpovedá rímska číslica VIII?', answer: '8' },
  { category: 'Matematika', question: 'Akému číslu zodpovedá rímska číslica IX?', answer: '9' },
  { category: 'Matematika', question: 'Akému číslu zodpovedá rímska číslica X?', answer: '10' },
  { category: 'Matematika', question: 'Akému číslu zodpovedá rímska číslica XI?', answer: '11' },
  { category: 'Matematika', question: 'Akému číslu zodpovedá rímska číslica XII?', answer: '12' },
  { category: 'Matematika', question: 'Akému číslu zodpovedá rímska číslica XIII?', answer: '13' },
  { category: 'Matematika', question: 'Akému číslu zodpovedá rímska číslica XIV?', answer: '14' },
  { category: 'Matematika', question: 'Akému číslu zodpovedá rímska číslica XV?', answer: '15' },
  { category: 'Matematika', question: 'Akému číslu zodpovedá rímska číslica XVI?', answer: '16' },
  { category: 'Matematika', question: 'Akému číslu zodpovedá rímska číslica XVII?', answer: '17' },
  { category: 'Matematika', question: 'Akému číslu zodpovedá rímska číslica XVIII?', answer: '18' },
  { category: 'Matematika', question: 'Akému číslu zodpovedá rímska číslica XIX?', answer: '19' },
  { category: 'Matematika', question: 'Akému číslu zodpovedá rímska číslica XX?', answer: '20' },
  { category: 'Matematika', question: 'Akému číslu zodpovedá rímska číslica XXI?', answer: '21' },
  { category: 'Matematika', question: 'Akému číslu zodpovedá rímska číslica XXII?', answer: '22' },
  { category: 'Matematika', question: 'Akému číslu zodpovedá rímska číslica XXIII?', answer: '23' },
  { category: 'Matematika', question: 'Akému číslu zodpovedá rímska číslica XXIV?', answer: '24' },
  { category: 'Matematika', question: 'Akému číslu zodpovedá rímska číslica XXV?', answer: '25' },
  { category: 'Matematika', question: 'Akému číslu zodpovedá rímska číslica XXVI?', answer: '26' },
  { category: 'Matematika', question: 'Akému číslu zodpovedá rímska číslica XXVII?', answer: '27' },
  { category: 'Matematika', question: 'Akému číslu zodpovedá rímska číslica XXVIII?', answer: '28' },
  { category: 'Matematika', question: 'Akému číslu zodpovedá rímska číslica XXIX?', answer: '29' },
  { category: 'Matematika', question: 'Akému číslu zodpovedá rímska číslica XXX?', answer: '30' },
  { category: 'Matematika', question: 'Akému číslu zodpovedá rímska číslica XXXI?', answer: '31' },
  { category: 'Matematika', question: 'Akému číslu zodpovedá rímska číslica XXXII?', answer: '32' },
  { category: 'Matematika', question: 'Akému číslu zodpovedá rímska číslica XXXIII?', answer: '33' },
  { category: 'Matematika', question: 'Akému číslu zodpovedá rímska číslica XXXIV?', answer: '34' },
  { category: 'Matematika', question: 'Akému číslu zodpovedá rímska číslica XXXV?', answer: '35' },
  { category: 'Matematika', question: 'Akému číslu zodpovedá rímska číslica XXXVI?', answer: '36' },
  { category: 'Matematika', question: 'Akému číslu zodpovedá rímska číslica XXXVII?', answer: '37' },
  { category: 'Matematika', question: 'Akému číslu zodpovedá rímska číslica XXXVIII?', answer: '38' },
  { category: 'Matematika', question: 'Akému číslu zodpovedá rímska číslica XXXIX?', answer: '39' },
  { category: 'Matematika', question: 'Akému číslu zodpovedá rímska číslica XL?', answer: '40' },
  { category: 'Matematika', question: 'Akému číslu zodpovedá rímska číslica XLI?', answer: '41' },
  { category: 'Matematika', question: 'Akému číslu zodpovedá rímska číslica XLII?', answer: '42' },
  { category: 'Matematika', question: 'Akému číslu zodpovedá rímska číslica XLIII?', answer: '43' },
  { category: 'Matematika', question: 'Akému číslu zodpovedá rímska číslica XLIV?', answer: '44' },
  { category: 'Matematika', question: 'Akému číslu zodpovedá rímska číslica XLV?', answer: '45' },
  { category: 'Matematika', question: 'Akému číslu zodpovedá rímska číslica XLVI?', answer: '46' },
  { category: 'Matematika', question: 'Akému číslu zodpovedá rímska číslica XLVII?', answer: '47' },
  { category: 'Matematika', question: 'Akému číslu zodpovedá rímska číslica XLVIII?', answer: '48' },
  { category: 'Matematika', question: 'Akému číslu zodpovedá rímska číslica XLIX?', answer: '49' },
  { category: 'Matematika', question: 'Akému číslu zodpovedá rímska číslica L?', answer: '50' },
  { category: 'Matematika', question: 'Akému číslu zodpovedá rímska číslica LI?', answer: '51' },
  { category: 'Matematika', question: 'Akému číslu zodpovedá rímska číslica LII?', answer: '52' },
  { category: 'Matematika', question: 'Akému číslu zodpovedá rímska číslica LIII?', answer: '53' },
  { category: 'Matematika', question: 'Akému číslu zodpovedá rímska číslica LIV?', answer: '54' },
  { category: 'Matematika', question: 'Akému číslu zodpovedá rímska číslica LV?', answer: '55' },
  { category: 'Matematika', question: 'Akému číslu zodpovedá rímska číslica LVI?', answer: '56' },
  { category: 'Matematika', question: 'Akému číslu zodpovedá rímska číslica LVII?', answer: '57' },
  { category: 'Matematika', question: 'Akému číslu zodpovedá rímska číslica LVIII?', answer: '58' },
  { category: 'Matematika', question: 'Akému číslu zodpovedá rímska číslica LIX?', answer: '59' },
  { category: 'Matematika', question: 'Akému číslu zodpovedá rímska číslica LX?', answer: '60' },
  { category: 'Matematika', question: 'Akému číslu zodpovedá rímska číslica LXI?', answer: '61' },
  { category: 'Matematika', question: 'Akému číslu zodpovedá rímska číslica LXII?', answer: '62' },
  { category: 'Matematika', question: 'Akému číslu zodpovedá rímska číslica LXIII?', answer: '63' },
  { category: 'Matematika', question: 'Akému číslu zodpovedá rímska číslica LXIV?', answer: '64' },
  { category: 'Matematika', question: 'Akému číslu zodpovedá rímska číslica LXV?', answer: '65' },
  { category: 'Matematika', question: 'Akému číslu zodpovedá rímska číslica LXVI?', answer: '66' },
  { category: 'Matematika', question: 'Akému číslu zodpovedá rímska číslica LXVII?', answer: '67' },
  { category: 'Matematika', question: 'Akému číslu zodpovedá rímska číslica LXVIII?', answer: '68' },
  { category: 'Matematika', question: 'Akému číslu zodpovedá rímska číslica LXIX?', answer: '69' },
  { category: 'Matematika', question: 'Akému číslu zodpovedá rímska číslica LXX?', answer: '70' },
  { category: 'Matematika', question: 'Akému číslu zodpovedá rímska číslica LXXI?', answer: '71' },
  { category: 'Matematika', question: 'Akému číslu zodpovedá rímska číslica LXXII?', answer: '72' },
  { category: 'Matematika', question: 'Akému číslu zodpovedá rímska číslica LXXIII?', answer: '73' },
  { category: 'Matematika', question: 'Akému číslu zodpovedá rímska číslica LXXIV?', answer: '74' },
  { category: 'Matematika', question: 'Akému číslu zodpovedá rímska číslica LXXV?', answer: '75' },
  { category: 'Matematika', question: 'Akému číslu zodpovedá rímska číslica LXXVI?', answer: '76' },
  { category: 'Matematika', question: 'Akému číslu zodpovedá rímska číslica LXXVII?', answer: '77' },
  { category: 'Matematika', question: 'Akému číslu zodpovedá rímska číslica LXXVIII?', answer: '78' },
  { category: 'Matematika', question: 'Akému číslu zodpovedá rímska číslica LXXIX?', answer: '79' },
  { category: 'Matematika', question: 'Akému číslu zodpovedá rímska číslica LXXX?', answer: '80' },
  { category: 'Matematika', question: 'Akému číslu zodpovedá rímska číslica LXXXI?', answer: '81' },
  { category: 'Matematika', question: 'Akému číslu zodpovedá rímska číslica LXXXII?', answer: '82' },
  { category: 'Matematika', question: 'Akému číslu zodpovedá rímska číslica LXXXIII?', answer: '83' },
  { category: 'Matematika', question: 'Akému číslu zodpovedá rímska číslica LXXXIV?', answer: '84' },
  { category: 'Matematika', question: 'Akému číslu zodpovedá rímska číslica LXXXV?', answer: '85' },
  { category: 'Matematika', question: 'Akému číslu zodpovedá rímska číslica LXXXVI?', answer: '86' },
  { category: 'Matematika', question: 'Akému číslu zodpovedá rímska číslica LXXXVII?', answer: '87' },
  { category: 'Matematika', question: 'Akému číslu zodpovedá rímska číslica LXXXVIII?', answer: '88' },
  { category: 'Matematika', question: 'Akému číslu zodpovedá rímska číslica LXXXIX?', answer: '89' },
  { category: 'Matematika', question: 'Akému číslu zodpovedá rímska číslica XC?', answer: '90' },
  { category: 'Matematika', question: 'Akému číslu zodpovedá rímska číslica XCI?', answer: '91' },
  { category: 'Matematika', question: 'Akému číslu zodpovedá rímska číslica XCII?', answer: '92' },
  { category: 'Matematika', question: 'Akému číslu zodpovedá rímska číslica XCIII?', answer: '93' },
  { category: 'Matematika', question: 'Akému číslu zodpovedá rímska číslica XCIV?', answer: '94' },
  { category: 'Matematika', question: 'Akému číslu zodpovedá rímska číslica XCV?', answer: '95' },
  { category: 'Matematika', question: 'Akému číslu zodpovedá rímska číslica XCVI?', answer: '96' },
  { category: 'Matematika', question: 'Akému číslu zodpovedá rímska číslica XCVII?', answer: '97' },
  { category: 'Matematika', question: 'Akému číslu zodpovedá rímska číslica XCVIII?', answer: '98' },
  { category: 'Matematika', question: 'Akému číslu zodpovedá rímska číslica XCIX?', answer: '99' },
  { category: 'Matematika', question: 'Akému číslu zodpovedá rímska číslica C?', answer: '100' },
  { category: 'Matematika', question: 'Koľko gramov má 1 kilogram?', answer: '1000' },
  { category: 'Matematika', question: 'Koľko gramov má 2 kilogramy?', answer: '2000' },
  { category: 'Matematika', question: 'Koľko gramov má 3 kilogramy?', answer: '3000' },
  { category: 'Matematika', question: 'Koľko gramov má 4 kilogramy?', answer: '4000' },
  { category: 'Matematika', question: 'Koľko gramov má 5 kilogramy?', answer: '5000' },
  { category: 'Matematika', question: 'Koľko gramov má 6 kilogramy?', answer: '6000' },
  { category: 'Matematika', question: 'Koľko gramov má 7 kilogramy?', answer: '7000' },
  { category: 'Matematika', question: 'Koľko gramov má 8 kilogramy?', answer: '8000' },
  { category: 'Matematika', question: 'Koľko gramov má 9 kilogramy?', answer: '9000' },
  { category: 'Matematika', question: 'Koľko gramov má 10 kilogramy?', answer: '10000' },
  { category: 'Matematika', question: 'Koľko gramov má 11 kilogramy?', answer: '11000' },
  { category: 'Matematika', question: 'Koľko gramov má 12 kilogramy?', answer: '12000' },
  { category: 'Matematika', question: 'Koľko gramov má 13 kilogramy?', answer: '13000' },
  { category: 'Matematika', question: 'Koľko gramov má 14 kilogramy?', answer: '14000' },
  { category: 'Matematika', question: 'Koľko gramov má 15 kilogramy?', answer: '15000' },
  { category: 'Matematika', question: 'Koľko gramov má 16 kilogramy?', answer: '16000' },
  { category: 'Matematika', question: 'Koľko gramov má 17 kilogramy?', answer: '17000' },
  { category: 'Matematika', question: 'Koľko gramov má 18 kilogramy?', answer: '18000' },
  { category: 'Matematika', question: 'Koľko gramov má 19 kilogramy?', answer: '19000' },
  { category: 'Matematika', question: 'Koľko gramov má 20 kilogramy?', answer: '20000' },
  { category: 'Matematika', question: 'Koľko gramov má 21 kilogramy?', answer: '21000' },
  { category: 'Matematika', question: 'Koľko gramov má 22 kilogramy?', answer: '22000' },
  { category: 'Matematika', question: 'Koľko gramov má 23 kilogramy?', answer: '23000' },
  { category: 'Matematika', question: 'Koľko gramov má 24 kilogramy?', answer: '24000' },
  { category: 'Matematika', question: 'Koľko gramov má 25 kilogramy?', answer: '25000' },
  { category: 'Matematika', question: 'Koľko gramov má 26 kilogramy?', answer: '26000' },
  { category: 'Matematika', question: 'Koľko gramov má 27 kilogramy?', answer: '27000' },
  { category: 'Matematika', question: 'Koľko gramov má 28 kilogramy?', answer: '28000' },
  { category: 'Matematika', question: 'Koľko gramov má 29 kilogramy?', answer: '29000' },
  { category: 'Matematika', question: 'Koľko gramov má 30 kilogramy?', answer: '30000' },
  { category: 'Matematika', question: 'Koľko sekúnd má 1 minúta?', answer: '60' },
  { category: 'Matematika', question: 'Koľko sekúnd má 2 minúty?', answer: '120' },
  { category: 'Matematika', question: 'Koľko sekúnd má 3 minúty?', answer: '180' },
  { category: 'Matematika', question: 'Koľko sekúnd má 4 minúty?', answer: '240' },
  { category: 'Matematika', question: 'Koľko sekúnd má 5 minúty?', answer: '300' },
  { category: 'Matematika', question: 'Koľko sekúnd má 6 minúty?', answer: '360' },
  { category: 'Matematika', question: 'Koľko sekúnd má 7 minúty?', answer: '420' },
  { category: 'Matematika', question: 'Koľko sekúnd má 8 minúty?', answer: '480' },
  { category: 'Matematika', question: 'Koľko sekúnd má 9 minúty?', answer: '540' },
  { category: 'Matematika', question: 'Koľko sekúnd má 10 minúty?', answer: '600' },
  { category: 'Matematika', question: 'Koľko sekúnd má 11 minúty?', answer: '660' },
  { category: 'Matematika', question: 'Koľko sekúnd má 12 minúty?', answer: '720' },
  { category: 'Matematika', question: 'Koľko sekúnd má 13 minúty?', answer: '780' },
  { category: 'Matematika', question: 'Koľko sekúnd má 14 minúty?', answer: '840' },
  { category: 'Matematika', question: 'Koľko sekúnd má 15 minúty?', answer: '900' },
  { category: 'Matematika', question: 'Koľko sekúnd má 16 minúty?', answer: '960' },
  { category: 'Matematika', question: 'Koľko sekúnd má 17 minúty?', answer: '1020' },
  { category: 'Matematika', question: 'Koľko sekúnd má 18 minúty?', answer: '1080' },
  { category: 'Matematika', question: 'Koľko sekúnd má 19 minúty?', answer: '1140' },
  { category: 'Matematika', question: 'Koľko sekúnd má 20 minúty?', answer: '1200' },
  { category: 'Matematika', question: 'Koľko sekúnd má 21 minúty?', answer: '1260' },
  { category: 'Matematika', question: 'Koľko sekúnd má 22 minúty?', answer: '1320' },
  { category: 'Matematika', question: 'Koľko sekúnd má 23 minúty?', answer: '1380' },
  { category: 'Matematika', question: 'Koľko sekúnd má 24 minúty?', answer: '1440' },
  { category: 'Matematika', question: 'Koľko sekúnd má 25 minúty?', answer: '1500' },
  { category: 'Matematika', question: 'Koľko sekúnd má 26 minúty?', answer: '1560' },
  { category: 'Matematika', question: 'Koľko sekúnd má 27 minúty?', answer: '1620' },
  { category: 'Matematika', question: 'Koľko sekúnd má 28 minúty?', answer: '1680' },
  { category: 'Matematika', question: 'Koľko sekúnd má 29 minúty?', answer: '1740' },
  { category: 'Matematika', question: 'Koľko sekúnd má 30 minúty?', answer: '1800' },
  { category: 'Matematika', question: 'Koľko minút má 1 hodina?', answer: '60' },
  { category: 'Matematika', question: 'Koľko minút má 2 hodiny?', answer: '120' },
  { category: 'Matematika', question: 'Koľko minút má 3 hodiny?', answer: '180' },
  { category: 'Matematika', question: 'Koľko minút má 4 hodiny?', answer: '240' },
  { category: 'Matematika', question: 'Koľko minút má 5 hodiny?', answer: '300' },
  { category: 'Matematika', question: 'Koľko minút má 6 hodiny?', answer: '360' },
  { category: 'Matematika', question: 'Koľko minút má 7 hodiny?', answer: '420' },
  { category: 'Matematika', question: 'Koľko minút má 8 hodiny?', answer: '480' },
  { category: 'Matematika', question: 'Koľko minút má 9 hodiny?', answer: '540' },
  { category: 'Matematika', question: 'Koľko minút má 10 hodiny?', answer: '600' },
  { category: 'Matematika', question: 'Koľko minút má 11 hodiny?', answer: '660' },
  { category: 'Matematika', question: 'Koľko minút má 12 hodiny?', answer: '720' },
  { category: 'Matematika', question: 'Koľko minút má 13 hodiny?', answer: '780' },
  { category: 'Matematika', question: 'Koľko minút má 14 hodiny?', answer: '840' },
  { category: 'Matematika', question: 'Koľko minút má 15 hodiny?', answer: '900' },
  { category: 'Matematika', question: 'Koľko minút má 16 hodiny?', answer: '960' },
  { category: 'Matematika', question: 'Koľko minút má 17 hodiny?', answer: '1020' },
  { category: 'Matematika', question: 'Koľko minút má 18 hodiny?', answer: '1080' },
  { category: 'Matematika', question: 'Koľko minút má 19 hodiny?', answer: '1140' },
  { category: 'Matematika', question: 'Koľko minút má 20 hodiny?', answer: '1200' },
  { category: 'Matematika', question: 'Koľko minút má 21 hodiny?', answer: '1260' },
  { category: 'Matematika', question: 'Koľko minút má 22 hodiny?', answer: '1320' },
  { category: 'Matematika', question: 'Koľko minút má 23 hodiny?', answer: '1380' },
  { category: 'Matematika', question: 'Koľko minút má 24 hodiny?', answer: '1440' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku H?', answer: 'Vodík' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku He?', answer: 'Hélium' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku Li?', answer: 'Lítium' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku Be?', answer: 'Berýlium' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku B?', answer: 'Bór' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku C?', answer: 'Uhlík' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku N?', answer: 'Dusík' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku O?', answer: 'Kyslík' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku F?', answer: 'Fluór' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku Ne?', answer: 'Neón' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku Na?', answer: 'Sodík' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku Mg?', answer: 'Horčík' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku Al?', answer: 'Hliník' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku Si?', answer: 'Kremík' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku P?', answer: 'Fosfor' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku S?', answer: 'Síra' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku Cl?', answer: 'Chlór' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku Ar?', answer: 'Argón' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku K?', answer: 'Draslík' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku Ca?', answer: 'Vápnik' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku Sc?', answer: 'Skandium' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku Ti?', answer: 'Titán' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku V?', answer: 'Vanád' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku Cr?', answer: 'Chróm' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku Mn?', answer: 'Mangán' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku Fe?', answer: 'Železo' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku Co?', answer: 'Kobalt' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku Ni?', answer: 'Nikel' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku Cu?', answer: 'Meď' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku Zn?', answer: 'Zinok' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku Ga?', answer: 'Gálium' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku Ge?', answer: 'Germánium' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku As?', answer: 'Arzén' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku Se?', answer: 'Selén' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku Br?', answer: 'Bróm' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku Kr?', answer: 'Kryptón' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku Rb?', answer: 'Rubídium' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku Sr?', answer: 'Stroncium' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku Y?', answer: 'Ytrium' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku Zr?', answer: 'Zirkónium' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku Nb?', answer: 'Niób' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku Mo?', answer: 'Molybdén' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku Tc?', answer: 'Technécium' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku Ru?', answer: 'Ruténium' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku Rh?', answer: 'Ródium' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku Pd?', answer: 'Paládium' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku Ag?', answer: 'Striebro' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku Cd?', answer: 'Kadmium' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku In?', answer: 'Índium' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku Sn?', answer: 'Cín' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku Sb?', answer: 'Antimón' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku Te?', answer: 'Telúr' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku I?', answer: 'Jód' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku Xe?', answer: 'Xenón' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku Cs?', answer: 'Cézium' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku Ba?', answer: 'Bárium' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku La?', answer: 'Lantán' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku Ce?', answer: 'Cér' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku Pr?', answer: 'Praseodým' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku Nd?', answer: 'Neodým' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku Pm?', answer: 'Prometium' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku Sm?', answer: 'Samárium' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku Eu?', answer: 'Európium' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku Gd?', answer: 'Gadolínium' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku Tb?', answer: 'Terbium' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku Dy?', answer: 'Dysprózium' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku Ho?', answer: 'Holmium' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku Er?', answer: 'Erbium' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku Tm?', answer: 'Túlium' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku Yb?', answer: 'Yterbium' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku Lu?', answer: 'Lutécium' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku Hf?', answer: 'Hafnium' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku Ta?', answer: 'Tantal' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku W?', answer: 'Volfrám' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku Re?', answer: 'Rénium' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku Os?', answer: 'Osmium' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku Ir?', answer: 'Irídium' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku Pt?', answer: 'Platina' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku Au?', answer: 'Zlato' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku Hg?', answer: 'Ortuť' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku Tl?', answer: 'Tálium' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku Pb?', answer: 'Olovo' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku Bi?', answer: 'Bizmut' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku Po?', answer: 'Polónium' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku At?', answer: 'Astát' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku Rn?', answer: 'Radón' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku Fr?', answer: 'Francium' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku Ra?', answer: 'Rádium' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku Ac?', answer: 'Aktínium' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku Th?', answer: 'Tórium' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku Pa?', answer: 'Protaktínium' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku U?', answer: 'Urán' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku Np?', answer: 'Neptúnium' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku Pu?', answer: 'Plutónium' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku Am?', answer: 'Amerícium' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku Cm?', answer: 'Kurium' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku Bk?', answer: 'Berkélium' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku Cf?', answer: 'Kalifornium' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku Es?', answer: 'Einsteinium' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku Fm?', answer: 'Fermium' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku Md?', answer: 'Mendelevium' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku No?', answer: 'Nobelium' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku Lr?', answer: 'Lawrencium' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku Rf?', answer: 'Rutherfordium' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku Db?', answer: 'Dubnium' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku Sg?', answer: 'Seaborgium' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku Bh?', answer: 'Bohrium' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku Hs?', answer: 'Hassium' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku Mt?', answer: 'Meitnerium' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku Ds?', answer: 'Darmstadtium' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku Rg?', answer: 'Roentgénium' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku Cn?', answer: 'Kopernícium' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku Nh?', answer: 'Nihónium' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku Fl?', answer: 'Flerovium' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku Mc?', answer: 'Moskovium' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku Lv?', answer: 'Livermórium' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku Ts?', answer: 'Tenesín' },
  { category: 'Veda', question: 'Ktorý chemický prvok má značku Og?', answer: 'Oganesson' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Afganistan?', answer: 'Kábul' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Albánsko?', answer: 'Tirana' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Alžírsko?', answer: 'Alžír' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Andorra?', answer: 'Andorra la Vella' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Angola?', answer: 'Luanda' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Argentína?', answer: 'Buenos Aires' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Arménsko?', answer: 'Jerevan' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Azerbajdžan?', answer: 'Baku' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Bahamy?', answer: 'Nassau' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Bahrajn?', answer: 'Manáma' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Bangladéš?', answer: 'Dháka' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Belgicko?', answer: 'Brusel' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Belize?', answer: 'Belmopan' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Benin?', answer: 'Porto-Novo' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Bielorusko?', answer: 'Minsk' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Bolívia?', answer: 'Sucre', altAnswers: ['La Paz'] },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Bosna a Hercegovina?', answer: 'Sarajevo' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Botswana?', answer: 'Gaborone' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Brazília?', answer: 'Brasília' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Brunej?', answer: 'Bandar Seri Begawan' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Bulharsko?', answer: 'Sofia' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Burkina Faso?', answer: 'Ouagadougou' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Čad?', answer: 'N\'Djamena' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Čierna Hora?', answer: 'Podgorica' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Čína?', answer: 'Peking' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Dánsko?', answer: 'Kodaň' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Dominikánska republika?', answer: 'Santo Domingo' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Egypt?', answer: 'Káhira' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Ekvádor?', answer: 'Quito' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Eritrea?', answer: 'Asmara' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Estónsko?', answer: 'Tallinn' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Etiópia?', answer: 'Addis Abeba' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Fidži?', answer: 'Suva' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Filipíny?', answer: 'Manila' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Fínsko?', answer: 'Helsinki' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Gabon?', answer: 'Libreville' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Gambia?', answer: 'Banjul' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Ghana?', answer: 'Akkra' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Grécko?', answer: 'Atény' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Gruzínsko?', answer: 'Tbilisi' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Guatemala?', answer: 'Ciudad de Guatemala' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Guyana?', answer: 'Georgetown' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Haiti?', answer: 'Port-au-Prince' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Holandsko?', answer: 'Amsterdam' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Honduras?', answer: 'Tegucigalpa' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Chorvátsko?', answer: 'Záhreb' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu India?', answer: 'Naí Dillí' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Indonézia?', answer: 'Jakarta' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Irak?', answer: 'Bagdad' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Irán?', answer: 'Teherán' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Írsko?', answer: 'Dublin' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Island?', answer: 'Reykjavík' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Izrael?', answer: 'Jeruzalem' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Jamajka?', answer: 'Kingston' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Jemen?', answer: 'Saná' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Jordánsko?', answer: 'Ammán' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Južná Afrika?', answer: 'Pretória', altAnswers: ['Kapské Mesto', 'Bloemfontein'] },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Južná Kórea?', answer: 'Soul' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Južný Sudán?', answer: 'Juba' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Kambodža?', answer: 'Phnom Pénh' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Kamerun?', answer: 'Yaoundé' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Kanada?', answer: 'Ottawa' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Katar?', answer: 'Dauha' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Kazachstan?', answer: 'Astana' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Keňa?', answer: 'Nairobi' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Kolumbia?', answer: 'Bogotá' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Kongo?', answer: 'Brazzaville' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Konžská demokratická republika?', answer: 'Kinshasa' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Kostarika?', answer: 'San José' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Kuba?', answer: 'Havana' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Kuvajt?', answer: 'Kuvajt' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Kypor?', answer: 'Nikózia' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Kirgizsko?', answer: 'Biškek' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Laos?', answer: 'Vientiane' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Lesotho?', answer: 'Maseru' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Libanon?', answer: 'Bejrút' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Libéria?', answer: 'Monrovia' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Líbya?', answer: 'Tripolis' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Litva?', answer: 'Vilnius' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Lotyšsko?', answer: 'Riga' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Luxembursko?', answer: 'Luxemburg' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Madagaskar?', answer: 'Antananarivo' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Maďarsko?', answer: 'Budapešť' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Malajzia?', answer: 'Kuala Lumpur' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Malawi?', answer: 'Lilongwe' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Maldivy?', answer: 'Malé' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Mali?', answer: 'Bamako' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Malta?', answer: 'Valletta' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Maroko?', answer: 'Rabat' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Mauritánia?', answer: 'Nouakchott' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Mauricius?', answer: 'Port Louis' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Mexiko?', answer: 'Mexico City' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Moldavsko?', answer: 'Kišiňov' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Monako?', answer: 'Monako' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Mongolsko?', answer: 'Ulanbátar' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Mozambik?', answer: 'Maputo' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Mjanmarsko?', answer: 'Naypyidaw' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Namíbia?', answer: 'Windhoek' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Nemecko?', answer: 'Berlín' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Nepál?', answer: 'Káthmandu' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Nikaragua?', answer: 'Managua' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Niger?', answer: 'Niamey' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Nigéria?', answer: 'Abuja' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Nórsko?', answer: 'Oslo' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Nový Zéland?', answer: 'Wellington' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Omán?', answer: 'Maskat' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Pakistan?', answer: 'Islamabad' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Panama?', answer: 'Panama City' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Papua-Nová Guinea?', answer: 'Port Moresby' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Paraguaj?', answer: 'Asunción' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Peru?', answer: 'Lima' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Poľsko?', answer: 'Varšava' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Portugalsko?', answer: 'Lisabon' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Rakúsko?', answer: 'Viedeň' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Rovníková Guinea?', answer: 'Malabo' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Rumunsko?', answer: 'Bukurešť' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Rusko?', answer: 'Moskva' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Rwanda?', answer: 'Kigali' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Salvádor?', answer: 'San Salvador' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Samoa?', answer: 'Apia' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu San Maríno?', answer: 'San Maríno' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Saudská Arábia?', answer: 'Rijád' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Senegal?', answer: 'Dakar' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Severná Kórea?', answer: 'Pchjongjang' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Severné Macedónsko?', answer: 'Skopje' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Seychely?', answer: 'Victoria' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Sierra Leone?', answer: 'Freetown' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Singapur?', answer: 'Singapur' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Sýria?', answer: 'Damask' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Slovinsko?', answer: 'Ľubľana' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Somálsko?', answer: 'Mogadišo' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Srbsko?', answer: 'Belehrad' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Srí Lanka?', answer: 'Kolombo', altAnswers: ['Šrí Džajavardanapura Kote'] },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Sudán?', answer: 'Chartúm' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Surinam?', answer: 'Paramaribo' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Švajčiarsko?', answer: 'Bern' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Švédsko?', answer: 'Štokholm' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Tadžikistan?', answer: 'Dušanbe' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Tanzánia?', answer: 'Dodoma', altAnswers: ['Dar es Salaam'] },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Thajsko?', answer: 'Bangkok' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Togo?', answer: 'Lomé' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Trinidad a Tobago?', answer: 'Port of Spain' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Tunisko?', answer: 'Tunis' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Turkménsko?', answer: 'Ašchabad' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Uganda?', answer: 'Kampala' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Ukrajina?', answer: 'Kyjev' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Uruguaj?', answer: 'Montevideo' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Uzbekistan?', answer: 'Taškent' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Vatikán?', answer: 'Vatikán' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Veľká Británia?', answer: 'Londýn' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Venezuela?', answer: 'Caracas' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Vietnam?', answer: 'Hanoj' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Spojené štáty americké?', answer: 'Washington' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Spojené arabské emiráty?', answer: 'Abú Zabí' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Taliansko?', answer: 'Rím' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Španielsko?', answer: 'Madrid' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Zambia?', answer: 'Lusaka' },
  { category: 'Geografia', question: 'Aké je hlavné mesto štátu Zimbabwe?', answer: 'Harare' },
  { category: 'Ekonómia', question: 'Akou menou sa platí v štáte Japonsko?', answer: 'Jen' },
  { category: 'Ekonómia', question: 'Akou menou sa platí v štáte Veľká Británia?', answer: 'Libra šterlingov' },
  { category: 'Ekonómia', question: 'Akou menou sa platí v štáte Švajčiarsko?', answer: 'Švajčiarsky frank' },
  { category: 'Ekonómia', question: 'Akou menou sa platí v štáte Čína?', answer: 'Jüan' },
  { category: 'Ekonómia', question: 'Akou menou sa platí v štáte India?', answer: 'Indická rupia' },
  { category: 'Ekonómia', question: 'Akou menou sa platí v štáte Rusko?', answer: 'Rubeľ' },
  { category: 'Ekonómia', question: 'Akou menou sa platí v štáte Brazília?', answer: 'Real' },
  { category: 'Ekonómia', question: 'Akou menou sa platí v štáte Mexiko?', answer: 'Mexické peso' },
  { category: 'Ekonómia', question: 'Akou menou sa platí v štáte Kanada?', answer: 'Kanadský dolár' },
  { category: 'Ekonómia', question: 'Akou menou sa platí v štáte Austrália?', answer: 'Austrálsky dolár' },
  { category: 'Ekonómia', question: 'Akou menou sa platí v štáte Juhoafrická republika?', answer: 'Rand' },
  { category: 'Ekonómia', question: 'Akou menou sa platí v štáte Južná Kórea?', answer: 'Won' },
  { category: 'Ekonómia', question: 'Akou menou sa platí v štáte Turecko?', answer: 'Turecká líra' },
  { category: 'Ekonómia', question: 'Akou menou sa platí v štáte Poľsko?', answer: 'Zlotý' },
  { category: 'Ekonómia', question: 'Akou menou sa platí v štáte Česko?', answer: 'Česká koruna' },
  { category: 'Ekonómia', question: 'Akou menou sa platí v štáte Maďarsko?', answer: 'Forint' },
  { category: 'Ekonómia', question: 'Akou menou sa platí v štáte Švédsko?', answer: 'Švédska koruna' },
  { category: 'Ekonómia', question: 'Akou menou sa platí v štáte Nórsko?', answer: 'Nórska koruna' },
  { category: 'Ekonómia', question: 'Akou menou sa platí v štáte Dánsko?', answer: 'Dánska koruna' },
  { category: 'Ekonómia', question: 'Akou menou sa platí v štáte Egypt?', answer: 'Egyptská libra' },
  { category: 'Ekonómia', question: 'Akou menou sa platí v štáte Izrael?', answer: 'Šekel' },
  { category: 'Ekonómia', question: 'Akou menou sa platí v štáte Saudská Arábia?', answer: 'Rijál' },
  { category: 'Ekonómia', question: 'Akou menou sa platí v štáte Spojené arabské emiráty?', answer: 'Dirham' },
  { category: 'Ekonómia', question: 'Akou menou sa platí v štáte Thajsko?', answer: 'Baht' },
  { category: 'Ekonómia', question: 'Akou menou sa platí v štáte Vietnam?', answer: 'Dong' },
  { category: 'Ekonómia', question: 'Akou menou sa platí v štáte Indonézia?', answer: 'Rupia' },
  { category: 'Ekonómia', question: 'Akou menou sa platí v štáte Malajzia?', answer: 'Ringgit' },
  { category: 'Ekonómia', question: 'Akou menou sa platí v štáte Filipíny?', answer: 'Peso' },
  { category: 'Ekonómia', question: 'Akou menou sa platí v štáte Ukrajina?', answer: 'Hrivna' },
  { category: 'Ekonómia', question: 'Akou menou sa platí v štáte Rumunsko?', answer: 'Lei' },
  { category: 'Ekonómia', question: 'Akou menou sa platí v štáte Bulharsko?', answer: 'Lev' },
  { category: 'Ekonómia', question: 'Akou menou sa platí v štáte Chorvátsko?', answer: 'Euro' },
  { category: 'Ekonómia', question: 'Akou menou sa platí v štáte Island?', answer: 'Islandská koruna' },
  { category: 'Ekonómia', question: 'Akou menou sa platí v štáte Argentína?', answer: 'Argentínske peso' },
  { category: 'Ekonómia', question: 'Akou menou sa platí v štáte Čile?', answer: 'Čilské peso' },
  { category: 'Ekonómia', question: 'Akou menou sa platí v štáte Kolumbia?', answer: 'Kolumbijské peso' },
  { category: 'Ekonómia', question: 'Akou menou sa platí v štáte Peru?', answer: 'Sol' },
  { category: 'Ekonómia', question: 'Akou menou sa platí v štáte Nový Zéland?', answer: 'Novozélandský dolár' },
  { category: 'Matematika', question: 'Koľko je 5 % z čísla 20?', answer: '1' },
  { category: 'Matematika', question: 'Koľko je 10 % z čísla 20?', answer: '2' },
  { category: 'Matematika', question: 'Koľko je 15 % z čísla 20?', answer: '3' },
  { category: 'Matematika', question: 'Koľko je 20 % z čísla 20?', answer: '4' },
  { category: 'Matematika', question: 'Koľko je 25 % z čísla 20?', answer: '5' },
  { category: 'Matematika', question: 'Koľko je 50 % z čísla 20?', answer: '10' },
  { category: 'Matematika', question: 'Koľko je 75 % z čísla 20?', answer: '15' },
  { category: 'Matematika', question: 'Koľko je 5 % z čísla 40?', answer: '2' },
  { category: 'Matematika', question: 'Koľko je 10 % z čísla 40?', answer: '4' },
  { category: 'Matematika', question: 'Koľko je 15 % z čísla 40?', answer: '6' },
  { category: 'Matematika', question: 'Koľko je 20 % z čísla 40?', answer: '8' },
  { category: 'Matematika', question: 'Koľko je 25 % z čísla 40?', answer: '10' },
  { category: 'Matematika', question: 'Koľko je 50 % z čísla 40?', answer: '20' },
  { category: 'Matematika', question: 'Koľko je 75 % z čísla 40?', answer: '30' },
  { category: 'Matematika', question: 'Koľko je 5 % z čísla 60?', answer: '3' },
  { category: 'Matematika', question: 'Koľko je 10 % z čísla 60?', answer: '6' },
  { category: 'Matematika', question: 'Koľko je 15 % z čísla 60?', answer: '9' },
  { category: 'Matematika', question: 'Koľko je 20 % z čísla 60?', answer: '12' },
  { category: 'Matematika', question: 'Koľko je 25 % z čísla 60?', answer: '15' },
  { category: 'Matematika', question: 'Koľko je 50 % z čísla 60?', answer: '30' },
  { category: 'Matematika', question: 'Koľko je 75 % z čísla 60?', answer: '45' },
  { category: 'Matematika', question: 'Koľko je 5 % z čísla 80?', answer: '4' },
  { category: 'Matematika', question: 'Koľko je 10 % z čísla 80?', answer: '8' },
  { category: 'Matematika', question: 'Koľko je 15 % z čísla 80?', answer: '12' },
  { category: 'Matematika', question: 'Koľko je 20 % z čísla 80?', answer: '16' },
  { category: 'Matematika', question: 'Koľko je 25 % z čísla 80?', answer: '20' },
  { category: 'Matematika', question: 'Koľko je 50 % z čísla 80?', answer: '40' },
  { category: 'Matematika', question: 'Koľko je 75 % z čísla 80?', answer: '60' },
  { category: 'Matematika', question: 'Koľko je 5 % z čísla 100?', answer: '5' },
  { category: 'Matematika', question: 'Koľko je 10 % z čísla 100?', answer: '10' },
  { category: 'Matematika', question: 'Koľko je 15 % z čísla 100?', answer: '15' },
  { category: 'Matematika', question: 'Koľko je 20 % z čísla 100?', answer: '20' },
  { category: 'Matematika', question: 'Koľko je 25 % z čísla 100?', answer: '25' },
  { category: 'Matematika', question: 'Koľko je 50 % z čísla 100?', answer: '50' },
  { category: 'Matematika', question: 'Koľko je 75 % z čísla 100?', answer: '75' },
  { category: 'Matematika', question: 'Koľko je 5 % z čísla 120?', answer: '6' },
  { category: 'Matematika', question: 'Koľko je 10 % z čísla 120?', answer: '12' },
  { category: 'Matematika', question: 'Koľko je 15 % z čísla 120?', answer: '18' },
  { category: 'Matematika', question: 'Koľko je 20 % z čísla 120?', answer: '24' },
  { category: 'Matematika', question: 'Koľko je 25 % z čísla 120?', answer: '30' },
  { category: 'Matematika', question: 'Koľko je 50 % z čísla 120?', answer: '60' },
  { category: 'Matematika', question: 'Koľko je 75 % z čísla 120?', answer: '90' },
  { category: 'Matematika', question: 'Koľko je 5 % z čísla 140?', answer: '7' },
  { category: 'Matematika', question: 'Koľko je 10 % z čísla 140?', answer: '14' },
  { category: 'Matematika', question: 'Koľko je 15 % z čísla 140?', answer: '21' },
  { category: 'Matematika', question: 'Koľko je 20 % z čísla 140?', answer: '28' },
  { category: 'Matematika', question: 'Koľko je 25 % z čísla 140?', answer: '35' },
  { category: 'Matematika', question: 'Koľko je 50 % z čísla 140?', answer: '70' },
  { category: 'Matematika', question: 'Koľko je 75 % z čísla 140?', answer: '105' },
  { category: 'Matematika', question: 'Koľko je 5 % z čísla 160?', answer: '8' },
  { category: 'Matematika', question: 'Koľko je 10 % z čísla 160?', answer: '16' },
  { category: 'Matematika', question: 'Koľko je 15 % z čísla 160?', answer: '24' },
  { category: 'Matematika', question: 'Koľko je 20 % z čísla 160?', answer: '32' },
  { category: 'Matematika', question: 'Koľko je 25 % z čísla 160?', answer: '40' },
  { category: 'Matematika', question: 'Koľko je 50 % z čísla 160?', answer: '80' },
  { category: 'Matematika', question: 'Koľko je 75 % z čísla 160?', answer: '120' },
  { category: 'Matematika', question: 'Koľko je 5 % z čísla 180?', answer: '9' },
  { category: 'Matematika', question: 'Koľko je 10 % z čísla 180?', answer: '18' },
  { category: 'Matematika', question: 'Koľko je 15 % z čísla 180?', answer: '27' },
  { category: 'Matematika', question: 'Koľko je 20 % z čísla 180?', answer: '36' },
  { category: 'Matematika', question: 'Koľko je 25 % z čísla 180?', answer: '45' },
  { category: 'Matematika', question: 'Koľko je 50 % z čísla 180?', answer: '90' },
  { category: 'Matematika', question: 'Koľko je 75 % z čísla 180?', answer: '135' },
  { category: 'Matematika', question: 'Koľko je 5 % z čísla 200?', answer: '10' },
  { category: 'Matematika', question: 'Koľko je 10 % z čísla 200?', answer: '20' },
  { category: 'Matematika', question: 'Koľko je 15 % z čísla 200?', answer: '30' },
  { category: 'Matematika', question: 'Koľko je 20 % z čísla 200?', answer: '40' },
  { category: 'Matematika', question: 'Koľko je 25 % z čísla 200?', answer: '50' },
  { category: 'Matematika', question: 'Koľko je 50 % z čísla 200?', answer: '100' },
  { category: 'Matematika', question: 'Koľko je 75 % z čísla 200?', answer: '150' },
  { category: 'Matematika', question: 'Koľko je 5 % z čísla 220?', answer: '11' },
  { category: 'Matematika', question: 'Koľko je 10 % z čísla 220?', answer: '22' },
  { category: 'Matematika', question: 'Koľko je 15 % z čísla 220?', answer: '33' },
  { category: 'Matematika', question: 'Koľko je 20 % z čísla 220?', answer: '44' },
  { category: 'Matematika', question: 'Koľko je 25 % z čísla 220?', answer: '55' },
  { category: 'Matematika', question: 'Koľko je 50 % z čísla 220?', answer: '110' },
  { category: 'Matematika', question: 'Koľko je 75 % z čísla 220?', answer: '165' },
  { category: 'Matematika', question: 'Koľko je 5 % z čísla 240?', answer: '12' },
  { category: 'Matematika', question: 'Koľko je 10 % z čísla 240?', answer: '24' },
  { category: 'Matematika', question: 'Koľko je 15 % z čísla 240?', answer: '36' },
  { category: 'Matematika', question: 'Koľko je 20 % z čísla 240?', answer: '48' },
  { category: 'Matematika', question: 'Koľko je 25 % z čísla 240?', answer: '60' },
  { category: 'Matematika', question: 'Koľko je 50 % z čísla 240?', answer: '120' },
  { category: 'Matematika', question: 'Koľko je 75 % z čísla 240?', answer: '180' },
  { category: 'Matematika', question: 'Koľko je 5 % z čísla 260?', answer: '13' },
  { category: 'Matematika', question: 'Koľko je 10 % z čísla 260?', answer: '26' },
  { category: 'Matematika', question: 'Koľko je 15 % z čísla 260?', answer: '39' },
  { category: 'Matematika', question: 'Koľko je 20 % z čísla 260?', answer: '52' },
  { category: 'Matematika', question: 'Koľko je 25 % z čísla 260?', answer: '65' },
  { category: 'Matematika', question: 'Koľko je 50 % z čísla 260?', answer: '130' },
  { category: 'Matematika', question: 'Koľko je 75 % z čísla 260?', answer: '195' },
  { category: 'Matematika', question: 'Koľko je 5 % z čísla 280?', answer: '14' },
  { category: 'Matematika', question: 'Koľko je 10 % z čísla 280?', answer: '28' },
  { category: 'Matematika', question: 'Koľko je 15 % z čísla 280?', answer: '42' },
  { category: 'Matematika', question: 'Koľko je 20 % z čísla 280?', answer: '56' },
  { category: 'Matematika', question: 'Koľko je 25 % z čísla 280?', answer: '70' },
  { category: 'Matematika', question: 'Koľko je 50 % z čísla 280?', answer: '140' },
  { category: 'Matematika', question: 'Koľko je 75 % z čísla 280?', answer: '210' },
  { category: 'Matematika', question: 'Koľko je 5 % z čísla 300?', answer: '15' },
  { category: 'Matematika', question: 'Koľko je 10 % z čísla 300?', answer: '30' },
  { category: 'Matematika', question: 'Koľko je 15 % z čísla 300?', answer: '45' },
  { category: 'Matematika', question: 'Koľko je 20 % z čísla 300?', answer: '60' },
  { category: 'Matematika', question: 'Koľko je 25 % z čísla 300?', answer: '75' },
  { category: 'Matematika', question: 'Koľko je 50 % z čísla 300?', answer: '150' },
  { category: 'Matematika', question: 'Koľko je 75 % z čísla 300?', answer: '225' },
  { category: 'Matematika', question: 'Koľko je 5 % z čísla 320?', answer: '16' },
  { category: 'Matematika', question: 'Koľko je 10 % z čísla 320?', answer: '32' },
  { category: 'Matematika', question: 'Koľko je 15 % z čísla 320?', answer: '48' },
  { category: 'Matematika', question: 'Koľko je 20 % z čísla 320?', answer: '64' },
  { category: 'Matematika', question: 'Koľko je 25 % z čísla 320?', answer: '80' },
  { category: 'Matematika', question: 'Koľko je 50 % z čísla 320?', answer: '160' },
  { category: 'Matematika', question: 'Koľko je 75 % z čísla 320?', answer: '240' },
  { category: 'Matematika', question: 'Koľko je 5 % z čísla 340?', answer: '17' },
  { category: 'Matematika', question: 'Koľko je 10 % z čísla 340?', answer: '34' },
  { category: 'Matematika', question: 'Koľko je 15 % z čísla 340?', answer: '51' },
  { category: 'Matematika', question: 'Koľko je 20 % z čísla 340?', answer: '68' },
  { category: 'Matematika', question: 'Koľko je 25 % z čísla 340?', answer: '85' },
  { category: 'Matematika', question: 'Koľko je 50 % z čísla 340?', answer: '170' },
  { category: 'Matematika', question: 'Koľko je 75 % z čísla 340?', answer: '255' },
  { category: 'Matematika', question: 'Koľko je 5 % z čísla 360?', answer: '18' },
  { category: 'Matematika', question: 'Koľko je 10 % z čísla 360?', answer: '36' },
  { category: 'Matematika', question: 'Koľko je 15 % z čísla 360?', answer: '54' },
  { category: 'Matematika', question: 'Koľko je 20 % z čísla 360?', answer: '72' },
  { category: 'Matematika', question: 'Koľko je 25 % z čísla 360?', answer: '90' },
  { category: 'Matematika', question: 'Koľko je 50 % z čísla 360?', answer: '180' },
  { category: 'Matematika', question: 'Koľko je 75 % z čísla 360?', answer: '270' },
  { category: 'Matematika', question: 'Koľko je 5 % z čísla 380?', answer: '19' },
  { category: 'Matematika', question: 'Koľko je 10 % z čísla 380?', answer: '38' },
  { category: 'Matematika', question: 'Koľko je 15 % z čísla 380?', answer: '57' },
  { category: 'Matematika', question: 'Koľko je 20 % z čísla 380?', answer: '76' },
  { category: 'Matematika', question: 'Koľko je 25 % z čísla 380?', answer: '95' },
  { category: 'Matematika', question: 'Koľko je 50 % z čísla 380?', answer: '190' },
  { category: 'Matematika', question: 'Koľko je 75 % z čísla 380?', answer: '285' },
  { category: 'Matematika', question: 'Koľko je 5 % z čísla 400?', answer: '20' },
  { category: 'Matematika', question: 'Koľko je 10 % z čísla 400?', answer: '40' },
  { category: 'Matematika', question: 'Koľko je 15 % z čísla 400?', answer: '60' },
  { category: 'Matematika', question: 'Koľko je 20 % z čísla 400?', answer: '80' },
  { category: 'Matematika', question: 'Koľko je 25 % z čísla 400?', answer: '100' },
  { category: 'Matematika', question: 'Koľko je 50 % z čísla 400?', answer: '200' },
  { category: 'Matematika', question: 'Koľko je 75 % z čísla 400?', answer: '300' },
  { category: 'Matematika', question: 'Koľko je 5 % z čísla 420?', answer: '21' },
  { category: 'Matematika', question: 'Koľko je 10 % z čísla 420?', answer: '42' },
  { category: 'Matematika', question: 'Koľko je 15 % z čísla 420?', answer: '63' },
  { category: 'Matematika', question: 'Koľko je 20 % z čísla 420?', answer: '84' },
  { category: 'Matematika', question: 'Koľko je 25 % z čísla 420?', answer: '105' },
  { category: 'Matematika', question: 'Koľko je 50 % z čísla 420?', answer: '210' },
  { category: 'Matematika', question: 'Koľko je 75 % z čísla 420?', answer: '315' },
  { category: 'Matematika', question: 'Koľko je 5 % z čísla 440?', answer: '22' },
  { category: 'Matematika', question: 'Koľko je 10 % z čísla 440?', answer: '44' },
  { category: 'Matematika', question: 'Koľko je 15 % z čísla 440?', answer: '66' },
  { category: 'Matematika', question: 'Koľko je 20 % z čísla 440?', answer: '88' },
  { category: 'Matematika', question: 'Koľko je 25 % z čísla 440?', answer: '110' },
  { category: 'Matematika', question: 'Koľko je 50 % z čísla 440?', answer: '220' },
  { category: 'Matematika', question: 'Koľko je 75 % z čísla 440?', answer: '330' },
  { category: 'Matematika', question: 'Koľko je 5 % z čísla 460?', answer: '23' },
  { category: 'Matematika', question: 'Koľko je 10 % z čísla 460?', answer: '46' },
  { category: 'Matematika', question: 'Koľko je 15 % z čísla 460?', answer: '69' },
  { category: 'Matematika', question: 'Koľko je 20 % z čísla 460?', answer: '92' },
  { category: 'Matematika', question: 'Koľko je 25 % z čísla 460?', answer: '115' },
  { category: 'Matematika', question: 'Koľko je 50 % z čísla 460?', answer: '230' },
  { category: 'Matematika', question: 'Koľko je 75 % z čísla 460?', answer: '345' },
  { category: 'Matematika', question: 'Koľko je 5 % z čísla 480?', answer: '24' },
  { category: 'Matematika', question: 'Koľko je 10 % z čísla 480?', answer: '48' },
  { category: 'Matematika', question: 'Koľko je 15 % z čísla 480?', answer: '72' },
  { category: 'Matematika', question: 'Koľko je 20 % z čísla 480?', answer: '96' },
  { category: 'Matematika', question: 'Koľko je 25 % z čísla 480?', answer: '120' },
  { category: 'Matematika', question: 'Koľko je 50 % z čísla 480?', answer: '240' },
  { category: 'Matematika', question: 'Koľko je 75 % z čísla 480?', answer: '360' },
  { category: 'Matematika', question: 'Koľko je 5 % z čísla 500?', answer: '25' },
  { category: 'Matematika', question: 'Koľko je 10 % z čísla 500?', answer: '50' },
  { category: 'Matematika', question: 'Koľko je 15 % z čísla 500?', answer: '75' },
  { category: 'Matematika', question: 'Koľko je 20 % z čísla 500?', answer: '100' },
  { category: 'Matematika', question: 'Koľko je 25 % z čísla 500?', answer: '125' },
  { category: 'Matematika', question: 'Koľko je 50 % z čísla 500?', answer: '250' },
  { category: 'Matematika', question: 'Koľko je 75 % z čísla 500?', answer: '375' },
  { category: 'Matematika', question: 'Koľko je 5 % z čísla 520?', answer: '26' },
  { category: 'Matematika', question: 'Koľko je 10 % z čísla 520?', answer: '52' },
  { category: 'Matematika', question: 'Koľko je 15 % z čísla 520?', answer: '78' },
  { category: 'Matematika', question: 'Koľko je 20 % z čísla 520?', answer: '104' },
  { category: 'Matematika', question: 'Koľko je 25 % z čísla 520?', answer: '130' },
  { category: 'Matematika', question: 'Koľko je 50 % z čísla 520?', answer: '260' },
  { category: 'Matematika', question: 'Koľko je 75 % z čísla 520?', answer: '390' },
  { category: 'Matematika', question: 'Koľko je 5 % z čísla 540?', answer: '27' },
  { category: 'Matematika', question: 'Koľko je 10 % z čísla 540?', answer: '54' },
  { category: 'Matematika', question: 'Koľko je 15 % z čísla 540?', answer: '81' },
  { category: 'Matematika', question: 'Koľko je 20 % z čísla 540?', answer: '108' },
  { category: 'Matematika', question: 'Koľko je 25 % z čísla 540?', answer: '135' },
  { category: 'Matematika', question: 'Koľko je 50 % z čísla 540?', answer: '270' },
  { category: 'Matematika', question: 'Koľko je 75 % z čísla 540?', answer: '405' },
  { category: 'Matematika', question: 'Koľko je 5 % z čísla 560?', answer: '28' },
  { category: 'Matematika', question: 'Koľko je 10 % z čísla 560?', answer: '56' },
  { category: 'Matematika', question: 'Koľko je 15 % z čísla 560?', answer: '84' },
  { category: 'Matematika', question: 'Koľko je 20 % z čísla 560?', answer: '112' },
  { category: 'Matematika', question: 'Koľko je 25 % z čísla 560?', answer: '140' },
  { category: 'Matematika', question: 'Koľko je 50 % z čísla 560?', answer: '280' },
  { category: 'Matematika', question: 'Koľko je 75 % z čísla 560?', answer: '420' },
  { category: 'Matematika', question: 'Koľko je 5 % z čísla 580?', answer: '29' },
  { category: 'Matematika', question: 'Koľko je 10 % z čísla 580?', answer: '58' },
  { category: 'Matematika', question: 'Koľko je 15 % z čísla 580?', answer: '87' },
  { category: 'Matematika', question: 'Koľko je 20 % z čísla 580?', answer: '116' },
  { category: 'Matematika', question: 'Koľko je 25 % z čísla 580?', answer: '145' },
  { category: 'Matematika', question: 'Koľko je 50 % z čísla 580?', answer: '290' },
  { category: 'Matematika', question: 'Koľko je 75 % z čísla 580?', answer: '435' },
  { category: 'Matematika', question: 'Koľko je 5 % z čísla 600?', answer: '30' },
  { category: 'Matematika', question: 'Koľko je 10 % z čísla 600?', answer: '60' },
  { category: 'Matematika', question: 'Koľko je 15 % z čísla 600?', answer: '90' },
  { category: 'Matematika', question: 'Koľko je 20 % z čísla 600?', answer: '120' },
  { category: 'Matematika', question: 'Koľko je 25 % z čísla 600?', answer: '150' },
  { category: 'Matematika', question: 'Koľko je 50 % z čísla 600?', answer: '300' },
  { category: 'Matematika', question: 'Koľko je 75 % z čísla 600?', answer: '450' },
  { category: 'Matematika', question: 'Koľko je 5 % z čísla 620?', answer: '31' },
  { category: 'Matematika', question: 'Koľko je 10 % z čísla 620?', answer: '62' },
  { category: 'Matematika', question: 'Koľko je 15 % z čísla 620?', answer: '93' },
  { category: 'Matematika', question: 'Koľko je 20 % z čísla 620?', answer: '124' },
  { category: 'Matematika', question: 'Koľko je 25 % z čísla 620?', answer: '155' },
  { category: 'Matematika', question: 'Koľko je 50 % z čísla 620?', answer: '310' },
  { category: 'Matematika', question: 'Koľko je 75 % z čísla 620?', answer: '465' },
  { category: 'Matematika', question: 'Koľko je 5 % z čísla 640?', answer: '32' },
  { category: 'Matematika', question: 'Koľko je 10 % z čísla 640?', answer: '64' },
  { category: 'Matematika', question: 'Koľko je 15 % z čísla 640?', answer: '96' },
  { category: 'Matematika', question: 'Koľko je 20 % z čísla 640?', answer: '128' },
  { category: 'Matematika', question: 'Koľko je 25 % z čísla 640?', answer: '160' },
  { category: 'Matematika', question: 'Koľko je 50 % z čísla 640?', answer: '320' },
  { category: 'Matematika', question: 'Koľko je 75 % z čísla 640?', answer: '480' },
  { category: 'Matematika', question: 'Koľko je 5 % z čísla 660?', answer: '33' },
  { category: 'Matematika', question: 'Koľko je 10 % z čísla 660?', answer: '66' },
  { category: 'Matematika', question: 'Koľko je 15 % z čísla 660?', answer: '99' },
  { category: 'Matematika', question: 'Koľko je 20 % z čísla 660?', answer: '132' },
  { category: 'Matematika', question: 'Koľko je 25 % z čísla 660?', answer: '165' },
  { category: 'Matematika', question: 'Koľko je 50 % z čísla 660?', answer: '330' },
  { category: 'Matematika', question: 'Koľko je 75 % z čísla 660?', answer: '495' },
  { category: 'Matematika', question: 'Koľko je 5 % z čísla 680?', answer: '34' },
  { category: 'Matematika', question: 'Koľko je 10 % z čísla 680?', answer: '68' },
  { category: 'Matematika', question: 'Koľko je 15 % z čísla 680?', answer: '102' },
  { category: 'Matematika', question: 'Koľko je 20 % z čísla 680?', answer: '136' },
  { category: 'Matematika', question: 'Koľko je 25 % z čísla 680?', answer: '170' },
  { category: 'Matematika', question: 'Koľko je 50 % z čísla 680?', answer: '340' },
  { category: 'Matematika', question: 'Koľko je 75 % z čísla 680?', answer: '510' },
  { category: 'Matematika', question: 'Koľko je 5 % z čísla 700?', answer: '35' },
  { category: 'Matematika', question: 'Koľko je 10 % z čísla 700?', answer: '70' },
  { category: 'Matematika', question: 'Koľko je 15 % z čísla 700?', answer: '105' },
  { category: 'Matematika', question: 'Koľko je 20 % z čísla 700?', answer: '140' },
  { category: 'Matematika', question: 'Koľko je 25 % z čísla 700?', answer: '175' },
  { category: 'Matematika', question: 'Koľko je 50 % z čísla 700?', answer: '350' },
  { category: 'Matematika', question: 'Koľko je 75 % z čísla 700?', answer: '525' },
  { category: 'Matematika', question: 'Koľko je 5 % z čísla 720?', answer: '36' },
  { category: 'Matematika', question: 'Koľko je 10 % z čísla 720?', answer: '72' },
  { category: 'Matematika', question: 'Koľko je 15 % z čísla 720?', answer: '108' },
  { category: 'Matematika', question: 'Koľko je 20 % z čísla 720?', answer: '144' },
  { category: 'Matematika', question: 'Koľko je 25 % z čísla 720?', answer: '180' },
  { category: 'Matematika', question: 'Koľko je 50 % z čísla 720?', answer: '360' },
  { category: 'Matematika', question: 'Koľko je 75 % z čísla 720?', answer: '540' },
  { category: 'Matematika', question: 'Koľko je 5 % z čísla 740?', answer: '37' },
  { category: 'Matematika', question: 'Koľko je 10 % z čísla 740?', answer: '74' },
  { category: 'Matematika', question: 'Koľko je 15 % z čísla 740?', answer: '111' },
  { category: 'Matematika', question: 'Koľko je 20 % z čísla 740?', answer: '148' },
  { category: 'Matematika', question: 'Koľko je 25 % z čísla 740?', answer: '185' },
  { category: 'Matematika', question: 'Koľko je 50 % z čísla 740?', answer: '370' },
  { category: 'Matematika', question: 'Koľko je 75 % z čísla 740?', answer: '555' },
  { category: 'Matematika', question: 'Koľko je 5 % z čísla 760?', answer: '38' },
  { category: 'Matematika', question: 'Koľko je 10 % z čísla 760?', answer: '76' },
  { category: 'Matematika', question: 'Koľko je 15 % z čísla 760?', answer: '114' },
  { category: 'Matematika', question: 'Koľko je 20 % z čísla 760?', answer: '152' },
  { category: 'Matematika', question: 'Koľko je 25 % z čísla 760?', answer: '190' },
  { category: 'Matematika', question: 'Koľko je 50 % z čísla 760?', answer: '380' },
  { category: 'Matematika', question: 'Koľko je 75 % z čísla 760?', answer: '570' },
  { category: 'Matematika', question: 'Koľko je 5 % z čísla 780?', answer: '39' },
  { category: 'Matematika', question: 'Koľko je 10 % z čísla 780?', answer: '78' },
  { category: 'Matematika', question: 'Koľko je 15 % z čísla 780?', answer: '117' },
  { category: 'Matematika', question: 'Koľko je 20 % z čísla 780?', answer: '156' },
  { category: 'Matematika', question: 'Koľko je 25 % z čísla 780?', answer: '195' },
  { category: 'Matematika', question: 'Koľko je 50 % z čísla 780?', answer: '390' },
  { category: 'Matematika', question: 'Koľko je 75 % z čísla 780?', answer: '585' },
  { category: 'Matematika', question: 'Koľko je 5 % z čísla 800?', answer: '40' },
  { category: 'Matematika', question: 'Koľko je 10 % z čísla 800?', answer: '80' },
  { category: 'Matematika', question: 'Koľko je 15 % z čísla 800?', answer: '120' },
  { category: 'Matematika', question: 'Koľko je 20 % z čísla 800?', answer: '160' },
  { category: 'Matematika', question: 'Koľko je 25 % z čísla 800?', answer: '200' },
  { category: 'Matematika', question: 'Koľko je 50 % z čísla 800?', answer: '400' },
  { category: 'Matematika', question: 'Koľko je 75 % z čísla 800?', answer: '600' },
  { category: 'Matematika', question: 'Koľko je 5 % z čísla 820?', answer: '41' },
  { category: 'Matematika', question: 'Koľko je 10 % z čísla 820?', answer: '82' },
  { category: 'Matematika', question: 'Koľko je 15 % z čísla 820?', answer: '123' },
  { category: 'Matematika', question: 'Koľko je 20 % z čísla 820?', answer: '164' },
  { category: 'Matematika', question: 'Koľko je 25 % z čísla 820?', answer: '205' },
  { category: 'Matematika', question: 'Koľko je 50 % z čísla 820?', answer: '410' },
  { category: 'Matematika', question: 'Koľko je 75 % z čísla 820?', answer: '615' },
  { category: 'Matematika', question: 'Koľko je 5 % z čísla 840?', answer: '42' },
  { category: 'Matematika', question: 'Koľko je 10 % z čísla 840?', answer: '84' },
  { category: 'Matematika', question: 'Koľko je 15 % z čísla 840?', answer: '126' },
  { category: 'Matematika', question: 'Koľko je 20 % z čísla 840?', answer: '168' },
  { category: 'Matematika', question: 'Koľko je 25 % z čísla 840?', answer: '210' },
  { category: 'Matematika', question: 'Koľko je 50 % z čísla 840?', answer: '420' },
  { category: 'Matematika', question: 'Koľko je 75 % z čísla 840?', answer: '630' },
  { category: 'Matematika', question: 'Koľko je 5 % z čísla 860?', answer: '43' },
  { category: 'Matematika', question: 'Koľko je 10 % z čísla 860?', answer: '86' },
  { category: 'Matematika', question: 'Koľko je 15 % z čísla 860?', answer: '129' },
  { category: 'Matematika', question: 'Koľko je 20 % z čísla 860?', answer: '172' },
  { category: 'Matematika', question: 'Koľko je 25 % z čísla 860?', answer: '215' },
  { category: 'Matematika', question: 'Koľko je 50 % z čísla 860?', answer: '430' },
  { category: 'Matematika', question: 'Koľko je 75 % z čísla 860?', answer: '645' },
  { category: 'Matematika', question: 'Koľko je 5 % z čísla 880?', answer: '44' },
  { category: 'Matematika', question: 'Koľko je 10 % z čísla 880?', answer: '88' },
  { category: 'Matematika', question: 'Koľko je 15 % z čísla 880?', answer: '132' },
  { category: 'Matematika', question: 'Koľko je 20 % z čísla 880?', answer: '176' },
  { category: 'Matematika', question: 'Koľko je 25 % z čísla 880?', answer: '220' },
  { category: 'Matematika', question: 'Koľko je 50 % z čísla 880?', answer: '440' },
  { category: 'Matematika', question: 'Koľko je 75 % z čísla 880?', answer: '660' },
  { category: 'Matematika', question: 'Koľko je 5 % z čísla 900?', answer: '45' },
  { category: 'Matematika', question: 'Koľko je 10 % z čísla 900?', answer: '90' },
  { category: 'Matematika', question: 'Koľko je 15 % z čísla 900?', answer: '135' },
  { category: 'Matematika', question: 'Koľko je 20 % z čísla 900?', answer: '180' },
  { category: 'Matematika', question: 'Koľko je 25 % z čísla 900?', answer: '225' },
  { category: 'Matematika', question: 'Koľko je 50 % z čísla 900?', answer: '450' },
  { category: 'Matematika', question: 'Koľko je 75 % z čísla 900?', answer: '675' },
  { category: 'Matematika', question: 'Koľko je 5 % z čísla 920?', answer: '46' },
  { category: 'Matematika', question: 'Koľko je 10 % z čísla 920?', answer: '92' },
  { category: 'Matematika', question: 'Koľko je 15 % z čísla 920?', answer: '138' },
  { category: 'Matematika', question: 'Koľko je 20 % z čísla 920?', answer: '184' },
  { category: 'Matematika', question: 'Koľko je 25 % z čísla 920?', answer: '230' },
  { category: 'Matematika', question: 'Koľko je 50 % z čísla 920?', answer: '460' },
  { category: 'Matematika', question: 'Koľko je 75 % z čísla 920?', answer: '690' },
  { category: 'Matematika', question: 'Koľko je 5 % z čísla 940?', answer: '47' },
  { category: 'Matematika', question: 'Koľko je 10 % z čísla 940?', answer: '94' },
  { category: 'Matematika', question: 'Koľko je 15 % z čísla 940?', answer: '141' },
  { category: 'Matematika', question: 'Koľko je 20 % z čísla 940?', answer: '188' },
  { category: 'Matematika', question: 'Koľko je 25 % z čísla 940?', answer: '235' },
  { category: 'Matematika', question: 'Koľko je 50 % z čísla 940?', answer: '470' },
  { category: 'Matematika', question: 'Koľko je 75 % z čísla 940?', answer: '705' },
  { category: 'Matematika', question: 'Koľko je 5 % z čísla 960?', answer: '48' },
  { category: 'Matematika', question: 'Koľko je 10 % z čísla 960?', answer: '96' },
  { category: 'Matematika', question: 'Koľko je 15 % z čísla 960?', answer: '144' },
  { category: 'Matematika', question: 'Koľko je 20 % z čísla 960?', answer: '192' },
  { category: 'Matematika', question: 'Koľko je 25 % z čísla 960?', answer: '240' },
  { category: 'Matematika', question: 'Koľko je 50 % z čísla 960?', answer: '480' },
  { category: 'Matematika', question: 'Koľko je 75 % z čísla 960?', answer: '720' },
  { category: 'Matematika', question: 'Koľko je 5 % z čísla 980?', answer: '49' },
  { category: 'Matematika', question: 'Koľko je 10 % z čísla 980?', answer: '98' },
  { category: 'Matematika', question: 'Koľko je 15 % z čísla 980?', answer: '147' },
  { category: 'Matematika', question: 'Koľko je 20 % z čísla 980?', answer: '196' },
  { category: 'Matematika', question: 'Koľko je 25 % z čísla 980?', answer: '245' },
  { category: 'Matematika', question: 'Koľko je 50 % z čísla 980?', answer: '490' },
  { category: 'Matematika', question: 'Koľko je 75 % z čísla 980?', answer: '735' },
  { category: 'Matematika', question: 'Koľko je 5 % z čísla 1000?', answer: '50' },
  { category: 'Matematika', question: 'Koľko je 10 % z čísla 1000?', answer: '100' },
  { category: 'Matematika', question: 'Koľko je 15 % z čísla 1000?', answer: '150' },
  { category: 'Matematika', question: 'Koľko je 20 % z čísla 1000?', answer: '200' },
  { category: 'Matematika', question: 'Koľko je 25 % z čísla 1000?', answer: '250' },
  { category: 'Matematika', question: 'Koľko je 50 % z čísla 1000?', answer: '500' },
  { category: 'Matematika', question: 'Koľko je 75 % z čísla 1000?', answer: '750' },
  { category: 'Matematika', question: 'Koľko je polovica z čísla 2?', answer: '1' },
  { category: 'Matematika', question: 'Koľko je polovica z čísla 4?', answer: '2' },
  { category: 'Matematika', question: 'Koľko je polovica z čísla 6?', answer: '3' },
  { category: 'Matematika', question: 'Koľko je polovica z čísla 8?', answer: '4' },
  { category: 'Matematika', question: 'Koľko je polovica z čísla 10?', answer: '5' },
  { category: 'Matematika', question: 'Koľko je polovica z čísla 12?', answer: '6' },
  { category: 'Matematika', question: 'Koľko je polovica z čísla 14?', answer: '7' },
  { category: 'Matematika', question: 'Koľko je polovica z čísla 16?', answer: '8' },
  { category: 'Matematika', question: 'Koľko je polovica z čísla 18?', answer: '9' },
  { category: 'Matematika', question: 'Koľko je polovica z čísla 20?', answer: '10' },
  { category: 'Matematika', question: 'Koľko je polovica z čísla 22?', answer: '11' },
  { category: 'Matematika', question: 'Koľko je polovica z čísla 24?', answer: '12' },
  { category: 'Matematika', question: 'Koľko je polovica z čísla 26?', answer: '13' },
  { category: 'Matematika', question: 'Koľko je polovica z čísla 28?', answer: '14' },
  { category: 'Matematika', question: 'Koľko je polovica z čísla 30?', answer: '15' },
  { category: 'Matematika', question: 'Koľko je polovica z čísla 32?', answer: '16' },
  { category: 'Matematika', question: 'Koľko je polovica z čísla 34?', answer: '17' },
  { category: 'Matematika', question: 'Koľko je polovica z čísla 36?', answer: '18' },
  { category: 'Matematika', question: 'Koľko je polovica z čísla 38?', answer: '19' },
  { category: 'Matematika', question: 'Koľko je polovica z čísla 40?', answer: '20' },
];
const dailyQuizQuestions = [
  { category: 'Geografia', question: 'Aké je hlavné mesto Kanady?', answer: 'Ottawa' },
  { category: 'Veda', question: 'Aká je chemická značka železa?', answer: 'Fe' },
  { category: 'Príroda', question: 'Koľko nôh má pavúk?', answer: '8' },
  { category: 'Geografia', question: 'Ktorý oceán je najväčší na Zemi?', answer: 'Tichý oceán', altAnswers: ['Pacifik', 'Pacifický oceán'] },
  { category: 'Veda', question: 'Pri akej teplote zamŕza voda za bežného tlaku v stupňoch Celzia?', answer: '0' },
  { category: 'Geografia', question: 'Aké je hlavné mesto Francúzska?', answer: 'Paríž' },
  { category: 'Veda', question: 'Aký plyn rastliny prijímajú pri fotosyntéze?', answer: 'Oxid uhličitý', altAnswers: ['CO2'] },
  { category: 'Geografia', question: 'Na ktorom kontinente leží Brazília?', answer: 'Južná Amerika' },
  { category: 'Matematika', question: 'Koľko minút má jedna hodina?', answer: '60' },
  { category: 'Astronómia', question: 'Ako sa volá prirodzená družica Zeme?', answer: 'Mesiac' },
  { category: 'Geografia', question: 'Aké je hlavné mesto Japonska?', answer: 'Tokio' },
  { category: 'Veda', question: 'Akým prístrojom meriame teplotu?', answer: 'Teplomer' },
  { category: 'Matematika', question: 'Koľko gramov má jeden kilogram?', answer: '1000' },
  { category: 'História', question: 'Kto bol prvým človekom vo vesmíre?', answer: 'Jurij Gagarin', altAnswers: ['Gagarin'] },
  { category: 'Geografia', question: 'Ktorý svetadiel je rozlohou najväčší?', answer: 'Ázia' },
  { category: 'Veda', question: 'Aký je chemický vzorec vody?', answer: 'H2O' },
  { category: 'Geografia', question: 'Aké je hlavné mesto Austrálie?', answer: 'Canberra' },
  { category: 'Príroda', question: 'Ktorý cicavec je najväčší na svete?', answer: 'Vráskavec obrovský', altAnswers: ['Modrá veľryba', 'Veľryba'] },
  { category: 'Geografia', question: 'Aké je hlavné mesto Talianska?', answer: 'Rím' },
  { category: 'Veda', question: 'Ako sa nazýva sila, ktorá priťahuje predmety k Zemi?', answer: 'Gravitácia' },
  { category: 'Matematika', question: 'Koľko strán má šesťuholník?', answer: '6' },
  { category: 'Astronómia', question: 'Ktorá hviezda je najbližšie k Zemi?', answer: 'Slnko' },
  { category: 'Geografia', question: 'Aké je hlavné mesto Česka?', answer: 'Praha' },
  { category: 'Veda', question: 'V akom skupenstve je ľad?', answer: 'Tuhom' },
  { category: 'Príroda', question: 'Ako sa volá proces, ktorým rastliny vyrábajú živiny pomocou svetla?', answer: 'Fotosyntéza' }
];
const DAILY_QUIZ_CALENDAR_KEY = 'chatDailyQuizCalendarV1';
const DAILY_AUTO_QUIZ_STARTED_KEY = 'chatDailyAutoQuizStartedV1';
const DAILY_QUIZ_REPLY_PENDING_KEY = 'chatDailyQuizReplyPendingV1';
const DAILY_QUIZ_TIME_ZONE = 'Europe/Bratislava';

function loadCalendarEntries() {
  try {
    const raw = localStorage.getItem(DAILY_QUIZ_CALENDAR_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (_) {
    return [];
  }
}

function formatGoogleCalendarDate(dateValue) {
  const compactDate = dateValue.replace(/-/g, '');
  return { start: `${compactDate}T090000`, end: `${compactDate}T100000` };
}

function getNextDailyQuizDate() {
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-GB', {
    timeZone: DAILY_QUIZ_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23'
  }).formatToParts(new Date()).map((part) => [part.type, part.value]));
  const nextDate = new Date(Date.UTC(Number(parts.year), Number(parts.month) - 1, Number(parts.day)));
  if (Number(parts.hour) >= 9) nextDate.setUTCDate(nextDate.getUTCDate() + 1);
  return nextDate.toISOString().slice(0, 10);
}

function openGoogleCalendarQuiz(dateValue) {
  const { start, end } = formatGoogleCalendarDate(dateValue);
  const url = new URL('https://calendar.google.com/calendar/render');
  url.searchParams.set('action', 'TEMPLATE');
  url.searchParams.set('text', 'Denný kvíz – 25 otázok');
  url.searchParams.set('dates', `${start}/${end}`);
  url.searchParams.set('ctz', DAILY_QUIZ_TIME_ZONE);
  url.searchParams.set('details', 'Denný komunitný kvíz: 25 otázok, začiatok o 9:00.');
  url.searchParams.set('location', 'Chat');
  const finalUrl = url.toString();
  window.open(finalUrl, '_blank', 'noopener,noreferrer');
  return finalUrl;
}

function saveCalendarEntries(entries) {
  localStorage.setItem(DAILY_QUIZ_CALENDAR_KEY, JSON.stringify(entries));
}

function addCalendarEntryForUser(username, event) {
  const safeName = String(username || '').trim();
  if (!safeName) return;
  const entries = loadCalendarEntries();
  const next = entries.filter((item) => !(String(item.username || '').toLowerCase() === safeName.toLowerCase() && item.type === 'daily-quiz'));
  next.push({
    id: `${safeName.toLowerCase()}-daily-quiz-${Date.now()}`,
    username: safeName,
    type: 'daily-quiz',
    title: 'Denný kvíz – 25 otázok',
    time: '09:00',
    date: event && event.date ? event.date : new Date().toISOString().slice(0, 10),
    status: 'pending',
    createdAt: new Date().toISOString()
  });
  saveCalendarEntries(next);
  renderDailyQuizCalendar();
}

function removeCalendarEntryForUser(username) {
  const safeName = String(username || '').trim();
  if (!safeName) return;
  const entries = loadCalendarEntries().filter((item) => !(String(item.username || '').toLowerCase() === safeName.toLowerCase() && item.type === 'daily-quiz'));
  saveCalendarEntries(entries);
  renderDailyQuizCalendar();
}

function renderDailyQuizCalendar() {
  const target = document.getElementById('daily-quiz-calendar');
  if (!target) return;
  const entries = loadCalendarEntries().filter((item) => String(item.username || '').toLowerCase() === String(currentUsername || '').toLowerCase() && item.type === 'daily-quiz');
  target.innerHTML = entries.length
    ? entries.map((entry) => `
        <div class="calendar-item">
          <div class="calendar-title">${entry.title || 'Večerný kvíz'}</div>
          <div class="calendar-meta">${entry.date || new Date().toISOString().slice(0, 10)} • ${entry.time || '09:00'}</div>
        </div>
      `).join('')
    : '<div class="calendar-empty">Žiadny plánovaný kvíz.</div>';
}

function handleDailyQuizCalendarReply(text) {
  const normalized = String(text || '').trim().toLowerCase();
  if (!['ano', 'áno', 'nie'].includes(normalized)) return false;
  if (normalized === 'ano' || normalized === 'áno') {
    const dateKey = getNextDailyQuizDate();
    addCalendarEntryForUser(currentUsername, { date: dateKey });
    openGoogleCalendarQuiz(dateKey);
    addMessage({
      username: 'Chat',
      text: `Pozvánka na denný kvíz ${dateKey} o 9:00 je pripravená v Google Kalendári. Ulož ju tam. Ak ju chceš zrušiť, napíš NIE.`,
      private: true,
      timestamp: new Date().toISOString(),
      self: false
    });
    localStorage.setItem(DAILY_QUIZ_REPLY_PENDING_KEY, 'true');
    return true;
  }
  removeCalendarEntryForUser(currentUsername);
  localStorage.removeItem(DAILY_QUIZ_REPLY_PENDING_KEY);
  addMessage({
    username: 'Chat',
    text: 'Zrušil som pripomienku v chate. Ak si už udalosť uložil v Google Kalendári, odstráň ju tam.',
    private: true,
    timestamp: new Date().toISOString(),
    self: false
  });
  return true;
}

function hideChatLoadingOverlay() {
  if (chatLoadingOverlay) {
    chatLoadingOverlay.classList.add('hidden');
  }
}

window.addEventListener('load', () => {
  setTimeout(hideChatLoadingOverlay, 450);
});

const createRoomInput = document.getElementById('create-room');
const createRoomBtn = document.getElementById('create-room-btn');
const roomsList = document.querySelector('.rooms-list');
const emojiLine = document.getElementById('emoji-line');
const emojiToggleButton = document.getElementById('emoji-toggle');
const emojiSet = ['🙂', '😃', '😍', '😎', '😏', '😡', '😂', '🙃', '😮', '👋'];
const reactionSet = ['👍', '❤️', '😂', '😮', '😡'];
const savedUsername = localStorage.getItem('chatUsername');
let currentUsername = savedUsername ? savedUsername.trim() : '';
let currentUserRole = null;
let autoPrivateEnabled = localStorage.getItem('autoPrivateEnabled') === 'true';
let autoPrivateTargetName = localStorage.getItem('autoPrivateTargetName') || '';
let privateTargetId = null;
let privateTargetName = null;
let activeUsers = [];
const ignoreList = new Set(JSON.parse(localStorage.getItem('chatIgnoreList') || '[]'));
const friendList = new Set(JSON.parse(localStorage.getItem('chatFriendList') || '[]'));
const onlineFriends = new Set();
let messengerMode = localStorage.getItem('chatMessengerMode') === 'true';
let lastSpokenAt = Date.now();
let dailyQuizReplyPending = localStorage.getItem(DAILY_QUIZ_REPLY_PENDING_KEY) === 'true';

const CHAT_INACTIVITY_MS = 60 * 60 * 1000;
const MESSENGER_INACTIVITY_MS = 60 * 60 * 1000;

function loadChatStats() {
  try {
    const raw = localStorage.getItem('chatStatsV1');
    if (!raw) return { users: {}, popularity: {}, edges: {} };
    const parsed = JSON.parse(raw);
    return {
      users: parsed.users || {},
      popularity: parsed.popularity || {},
      edges: parsed.edges || {}
    };
  } catch (_) {
    return { users: {}, popularity: {}, edges: {} };
  }
}

function saveChatStats(stats) {
  localStorage.setItem('chatStatsV1', JSON.stringify(stats));
}

function updateActivityStats(username, delta) {
  const key = normalizeName(username);
  if (!key) return;
  const stats = loadChatStats();
  if (!stats.users[key]) {
    stats.users[key] = { displayName: username, messages: 0, voiceNotes: 0, lastActive: 0 };
  }
  const user = stats.users[key];
  user.displayName = username;
  user.messages += Number(delta.messages || 0);
  user.voiceNotes += Number(delta.voiceNotes || 0);
  user.lastActive = Date.now();
  saveChatStats(stats);
}

function updatePopularity(targetUsername, isAdded) {
  const actor = normalizeName(currentUsername);
  const target = normalizeName(targetUsername);
  if (!actor || !target || actor === target) return;

  const stats = loadChatStats();
  const edgeKey = `${actor}->${target}`;
  const edgeExists = !!stats.edges[edgeKey];

  if (isAdded && !edgeExists) {
    stats.edges[edgeKey] = 1;
    stats.popularity[target] = Number(stats.popularity[target] || 0) + 1;
  }

  if (!isAdded && edgeExists) {
    delete stats.edges[edgeKey];
    stats.popularity[target] = Math.max(0, Number(stats.popularity[target] || 0) - 1);
  }

  if (!stats.users[target]) {
    stats.users[target] = { displayName: targetUsername, messages: 0, voiceNotes: 0, lastActive: 0 };
  }
  stats.users[target].displayName = targetUsername;
  saveChatStats(stats);
}

function markSpokenActivity() {
  lastSpokenAt = Date.now();
}

function currentInactivityLimit() {
  return messengerMode ? MESSENGER_INACTIVITY_MS : CHAT_INACTIVITY_MS;
}

function performAutoLogout(reason) {
  alert(reason);
  localStorage.removeItem('chatUsername');
  localStorage.removeItem('chatRegistered');
  localStorage.removeItem('chatAuthToken');
  localStorage.removeItem('chatUserRole');
  window.location.href = '/';
}

function checkInactivityLogout() {
  if (!localStorage.getItem('chatUsername')) return;
  const inactiveMs = Date.now() - lastSpokenAt;
  if (inactiveMs >= currentInactivityLimit()) {
    performAutoLogout(messengerMode
      ? 'Bol si 60 min neaktívny v Messengeri. Bol si automaticky odhlásený.'
      : 'Bol si 60 min neaktívny v chate. Bol si automaticky odhlásený.');
  }
}

function applyMessengerMode() {
  if (!chatApp || !navMessenger) return;
  chatApp.classList.toggle('messenger-mode', messengerMode);
  navMessenger.textContent = messengerMode ? 'Messenger ON' : 'Messenger';
  navMessenger.style.background = messengerMode ? '#2563eb' : '';
}

function isAwayFromChat() {
  const hidden = document.visibilityState !== 'visible';
  const notFocused = typeof document.hasFocus === 'function' ? !document.hasFocus() : false;
  return hidden || notFocused;
}

function updateSecurityPanel(payload) {
  const safeMessage = payload && payload.message ? String(payload.message).replace(/\n/g, ' • ') : 'Chat je chránený pred podvodmi, škodlivým obsahom a útokmi.';
  if (securityBadge) {
    securityBadge.textContent = payload && payload.active === false ? '⚠ Ochrana neaktívna' : '🛡 Ochrana aktívna';
  }
  if (securityMessage) {
    securityMessage.textContent = safeMessage;
  }
}

function getActivityStatusText() {
  const totalMs = Math.max(0, Date.now() - lastSpokenAt);
  if (window.commandUtils && typeof window.commandUtils.getActivityStatusText === 'function') {
    return window.commandUtils.getActivityStatusText(totalMs);
  }
  const totalSeconds = Math.floor(totalMs / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  const duration = minutes > 0 ? `${minutes}m ${seconds}s` : `${seconds}s`;
  return `Tvoja aktivita: ${duration} od poslednej aktivity.`;
}

function toggleCommandsPanel() {
  if (!commandsBlock) return;
  const isHidden = commandsBlock.style.display === 'none';
  commandsBlock.style.display = isHidden ? 'block' : 'none';
  if (commandsToggle) {
    commandsToggle.textContent = isHidden ? 'Zavrieť príkazy' : 'Príkazy';
  }
}

function openNewsHistory() {
  if (!newsHistoryPanel || !newsHistoryBackdrop) return;
  newsHistoryPanel.classList.add('open');
  newsHistoryBackdrop.classList.add('open');
  newsHistoryPanel.setAttribute('aria-hidden', 'false');
  newsHistoryBackdrop.setAttribute('aria-hidden', 'false');
}

function closeNewsHistory() {
  if (!newsHistoryPanel || !newsHistoryBackdrop) return;
  newsHistoryPanel.classList.remove('open');
  newsHistoryBackdrop.classList.remove('open');
  newsHistoryPanel.setAttribute('aria-hidden', 'true');
  newsHistoryBackdrop.setAttribute('aria-hidden', 'true');
}

async function enterCountdownFullscreen() {
  try {
    if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
      await document.documentElement.requestFullscreen();
    }
  } catch (_) {
    // Fullscreen can fail in some browsers; keep the overlay visible anyway.
  }
}

async function exitCountdownFullscreen() {
  try {
    if (document.fullscreenElement && document.exitFullscreen) {
      await document.exitFullscreen();
    }
  } catch (_) {
    // Ignore fullscreen exit errors.
  }
}

function speakCountdownMessage(text) {
  try {
    if (!('speechSynthesis' in window) || !text) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'sk-SK';
    utterance.rate = 1.0;
    utterance.pitch = 1.0;
    window.speechSynthesis.speak(utterance);
  } catch (_) {
    // Ignore speech errors and keep the countdown working.
  }
}

function renderCountdownOverlay(value, total, headlineText) {
  if (!countdownOverlay || !countdownValueEl || !countdownLabelEl) return;
  countdownValueEl.textContent = String(value);
  countdownLabelEl.textContent = headlineText || (total ? `Odpočítavam od ${total}` : 'Odpočítavanie');
  countdownOverlay.classList.add('visible');
  countdownOverlay.setAttribute('aria-hidden', 'false');
  document.body.classList.add('countdown-active');
}

function hideCountdownOverlay() {
  if (countdownOverlay) {
    countdownOverlay.classList.remove('visible');
    countdownOverlay.setAttribute('aria-hidden', 'true');
  }
  document.body.classList.remove('countdown-active');
}

function stopCountdown() {
  if (!countdownState) {
    hideCountdownOverlay();
    return;
  }
  if (countdownState.timer) {
    clearInterval(countdownState.timer);
  }
  if (countdownState.finishTimeout) {
    clearTimeout(countdownState.finishTimeout);
  }
  countdownState = null;
  hideCountdownOverlay();
  exitCountdownFullscreen();
}

function startCountdown(rawValue, options = {}) {
  const total = Math.floor(Number(rawValue));
  if (!Number.isFinite(total) || total < 1) {
    showToast('Použi .countdown číslo väčšie ako 0, napríklad .countdown 10');
    return;
  }
  if (total > 9999) {
    showToast('Skús číslo od 1 do 9999.');
    return;
  }

  stopCountdown();
  countdownState = {
    total,
    current: total,
    timer: null,
    finishTimeout: null,
    headline: options.headline || `Odpočítavam od ${total}`,
    finishText: options.finishText || 'Štart!',
    onFinish: typeof options.onFinish === 'function' ? options.onFinish : null
  };

  renderCountdownOverlay(total, total, countdownState.headline);
  enterCountdownFullscreen();

  countdownState.timer = setInterval(() => {
    if (!countdownState) return;
    countdownState.current -= 1;

    if (countdownState.current <= 0) {
      if (countdownState.timer) {
        clearInterval(countdownState.timer);
        countdownState.timer = null;
      }
      if (countdownValueEl) countdownValueEl.textContent = countdownState.finishText;
      if (countdownLabelEl) countdownLabelEl.textContent = countdownState.headline;
      countdownState.finishTimeout = setTimeout(() => {
        if (countdownState && countdownState.onFinish) {
          const onFinish = countdownState.onFinish;
          countdownState = null;
          onFinish();
        }
        stopCountdown();
      }, 1000);
      return;
    }

    renderCountdownOverlay(countdownState.current, countdownState.total, countdownState.headline);
  }, 1000);
}

function normalizeQuizAnswer(value) {
  return String(value || '').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9\s]/g, '');
}

function openGameModal(title) {
  if (!gameModal || !gameTitle || !gameBody) return;
  gameTitle.textContent = title;
  gameModal.classList.toggle('is-quiz', /kvíz$/i.test(title));
  gameModal.style.display = 'flex';
  gameModal.setAttribute('aria-hidden', 'false');
}

function closeGameModal() {
  if (!gameModal) return;
  if (quizRoundState) {
    if (quizRoundState.timer) clearInterval(quizRoundState.timer);
    quizRoundState.finished = true;
    quizRoundState = null;
  }
  gameModal.style.display = 'none';
  gameModal.setAttribute('aria-hidden', 'true');
}

function closeAdventCalendar() {
  if (adventCalendarModal) {
    adventCalendarModal.style.display = 'none';
    adventCalendarModal.setAttribute('aria-hidden', 'true');
  }
  if (profilePhotoPromptPending) {
    profilePhotoPromptPending = false;
    openProfilePhotoPrompt();
  }
}

const ADVENT_CALENDAR_TIME_ZONE = 'Europe/Bratislava';
const ADVENT_CALENDAR_MESSAGES = [
  'Dopraj si dnes chvíľu pokoja a šálku niečoho teplého.',
  'Pošli milú správu niekomu, na koho často myslíš.',
  'Pusť si obľúbenú zimnú pesničku a zaspievaj si.',
  'Nájdi si dnes chvíľku na oddych bez obrazovky.',
  'Poteš niekoho úprimným komplimentom.',
  'Daj si niečo dobré a vychutnaj si každé sústo.',
  'Zavolaj alebo napíš niekomu, koho si dlho nepočul.',
  'Pozri si večer svoj obľúbený vianočný film.',
  'Urob si krátku prechádzku a nadýchaj sa čerstvého vzduchu.',
  'Spomeň si na jednu peknú vec, ktorá sa ti tento rok podarila.',
  'Dnes niekomu pomôž s maličkosťou.',
  'Zapáľ si svetielka a vytvor si príjemnú atmosféru.',
  'Dopraj si chvíľu s knihou alebo obľúbeným príbehom.',
  'Podeľ sa o niečo dobré s človekom vo svojom okolí.',
  'Vyber si jednu vec, za ktorú si dnes vďačný.',
  'Urob si prestávku a ponaťahuj sa.',
  'Priprav malé prekvapenie pre niekoho blízkeho.',
  'Pusti si veselú pesničku a zatancuj si.',
  'Dnes si zaslúžiš pochvalu. Povedz si ju nahlas.',
  'Vychutnaj si chvíľu ticha a pokojný večer.',
  'Zaspomínaj si na svoju najkrajšiu zimnú spomienku.',
  'Pošli niekomu úsmev, aj keď len cez správu.',
  'Nechaj si dnes viac času na to, čo ťa teší.',
  'Prajem ti krásne Vianoce plné pokoja a radosti.'
];

function getAdventCalendarDate() {
  return Object.fromEntries(new Intl.DateTimeFormat('en-GB', {
    timeZone: ADVENT_CALENDAR_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).formatToParts(new Date()).map((part) => [part.type, part.value]));
}

function loadAdventOpenedDays(storageKey) {
  try {
    const stored = JSON.parse(localStorage.getItem(storageKey) || '[]');
    return new Set(Array.isArray(stored) ? stored.filter((day) => Number.isInteger(day) && day >= 1 && day <= 24) : []);
  } catch (_) {
    return new Set();
  }
}

function renderAdventCalendar() {
  const date = getAdventCalendarDate();
  const year = date.year;
  const currentDay = date.month === '12' ? Math.min(Number(date.day), 24) : 0;
  const userKey = encodeURIComponent(currentUsername || 'guest');
  const storageKey = `chatAdventCalendarV1:${userKey}:${year}`;
  const openedDays = loadAdventOpenedDays(storageKey);

  if (!adventCalendarModal || !adventCalendarContent) return;
  adventCalendarModal.style.display = 'flex';
  adventCalendarModal.setAttribute('aria-hidden', 'false');
  adventCalendarContent.innerHTML = `
    <section class="advent-calendar" aria-label="Adventný kalendár ${year}">
      <header class="advent-calendar-header">
        <img class="advent-calendar-garland" src="/advent-calendar-art.svg" alt="" aria-hidden="true">
        <p class="advent-calendar-eyebrow">1. - 24. december ${year}</p>
        <h2 id="advent-calendar-title">Adventný kalendár</h2>
        <p class="advent-calendar-intro">${currentDay ? `Dnes môžeš otvoriť iba okienko č. ${currentDay}. Staršie dni sa už otvoriť nedajú.` : 'Otváranie okienok sa začne 1. decembra.'}</p>
      </header>
      <div class="advent-calendar-doors" role="group" aria-label="Adventné okienka">
        ${Array.from({ length: 24 }, (_, index) => {
          const day = index + 1;
          const unlocked = day === currentDay;
          const opened = openedDays.has(day);
          const label = `${day}. december${unlocked ? (opened ? ', otvorené' : ', otvoriť') : ', zamknuté'}`;
          return `<button class="advent-door${unlocked ? ' is-unlocked' : ' is-locked'}${opened ? ' is-opened' : ''}" type="button" data-advent-day="${day}" aria-label="${label}" ${unlocked ? '' : 'disabled'}><span class="advent-door-number">${day}</span><span class="advent-door-mark" aria-hidden="true">${opened ? '✦' : unlocked ? '·' : '•'}</span></button>`;
        }).join('')}
      </div>
      <p class="advent-calendar-message" id="advent-calendar-message" aria-live="polite">${currentDay ? 'Vyber si jedno z odomknutých okienok.' : 'Tešíme sa na december!'}</p>
    </section>
  `;

  adventCalendarContent.querySelectorAll('[data-advent-day]').forEach((button) => {
    button.addEventListener('click', () => {
      const day = Number(button.getAttribute('data-advent-day'));
      if (day > currentDay) return;
      openedDays.add(day);
      try {
        localStorage.setItem(storageKey, JSON.stringify(Array.from(openedDays).sort((a, b) => a - b)));
      } catch (_) {
      }
      button.classList.add('is-opened');
      button.setAttribute('aria-label', `${day}. december, otvorené`);
      const mark = button.querySelector('.advent-door-mark');
      if (mark) mark.textContent = '✦';
      const message = adventCalendarContent.querySelector('#advent-calendar-message');
      if (message) message.textContent = `${day}. december: ${ADVENT_CALENDAR_MESSAGES[day - 1]}`;
    });
  });
}

function renderGameLauncher() {
  openGameModal('Hry/kvízy');
  gameBody.innerHTML = `
    <div class="game-card">
      <h3>Vyber hru</h3>
      <div style="display:flex;flex-direction:column;gap:10px;">
        <button class="game-action-btn" type="button" data-game-choice="quiz">Spustiť kvíz</button>
        <button class="game-button quiz-game-button" type="button" data-game-choice="quiz-lobby">🎯 Kvíz</button>
        <button class="game-button quiz-game-button" type="button" data-game-choice="bingo">🔢 Bingo</button>
        <button class="game-button sudoku-game-button" type="button" data-game-choice="animation">🎬 Animačná súťaž</button>
        <button class="game-button word-game-button" type="button" data-game-choice="word">🔠 Hádanie slov</button>
        <button class="game-button sudoku-game-button" type="button" data-game-choice="sudoku">🧩 Sudoku</button>
        <button class="game-button tic-tac-toe-game-button" type="button" data-game-choice="tic-tac-toe">⭕ Piškvorky</button>
        <button class="snake-game-button" type="button" data-game-choice="snake">🎮 Hadík</button>
      </div>
    </div>
  `;

  gameBody.querySelectorAll('[data-game-choice]').forEach((button) => {
    button.addEventListener('click', () => {
      const choice = button.getAttribute('data-game-choice');
      if (choice === 'quiz' || choice === 'quiz-lobby') {
        quizLobbyPlayers = new Set([currentUsername]);
        socket.emit('quiz:create-invite', {
          description: '10 otázok zo všeobecných vedomostí. Pridaj sa a zahraj si kvíz.'
        });
        renderQuizLobby();
      }
      if (choice === 'bingo') {
        closeGameModal();
        window.openBingo?.();
      }
      if (choice === 'animation') {
        closeGameModal();
        window.openAnimationContest?.();
      }
      if (choice === 'word') {
        showWordGame();
      }
      if (choice === 'sudoku') {
        showSudokuGame();
      }
      if (choice === 'tic-tac-toe') {
        renderTicTacToeSetup();
      }
      if (choice === 'snake') {
        openSnakeGame();
      }
    });
  });
}

function renderTicTacToeSetup() {
  const opponents = activeUsers.filter((user) => user && user.id && user.id !== socket.id && user.username !== 'Chat');
  openGameModal('Piškvorky');
  gameBody.innerHTML = `
    <div class="game-card">
      <h3>Vyber si súpera</h3>
      <p>Hraj proti robotovi, pozvi niekoho z chatu alebo vytvor odkaz na zdieľanie mimo chatu.</p>
      <div class="tic-tac-toe-setup-actions">
        <button class="game-action-btn" type="button" id="tic-tac-toe-play-robot">Hrať proti robotovi</button>
        <label class="tic-tac-toe-opponent-label" for="tic-tac-toe-opponent">Hráč v chate</label>
        <select class="game-select" id="tic-tac-toe-opponent" ${opponents.length ? '' : 'disabled'}>
          ${opponents.length
    ? opponents.map((user) => `<option value="${escapeHtml(user.id)}">${escapeHtml(user.username)}</option>`).join('')
    : '<option value="">Nikto ďalší nie je online</option>'}
        </select>
        <button class="game-action-btn" type="button" id="tic-tac-toe-invite-online" ${opponents.length ? '' : 'disabled'}>Pozvať hráča</button>
        <button class="game-secondary-btn" type="button" id="tic-tac-toe-create-link">Vytvoriť odkaz na zdieľanie</button>
      </div>
    </div>
  `;

  document.getElementById('tic-tac-toe-play-robot')?.addEventListener('click', () => createTicTacToeGame('robot'));
  document.getElementById('tic-tac-toe-invite-online')?.addEventListener('click', () => {
    const targetId = document.getElementById('tic-tac-toe-opponent')?.value;
    if (targetId) createTicTacToeGame('online', targetId);
  });
  document.getElementById('tic-tac-toe-create-link')?.addEventListener('click', () => createTicTacToeGame('external'));
}

function createTicTacToeGame(mode, targetId) {
  socket.emit('tic-tac-toe:create', { mode, targetId }, (result) => {
    if (!result || !result.ok) {
      showToast((result && result.message) || 'Hru sa nepodarilo vytvoriť.');
      return;
    }
    if (mode === 'external') showToast('Hra je pripravená. Zdieľaj pozvánku so spoluhráčom.');
  });
}

function renderTicTacToeState(game) {
  if (!game || !game.gameId) return;
  const gameStatus = game.status === 'waiting'
    ? `Čaká sa na spoluhráča. ${game.hostName} hrá za X.`
    : game.status === 'finished'
      ? game.winner === 'draw'
        ? 'Remíza.'
        : game.winner === game.yourSymbol ? 'Vyhral/a si!' : `${game.opponentName || game.hostName} vyhral/a.`
      : game.turn === game.yourSymbol ? 'Si na ťahu.' : 'Na ťahu je súper.';
  const canPlay = game.status === 'active' && game.turn === game.yourSymbol;

  openGameModal('Piškvorky');
  gameBody.innerHTML = `
    <div class="game-card tic-tac-toe-card">
      <div class="tic-tac-toe-players"><span>${escapeHtml(game.hostName)} · X</span><span>${escapeHtml(game.opponentName || 'Čaká sa na spoluhráča')} · O</span></div>
      <div class="tic-tac-toe-board" role="grid" aria-label="Hracia doska piškvoriek">
        ${game.board.map((cell, index) => `<button class="tic-tac-toe-cell${cell ? ` ${cell.toLowerCase()}` : ''}" type="button" role="gridcell" data-tic-tac-toe-cell="${index}" aria-label="Políčko ${index + 1}${cell ? `, ${cell}` : ''}" ${!canPlay || cell ? 'disabled' : ''}>${cell || ''}</button>`).join('')}
      </div>
      <div class="game-status" role="status">${escapeHtml(gameStatus)}</div>
      ${game.inviteToken ? '<button class="game-action-btn" type="button" id="tic-tac-toe-share">Zdieľať pozvánku</button>' : ''}
    </div>
    <button class="game-secondary-btn" type="button" id="tic-tac-toe-back">Späť na hry</button>
  `;

  gameBody.querySelectorAll('[data-tic-tac-toe-cell]').forEach((cell) => {
    cell.addEventListener('click', () => {
      socket.emit('tic-tac-toe:move', { gameId: game.gameId, index: Number(cell.dataset.ticTacToeCell) }, (result) => {
        if (result && !result.ok) showToast(result.reason || 'Ťah sa nepodarilo vykonať.');
      });
    });
  });
  document.getElementById('tic-tac-toe-share')?.addEventListener('click', () => shareTicTacToeInvite(game));
  document.getElementById('tic-tac-toe-back')?.addEventListener('click', renderGameLauncher);
}

async function shareTicTacToeInvite(game) {
  if (!game || !game.inviteToken) return;
  const inviteUrl = new URL('/chat', window.location.origin);
  inviteUrl.searchParams.set('ttt', game.inviteToken);
  const gameNoun = game.gameName === 'Piškvorky' ? 'piškvorkiek' : game.gameName.toLowerCase();
  const caption = `${currentUsername} Hľadá spoluhráča na hranie ${gameNoun}.`;
  const message = `${caption} ${inviteUrl.toString()}`;

  if (navigator.share) {
    try {
      await navigator.share({ title: `Pozvánka na ${game.gameName}`, text: caption, url: inviteUrl.toString() });
      return;
    } catch (error) {
      if (error.name === 'AbortError') return;
    }
  }
  try {
    await navigator.clipboard.writeText(message);
    showToast('Pozvánka s odkazom sa skopírovala. Môžeš ju poslať emailom alebo cez inú aplikáciu.');
  } catch (_) {
    showToast(message);
  }
}

function joinPendingTicTacToeInvite() {
  const token = localStorage.getItem(TICTACTOE_PENDING_TOKEN_KEY);
  if (!token || ticTacToeJoinPending) return;
  ticTacToeJoinPending = true;
  socket.emit('tic-tac-toe:join', { token }, (result) => {
    ticTacToeJoinPending = false;
    localStorage.removeItem(TICTACTOE_PENDING_TOKEN_KEY);
    if (!result || !result.ok) {
      showToast((result && result.message) || 'Pozvánka na piškvorky už nie je platná.');
    }
  });
}

function addQuizJoinInviteMessage(invite) {
  if (!messagesDiv || !invite || !invite.id) return;
  messagesDiv.querySelector('.system-quiz-invite')?.remove();

  const wrapper = document.createElement('div');
  wrapper.className = 'system-msg system-quiz-invite';
  wrapper.dataset.inviteId = invite.id;

  const label = document.createElement('span');
  label.className = 'system-quiz-invite-label';
  label.textContent = `${invite.host} spúšťa kvíz: ${invite.description}`;

  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'system-quiz-join-btn';
  button.textContent = 'Pripojiť sa';
  button.setAttribute('aria-label', `Pripojiť sa ku kvízu od používateľa ${invite.host}`);
  button.addEventListener('click', () => {
    quizLobbyPlayers = new Set([currentUsername]);
    renderQuizLobby();
  });

  wrapper.appendChild(label);
  wrapper.appendChild(button);
  messagesDiv.appendChild(wrapper);
  messagesDiv.scrollTop = messagesDiv.scrollHeight;
  if (invite.host !== currentUsername && window.matchMedia('(max-width: 720px)').matches) {
    wrapper.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
}

function renderQuizLobby() {
  const users = Array.from(new Set([
    currentUsername,
    ...activeUsers.map((user) => user.username || user.name || user)
  ])).filter(Boolean);
  const joined = [...quizLobbyPlayers.size ? quizLobbyPlayers : [currentUsername]];
  const joinable = users.filter((name) => !joined.includes(name));

  openGameModal('Kvíz');
  gameBody.innerHTML = `
    <div class="game-card">
      <h3>Lobby kvízu</h3>
      <p>Pripravuje sa nová hra. Ostatní hráči sa môžu pridať počas 30 sekúnd. Ak sa nepripojí nikto, hra začne len s tebou.</p>
      <div class="game-lobby-grid">
        ${joined.map((name) => `<span class="game-player-pill">${name}</span>`).join('')}
      </div>
    </div>
    ${joinable.length ? `
      <div class="game-card">
        <h3>Pridať hráča</h3>
        <div class="game-answer-row">
          ${joinable.map((name) => `<button class="game-join-btn" type="button" data-join-player="${name}">+ ${name}</button>`).join('')}
        </div>
      </div>
    ` : ''}
    <div class="game-lobby-actions">
      <button class="game-secondary-btn" type="button" id="close-quiz-lobby">Zavrieť</button>
      <button class="game-action-btn" type="button" id="start-quiz-lobby">Spustiť kvíz</button>
    </div>
  `;

  gameBody.querySelectorAll('[data-join-player]').forEach((button) => {
    button.addEventListener('click', () => {
      const name = button.getAttribute('data-join-player');
      if (!name) return;
      quizLobbyPlayers.add(name);
      renderQuizLobby();
    });
  });

  const closeQuizLobby = document.getElementById('close-quiz-lobby');
  if (closeQuizLobby) {
    closeQuizLobby.addEventListener('click', () => {
      closeGameModal();
    });
  }

  const startQuizLobby = document.getElementById('start-quiz-lobby');
  if (startQuizLobby) {
    startQuizLobby.addEventListener('click', () => {
      quizLobbyPlayers = new Set(joined);
      startCountdown(30, {
        headline: 'Kvíz sa spúšťa',
        finishText: 'Kvíz začal!',
        onFinish: () => {
          showQuizRound();
        }
      });
    });
  }
}

function showQuizRound(questionPool = quizQuestions, questionCount = 10, title = 'Kvíz') {
  const quizSequence = [...questionPool].sort(() => Math.random() - 0.5).slice(0, Math.min(questionCount, questionPool.length));
  quizRoundState = {
    questions: quizSequence,
    index: 0,
    correct: 0,
    remaining: 10,
    timer: null,
    finished: false
  };

  const renderCurrentQuestion = () => {
    const question = quizRoundState?.questions[quizRoundState.index];
    if (!question) {
      return;
    }

    openGameModal(title);
    gameBody.innerHTML = `
      <div class="game-card">
        <h3>${question.category}</h3>
        <p class="game-question">${question.question}</p>
        <div id="quiz-timer" class="quiz-timer">10s</div>
      </div>
      <div class="game-card">
        <div class="game-answer-row">
          <input id="quiz-answer-input" class="game-text-input" type="text" placeholder="Zadaj odpoveď" aria-label="Odpoveď na otázku" />
          <button id="submit-quiz-answer" class="game-action-btn" type="button">Odpovedať</button>
        </div>
      </div>
      <div id="quiz-result" class="game-status">Máš 10 sekúnd na odpoveď.</div>
    `;

    const timerEl = document.getElementById('quiz-timer');
    const resultElNode = document.getElementById('quiz-result');
    const answerInput = document.getElementById('quiz-answer-input');
    const submitBtn = document.getElementById('submit-quiz-answer');

    function stopQuizTimer() {
      if (quizRoundState && quizRoundState.timer) {
        clearInterval(quizRoundState.timer);
        quizRoundState.timer = null;
      }
    }

    function advanceToNextQuestion(isCorrect, finalText) {
      if (!quizRoundState || quizRoundState.finished) return;
      if (isCorrect) {
        quizRoundState.correct += 1;
      }

      const currentIndex = quizRoundState.index;
      const nextIndex = currentIndex + 1;
      const nextQuestion = quizRoundState.questions[nextIndex];
      resultElNode.className = isCorrect ? 'game-result' : 'game-result fail';
      resultElNode.textContent = finalText;
      stopQuizTimer();

      if (!nextQuestion) {
        quizRoundState.finished = true;
        const scoreText = `${title} skončil. Máš ${quizRoundState.correct} z ${quizRoundState.questions.length} správnych odpovedí.`;
        setTimeout(() => {
          resultElNode.className = 'game-result';
          resultElNode.textContent = scoreText;
          showToast(`${title} sa skončil: ${quizRoundState.correct}/${quizRoundState.questions.length}`);
          setTimeout(() => closeGameModal(), 1600);
        }, 900);
        return;
      }

      setTimeout(() => {
        if (!quizRoundState || quizRoundState.finished) return;
        quizRoundState.index = nextIndex;
        renderCurrentQuestion();
      }, 1200);
    }

    const submitAnswer = () => {
      const currentQuestion = quizRoundState?.questions[quizRoundState.index];
      if (!currentQuestion) {
        return;
      }

      const submission = normalizeQuizAnswer(answerInput?.value || '');
      const acceptedAnswers = [currentQuestion.answer, ...(currentQuestion.altAnswers || [])].map(normalizeQuizAnswer);

      if (!submission) {
        resultElNode.className = 'game-result fail';
        resultElNode.textContent = 'Najprv zadaj odpoveď.';
        return;
      }

      if (acceptedAnswers.includes(submission)) {
        advanceToNextQuestion(true, `Správne! Odpoveď bola ${currentQuestion.answer}.`);
        return;
      }

      advanceToNextQuestion(false, `Nesprávne. Správna odpoveď bola ${currentQuestion.answer}.`);
    };

    submitBtn?.addEventListener('click', submitAnswer);
    answerInput?.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        submitAnswer();
      }
    });

    quizRoundState.remaining = 10;
    if (timerEl) {
      timerEl.textContent = '10s';
    }
    quizRoundState.timer = setInterval(() => {
      if (!quizRoundState || quizRoundState.finished) return;
      quizRoundState.remaining -= 1;
      if (timerEl) {
        timerEl.textContent = `${Math.max(quizRoundState.remaining, 0)}s`;
      }
      if (quizRoundState.remaining <= 0) {
        stopQuizTimer();
        const currentQuestion = quizRoundState.questions[quizRoundState.index];
        if (currentQuestion) {
          advanceToNextQuestion(false, `Čas vypršal. Správna odpoveď bola ${currentQuestion.answer}.`);
        }
      }
    }, 1000);
  };

  renderCurrentQuestion();
}

function showSudokuGame() {
  const initialBoard = [
    [5, 3, 0, 0, 7, 0, 0, 0, 0],
    [6, 0, 0, 1, 9, 5, 0, 0, 0],
    [0, 9, 8, 0, 0, 0, 0, 6, 0],
    [8, 0, 0, 0, 6, 0, 0, 0, 3],
    [4, 0, 0, 8, 0, 3, 0, 0, 1],
    [7, 0, 0, 0, 2, 0, 0, 0, 6],
    [0, 6, 0, 0, 0, 0, 2, 8, 0],
    [0, 0, 0, 4, 1, 9, 0, 0, 5],
    [0, 0, 0, 0, 8, 0, 0, 7, 9]
  ];

  const startBoard = initialBoard.map((row) => [...row]);
  const fixedCells = new Set();
  startBoard.forEach((row, rowIndex) => {
    row.forEach((cell, colIndex) => {
      if (cell !== 0) fixedCells.add(`${rowIndex}:${colIndex}`);
    });
  });

  const activeGame = {
    board: startBoard.map((row) => [...row]),
    fixedCells,
    selectedCell: null
  };

  const isValidPlacement = (board, row, col, value) => {
    for (let i = 0; i < 9; i += 1) {
      if (i !== col && board[row][i] === value) return false;
      if (i !== row && board[i][col] === value) return false;
    }

    const startRow = Math.floor(row / 3) * 3;
    const startCol = Math.floor(col / 3) * 3;
    for (let r = startRow; r < startRow + 3; r += 1) {
      for (let c = startCol; c < startCol + 3; c += 1) {
        if ((r !== row || c !== col) && board[r][c] === value) return false;
      }
    }

    return true;
  };

  const renderSudokuBoard = () => {
    const boardEl = document.getElementById('sudoku-board');
    if (!boardEl) return;

    boardEl.innerHTML = '';
    activeGame.board.forEach((row, rowIndex) => {
      row.forEach((cell, colIndex) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'sudoku-cell';
        button.dataset.row = String(rowIndex);
        button.dataset.col = String(colIndex);
        if (activeGame.fixedCells.has(`${rowIndex}:${colIndex}`)) {
          button.classList.add('fixed');
        }
        if (activeGame.selectedCell && activeGame.selectedCell.row === rowIndex && activeGame.selectedCell.col === colIndex) {
          button.classList.add('selected');
        }
        if (cell !== 0) {
          button.textContent = String(cell);
        } else {
          button.textContent = '';
        }
        if (cell !== 0 && !isValidPlacement(activeGame.board, rowIndex, colIndex, cell)) {
          button.classList.add('invalid');
        }
        button.addEventListener('click', () => {
          activeGame.selectedCell = { row: rowIndex, col: colIndex };
          renderSudokuBoard();
        });
        boardEl.appendChild(button);
      });
    });
  };

  const setSelectedCellValue = (value) => {
    if (!activeGame.selectedCell) {
      showToast('Vyber najprv bunku v sudoku.');
      return;
    }

    const { row, col } = activeGame.selectedCell;
    const key = `${row}:${col}`;
    if (activeGame.fixedCells.has(key)) {
      showToast('Túto bunku nemôžeš upravovať.');
      return;
    }

    activeGame.board[row][col] = value;
    renderSudokuBoard();
  };

  const checkSudokuBoard = () => {
    const isSolved = activeGame.board.every((row, rowIndex) => row.every((cell, colIndex) => {
      if (!cell) return false;
      return cell === initialBoard[rowIndex][colIndex] || isValidPlacement(activeGame.board, rowIndex, colIndex, cell);
    }));

    if (isSolved) {
      showToast('Vyhral si! Sudoku je hotové.');
      setTimeout(() => closeGameModal(), 1200);
      return;
    }

    const allFilled = activeGame.board.every((row) => row.every((cell) => cell !== 0));
    if (allFilled) {
      showToast('Nie je to správne. Skús to ešte raz.');
      return;
    }

    showToast('Ešte nie je hotové, skús pokračovať.');
  };

  openGameModal('Sudoku');
  gameBody.innerHTML = `
    <div class="game-card">
      <h3>Vyplň mriežku</h3>
      <div id="sudoku-board" class="sudoku-board" aria-label="Sudoku hracia doska"></div>
    </div>
    <div class="game-card">
      <h3>Čísla</h3>
      <div class="sudoku-keypad">
        ${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((value) => `
          <button class="sudoku-key" type="button" data-sudoku-value="${value}">${value}</button>
        `).join('')}
        <button class="sudoku-key empty" type="button" data-sudoku-clear="true">Vymazať</button>
      </div>
    </div>
    <div class="game-lobby-actions">
      <button class="game-secondary-btn" type="button" id="reset-sudoku-btn">Reset</button>
      <button class="game-action-btn" type="button" id="check-sudoku-btn">Skontrolovať</button>
    </div>
  `;

  renderSudokuBoard();

  document.querySelectorAll('[data-sudoku-value]').forEach((button) => {
    button.addEventListener('click', () => {
      const value = Number(button.getAttribute('data-sudoku-value'));
      setSelectedCellValue(value);
    });
  });

  document.querySelectorAll('[data-sudoku-clear]').forEach((button) => {
    button.addEventListener('click', () => {
      setSelectedCellValue(0);
    });
  });

  document.getElementById('reset-sudoku-btn')?.addEventListener('click', () => {
    activeGame.board = initialBoard.map((row) => [...row]);
    activeGame.selectedCell = null;
    renderSudokuBoard();
    showToast('Sudoku bol resetovaný.');
  });

  document.getElementById('check-sudoku-btn')?.addEventListener('click', checkSudokuBoard);
}

function showWordGame() {
  const choices = {
    'Bratislavské mestá': ['Bratislava', 'Pezinok', 'Senec', 'Malacky'],
    'Slovenské mestá': ['Košice', 'Nitra', 'Žilina', 'Banská Bystrica'],
    'Zvieratá': ['Leopard', 'Vlk', 'Slon', 'Žirafa'],
    'Príroda': ['Dub', 'Jeseň', 'Potok', 'Sneh'],
    'Abeceda': ['Abeceda', 'Zebra', 'Lietadlo', 'Mesto']
  };
  const themeNames = Object.keys(choices);
  const theme = themeNames[Math.floor(Math.random() * themeNames.length)];
  const wordPool = choices[theme];
  const word = wordPool[Math.floor(Math.random() * wordPool.length)];
  const normalizedWord = word.toUpperCase();
  const alphabet = 'A Á B C Č D Ď E É F G H CH I Í J K L Ĺ Ľ M N Ň O Ó P Q R Ŕ S Š T Ť U Ú V W X Y Z Ž'.split(' ').filter(Boolean);

  activeWordGame = {
    theme,
    word: normalizedWord,
    guessedLetters: new Set(),
    finished: false
  };

  openGameModal('Hádanie slov');
  gameBody.innerHTML = `
    <div class="game-card">
      <h3>${theme}</h3>
      <p class="game-question">Vyber písmeno z abecedy alebo uhádni celé slovo.</p>
      <div id="word-display" class="game-word-display" style="font-size:1.7rem;font-weight:800;letter-spacing:0.28rem;text-align:center;word-break:break-word;min-height:48px;display:flex;justify-content:center;align-items:center;flex-wrap:wrap;gap:0.35rem;padding:8px 0;">
        ${Array.from(normalizedWord).map((char) => (char === ' ' ? '&nbsp;' : '_')).join(' ')}
      </div>
    </div>
    <div class="game-card">
      <div id="word-result" class="game-status">Vyber písmeno z abecedy.</div>
    </div>
    <div class="game-card">
      <div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center;">
        ${alphabet.map((letter) => `<button type="button" class="word-letter-btn" data-letter="${letter}" style="min-width:38px;height:38px;border-radius:10px;border:1px solid #dfe6f3;background:#f8fbff;color:#1f2a44;font-weight:700;cursor:pointer;">${letter}</button>`).join('')}
      </div>
    </div>
    <div class="game-card">
      <div class="game-answer-row">
        <input id="word-guess-input" class="game-text-input" type="text" placeholder="Zadaj celé slovo" aria-label="Celé slovo" />
        <button id="guess-word-btn" class="game-action-btn" type="button">Skontrolovať</button>
      </div>
    </div>
  `;

  const resultEl = document.getElementById('word-result');
  const displayEl = document.getElementById('word-display');
  const guessInput = document.getElementById('word-guess-input');

  function refreshWordDisplay() {
    const visibleParts = Array.from(normalizedWord).map((char) => {
      if (char === ' ') return ' ';
      return activeWordGame.guessedLetters.has(char) ? char : '_';
    });
    displayEl.textContent = visibleParts.join(' ');
  }

  function finishWordGame(isSuccess) {
    if (activeWordGame.finished) return;
    activeWordGame.finished = true;
    const buttons = document.querySelectorAll('.word-letter-btn');
    buttons.forEach((button) => {
      button.disabled = true;
      button.style.opacity = '0.7';
    });

    if (isSuccess) {
      resultEl.className = 'game-result';
      resultEl.textContent = `Správne! Slovo bolo ${word}.`;
      showToast(`Hádanie slov vyriešil ${currentUsername}!`);
      setTimeout(() => closeGameModal(), 1200);
      return;
    }

    resultEl.className = 'game-result fail';
    resultEl.textContent = `Nesprávne. Správna odpoveď bola ${word}.`;
    setTimeout(() => closeGameModal(), 1400);
  }

  document.querySelectorAll('.word-letter-btn').forEach((button) => {
    button.addEventListener('click', () => {
      if (activeWordGame.finished) return;
      const letter = button.dataset.letter;
      if (!letter || activeWordGame.guessedLetters.has(letter)) return;
      const normalizedLetter = letter.toUpperCase();
      activeWordGame.guessedLetters.add(normalizedLetter);
      button.disabled = true;
      button.style.background = normalizedWord.includes(normalizedLetter) ? '#d8f7df' : '#ffe3e3';
      button.style.borderColor = normalizedWord.includes(normalizedLetter) ? '#67b47a' : '#e6a9a9';
      button.style.color = '#1f2a44';

      if (normalizedWord.includes(normalizedLetter)) {
        resultEl.className = 'game-result';
        resultEl.textContent = `Písmeno ${normalizedLetter} je v slove.`;
      } else {
        resultEl.className = 'game-result fail';
        resultEl.textContent = `Písmeno ${normalizedLetter} nie je v slove.`;
      }

      refreshWordDisplay();

      const solved = Array.from(normalizedWord).every((char) => char === ' ' || activeWordGame.guessedLetters.has(char));
      if (solved) {
        finishWordGame(true);
      }
    });
  });

  document.getElementById('guess-word-btn')?.addEventListener('click', () => {
    const guess = normalizeQuizAnswer(guessInput?.value || '');
    const expected = normalizeQuizAnswer(word);

    if (!guess) {
      resultEl.className = 'game-result fail';
      resultEl.textContent = 'Najprv zadaj celé slovo.';
      return;
    }

    if (guess === expected) {
      finishWordGame(true);
      return;
    }

    resultEl.className = 'game-result fail';
    resultEl.textContent = 'To nie je správne. Skús znova alebo vyber písmená.';
  });

  refreshWordDisplay();
}

function notifyIncomingMessage(fromName, previewText) {
  if (!('Notification' in window)) return;
  const title = 'Čavko chat';
  const body = fromName ? `${fromName}: ${previewText || 'nova sprava'}` : (previewText || 'Nova sprava');

  const showNotification = () => {
    try {
      new Notification(title, { body });
    } catch (error) {
      // Android nepodporuje konštruktor Notification(), tichô to ignorujeme.
    }
  };

  if (Notification.permission === 'granted') {
    showNotification();
    return;
  }
  if (Notification.permission !== 'denied') {
    Notification.requestPermission().then((perm) => {
      if (perm === 'granted') {
        showNotification();
      }
    }).catch(() => {});
  }
}

function playPrivateMessageSound() {
  try {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return;

    const context = window.__oddychPrivateMessageAudioContext || new AudioCtor();
    window.__oddychPrivateMessageAudioContext = context;
    if (context.state === 'suspended') {
      context.resume().catch(() => {});
    }

    const oscillator = context.createOscillator();
    const gainNode = context.createGain();
    const now = context.currentTime;

    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(660, now);
    oscillator.frequency.exponentialRampToValueAtTime(920, now + 0.14);

    gainNode.gain.setValueAtTime(0.0001, now);
    gainNode.gain.exponentialRampToValueAtTime(0.08, now + 0.02);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, now + 0.26);

    oscillator.connect(gainNode);
    gainNode.connect(context.destination);
    oscillator.start(now);
    oscillator.stop(now + 0.28);
  } catch (error) {
    console.warn('Private message sound unavailable:', error);
  }
}

function playIncomingChatSound() {
  try {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return;

    const context = window.__oddychIncomingChatAudioContext || new AudioCtor();
    window.__oddychIncomingChatAudioContext = context;

    const oscillator = context.createOscillator();
    const gainNode = context.createGain();
    const now = context.currentTime;

    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(260, now);
    oscillator.frequency.exponentialRampToValueAtTime(340, now + 0.12);

    gainNode.gain.setValueAtTime(0.0001, now);
    gainNode.gain.exponentialRampToValueAtTime(0.008, now + 0.012);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);

    oscillator.connect(gainNode);
    gainNode.connect(context.destination);
    oscillator.start(now);
    oscillator.stop(now + 0.2);
  } catch (error) {
    console.warn('Incoming chat sound unavailable:', error);
  }
}

function playBanAlarm() {
  try {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return;

    const context = window.__oddychBanAlarmAudioContext || new AudioCtor();
    window.__oddychBanAlarmAudioContext = context;

    const base = [880, 660, 540, 420];
    const now = context.currentTime;

    base.forEach((frequency, index) => {
      const oscillator = context.createOscillator();
      const gainNode = context.createGain();
      const start = now + index * 0.18;

      oscillator.type = 'sawtooth';
      oscillator.frequency.setValueAtTime(frequency, start);
      oscillator.frequency.exponentialRampToValueAtTime(Math.max(frequency * 0.7, 180), start + 0.16);

      gainNode.gain.setValueAtTime(0.0001, start);
      gainNode.gain.exponentialRampToValueAtTime(0.11, start + 0.02);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, start + 0.18);

      oscillator.connect(gainNode);
      gainNode.connect(context.destination);
      oscillator.start(start);
      oscillator.stop(start + 0.18);
    });
  } catch (error) {
    console.warn('Ban alarm unavailable:', error);
  }
}

// Global error handlers to surface runtime errors (helps debug why buttons stop working)
window.addEventListener('error', (e) => {
  try {
    alert(`Script error: ${e.message} at ${e.filename}:${e.lineno}:${e.colno}`);
  } catch (err) {
    console.error('Error handler failed', err);
  }
});
window.addEventListener('unhandledrejection', (e) => {
  try {
    alert(`Unhandled promise rejection: ${e.reason}`);
  } catch (err) {
    console.error('Rejection handler failed', err);
  }
});

function saveIgnoreList() {
  localStorage.setItem('chatIgnoreList', JSON.stringify(Array.from(ignoreList)));
}

function saveFriendList() {
  localStorage.setItem('chatFriendList', JSON.stringify(Array.from(friendList)));
}

function normalizeName(value) {
  return (value || '').toString().trim().toLowerCase();
}

function refreshIgnoreStatus() {
  const pill = document.getElementById('ignore-status-pill');
  if (!pill) return;
  const count = ignoreList.size;
  pill.textContent = `Ignorovaní: ${count}`;
  pill.classList.toggle('muted', count === 0);
}

function isFriend(username) {
  return friendList.has(normalizeName(username));
}

function toggleFriend(username) {
  const key = normalizeName(username);
  if (!key) return false;
  if (friendList.has(key)) {
    friendList.delete(key);
    updatePopularity(username, false);
    saveFriendList();
    return false;
  }
  friendList.add(key);
  updatePopularity(username, true);
  saveFriendList();
  return true;
}

function toggleIgnoreUser(username) {
  if (!username) return;
  const lower = normalizeName(username);
  if (!lower) return;
  if (ignoreList.has(lower)) {
    ignoreList.delete(lower);
    saveIgnoreList();
    refreshIgnoreStatus();
    showToast(`Už neignoruješ ${username}.`);
    return;
  }
  ignoreList.add(lower);
  saveIgnoreList();
  refreshIgnoreStatus();
  showToast(`Ignoruješ ${username}.`);
}

function removeIgnoredUser(username) {
  if (!username) return false;
  const lower = normalizeName(username);
  if (!ignoreList.has(lower)) {
    return false;
  }
  ignoreList.delete(lower);
  saveIgnoreList();
  refreshIgnoreStatus();
  return true;
}

function isIgnored(username) {
  return ignoreList.has(normalizeName(username));
}

function escapeHtml(s) {
  return (s || '').toString().replace(/[&<>\"]/g, (c) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;'
  }[c]));
}

function normalizeRoomName(value) {
  return (value || '').toString().trim().replace(/\s+/g, ' ').slice(0, 40) || 'Spoločná';
}

function saveRoomList() {
  if (!roomsList) return;
  const roomNames = Array.from(roomsList.querySelectorAll('.room-item'))
    .map((roomEl) => normalizeRoomName(roomEl.dataset.roomName || roomEl.textContent.replace('✕', '')))
    .filter((name) => name && name !== 'Spoločná');
  localStorage.setItem('chatRoomNamesV1', JSON.stringify(Array.from(new Set(roomNames))));
}

function updateRoomHighlight() {
  if (!roomsList) return;
  roomsList.querySelectorAll('.room-item').forEach((roomEl) => {
    const roomName = normalizeRoomName(roomEl.dataset.roomName || roomEl.textContent.replace('✕', ''));
    roomEl.classList.toggle('active', roomName === currentRoom);
  });
}

function formatNewsDate(value) {
  const date = value ? new Date(value) : new Date();
  return Number.isNaN(date.getTime()) ? '' : date.toLocaleDateString('sk-SK', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });
}

function saveNewsHistoryEntries() {
  localStorage.setItem(newsHistoryStorageKey, JSON.stringify(newsHistoryEntries));
}

function renderNewsHistory() {
  if (!newsHistoryList) return;
  const sortedEntries = [...newsHistoryEntries].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
  newsHistoryList.innerHTML = '';
  if (!sortedEntries.length) {
    const emptyItem = document.createElement('li');
    emptyItem.textContent = 'Zatiaľ žiadne novinky.';
    newsHistoryList.appendChild(emptyItem);
    return;
  }
  sortedEntries.forEach((entry) => {
    const item = document.createElement('li');
    const title = entry.title ? `<strong>${escapeHtml(entry.title)}</strong>` : '';
    const dateText = entry.createdAt ? `<strong>${escapeHtml(formatNewsDate(entry.createdAt))}</strong>` : '';
    item.innerHTML = `${dateText ? `${dateText} – ` : ''}${title ? `${title}: ` : ''}${escapeHtml(entry.body || '')}`;
    newsHistoryList.appendChild(item);
  });
}

function addNewsHistoryEntry(title, body, createdAt = new Date().toISOString()) {
  newsHistoryEntries.push({ title, body, createdAt });
  saveNewsHistoryEntries();
  renderNewsHistory();
}

function renderVisibleMessages() {
  messagesDiv.innerHTML = '';
  publicMessageHistory.forEach((message) => {
    addMessage(message);
  });
  messagesDiv.scrollTop = messagesDiv.scrollHeight;
}

function storePublicMessage(message) {
  if (!message || message.system || message.private) return;
  const incomingId = message.id != null ? String(message.id) : null;
  if (!incomingId) {
    publicMessageHistory.push(message);
    return;
  }
  const existingIndex = publicMessageHistory.findIndex((item) => String(item.id) === incomingId);
  if (existingIndex >= 0) {
    publicMessageHistory[existingIndex] = message;
    return;
  }
  publicMessageHistory.push(message);
}

function clearReplyTarget() {
  replyTarget = null;
  if (replyPreview) replyPreview.style.display = 'none';
  if (replyPreviewAuthor) replyPreviewAuthor.textContent = '';
  if (replyPreviewText) replyPreviewText.textContent = '';
}

function setReplyTarget(message) {
  if (!message || message.id == null) return;
  if (message.private && message.replyTargetId && String(message.replyTargetId) !== String(privateTargetId || '')) {
    setPrivateTarget(message.replyTargetId, message.replyTargetName || message.username, message.replyTargetName === 'Chat');
  }
  replyTarget = {
    id: String(message.id),
    username: String(message.username || 'Neznámy autor'),
    text: String(message.text || ''),
    isPrivate: Boolean(message.private),
    room: normalizeRoomName(message.room || currentRoom),
    conversationId: message.private ? String(message.replyTargetId || privateTargetId || '') : ''
  };
  if (replyPreviewAuthor) replyPreviewAuthor.textContent = replyTarget.username;
  if (replyPreviewText) {
    const preview = replyTarget.text.replace(/\s+/g, ' ').trim();
    replyPreviewText.textContent = preview.length > 140 ? `${preview.slice(0, 137)}...` : preview;
  }
  if (replyPreview) replyPreview.style.display = 'flex';
  messageInput?.focus();
}

function getReplyReference() {
  if (!replyTarget) return undefined;
  return {
    id: replyTarget.id,
    username: replyTarget.username,
    text: replyTarget.text.slice(0, 280),
    private: replyTarget.isPrivate
  };
}

function scrollToRepliedMessage(reply) {
  if (!reply || reply.unavailable) {
    showToast('Pôvodná správa už nie je dostupná.');
    return;
  }
  const original = Array.from(messagesDiv.querySelectorAll('.msg[data-message-id]')).find((message) => (
    message.dataset.messageId === String(reply.id)
    && message.dataset.messagePrivate === String(Boolean(reply.private))
  ));
  if (!original) {
    showToast('Pôvodná správa už nie je dostupná v tomto zobrazení.');
    return;
  }
  original.scrollIntoView({ behavior: 'smooth', block: 'center' });
  original.classList.add('reply-target-highlight');
  setTimeout(() => original.classList.remove('reply-target-highlight'), 1400);
}

function setActiveRoom(roomName, options = {}) {
  const nextRoom = normalizeRoomName(roomName);
  if (replyTarget && !replyTarget.isPrivate && replyTarget.room !== nextRoom) clearReplyTarget();
  const roomChanged = nextRoom !== currentRoom;
  currentRoom = nextRoom;
  localStorage.setItem('chatCurrentRoom', currentRoom);
  if (roomChanged && socket.connected) socket.emit('room:enter', { room: currentRoom });
  updateRoomHighlight();
  renderVisibleMessages();
  if (!options.silent) {
    showToast(`Vstúpil si do miestnosti ${currentRoom}.`);
  }
}

function reportMessageToAdmin(message) {
  if (!message || message.private || !message.username || !socket) {
    return;
  }

  socket.emit('report-message', {
    username: message.username,
    text: message.text,
    room: message.room || currentRoom || 'Spoločná',
    reporter: currentUsername || 'Anon',
    messageId: message.id || null,
    timestamp: message.timestamp || new Date().toISOString()
  });
}

function reportUserToAdmin(username) {
  const target = String(username || '').trim();
  if (!target || target === currentUsername || !socket) {
    return;
  }

  socket.emit('report-message', {
    username: target,
    text: `Používateľ ${currentUsername} nahlásil používateľa ${target} z užívateľského zoznamu.`,
    room: currentRoom || 'Spoločná',
    reporter: currentUsername || 'Anon',
    messageId: null,
    timestamp: new Date().toISOString()
  });
  showToast(`Nahlásenie pre ${target} bolo odoslané správcovi.`);
}

function addMessage(m) {
  if (!m.system) {
    try {
      const msgTime = new Date(m.timestamp || Date.now()).getTime();
      if (lastClearTime && msgTime <= lastClearTime) {
        return;
      }
    } catch (e) {
      // if timestamp parsing fails, don't block the message
    }
  }
  if (m.system) {
    const d = document.createElement('div');
    d.className = 'system-msg';
    d.textContent = m.text;
    messagesDiv.appendChild(d);
    messagesDiv.scrollTop = messagesDiv.scrollHeight;
    return;
  }

  if (m.username && isIgnored(m.username) && !m.private) {
    return;
  }

  if (!m.private) {
    const messageRoom = normalizeRoomName(m.room || 'Spoločná');
    if (messageRoom !== currentRoom) {
      return;
    }
  }

  const d = document.createElement('div');
  d.className = 'msg' + (m.username === currentUsername ? ' me' : '') + (m.private ? ' private' : '');
  const bubble = document.createElement('div');
  bubble.className = 'bubble' + (m.private ? ' private' : '');
  const privateLabel = m.private
    ? `<div class="private-label">${m.self ? `Súkromné → ${escapeHtml(m.toUsername || '')}` : 'Súkromné'}</div>`
    : '';
  bubble.innerHTML = `
    <div class="from"><strong>${escapeHtml(m.username)}</strong></div>
    ${privateLabel}
    <div class="text">${escapeHtml(m.text)}</div>
  `;

  if (m.replyTo && typeof m.replyTo === 'object') {
    const quote = document.createElement('button');
    quote.type = 'button';
    quote.className = `reply-quote${m.replyTo.unavailable ? ' unavailable' : ''}`;
    quote.setAttribute('aria-label', `Citovaná správa od ${String(m.replyTo.username || 'Neznámy autor')}`);
    const quoteAuthor = document.createElement('strong');
    quoteAuthor.textContent = String(m.replyTo.username || 'Neznámy autor');
    const quoteText = document.createElement('span');
    quoteText.textContent = String(m.replyTo.text || 'Pôvodná správa už nie je dostupná.');
    quote.append(quoteAuthor, quoteText);
    quote.addEventListener('click', () => scrollToRepliedMessage(m.replyTo));
    bubble.insertBefore(quote, bubble.querySelector('.text'));
  }

  const meta = document.createElement('div');
  meta.className = 'meta';
  meta.textContent = new Date(m.timestamp || Date.now()).toLocaleString();
  bubble.appendChild(meta);

  if (!m.private || m.id != null) {
    const reactionRow = buildReactionRow(m.id, m.reactions || {});
    bubble.appendChild(reactionRow);
  }

  if (m.id != null) {
    const actions = document.createElement('div');
    actions.className = 'bubble-actions';
    const addAction = (className, icon, label, onClick) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = `message-action ${className}`;
      button.textContent = icon;
      button.title = label;
      button.setAttribute('aria-label', label);
      button.addEventListener('click', onClick);
      actions.appendChild(button);
    };
    addAction('delete-button', '🗑', 'Zahodiť správu', () => {
      if (!window.confirm('Zahodiť túto správu?')) return;
      if (m.private) d.remove();
      else socket.emit('delete-message', { messageId: m.id });
    });
    addAction('reply-button', '↩', 'Odpovedať', () => setReplyTarget(m));
    if (m.private && !m.self && m.username !== 'Chat') {
      addAction('report-button', '⚑', 'Nahlásiť správcovi', () => {
        if (!window.confirm('Nahlásiť túto súkromnú správu? Správca a moderátori uvidia jej text.')) return;
        socket.emit('report-message', { private: true, messageId: m.id });
      });
    }
    addAction('add-reaction-button', '+', 'Pridať reakciu', () => d.classList.toggle('picking'));
    bubble.appendChild(actions);
    d.tabIndex = 0;
    d.addEventListener('mouseleave', () => d.classList.remove('picking'));
  }

  d.appendChild(bubble);
  if (m.id) {
    d.dataset.messageId = String(m.id);
  }
  d.dataset.messagePrivate = String(Boolean(m.private));
  messagesDiv.appendChild(d);
  messagesDiv.scrollTop = messagesDiv.scrollHeight;
}

function buildReactionRow(messageId, reactions) {
  const row = document.createElement('div');
  row.className = 'reaction-row';
  row.dataset.messageId = String(messageId);

  reactionSet.forEach((emoji) => {
    const usersForEmoji = Array.isArray(reactions[emoji]) ? reactions[emoji] : [];
    const count = usersForEmoji.length;
    const active = usersForEmoji.includes(currentUsername);
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `reaction-btn${active ? ' active' : ''}${count ? '' : ' unused'}`;
    button.dataset.emoji = emoji;
    button.dataset.messageId = String(messageId);
    button.textContent = count > 0 ? `${emoji} ${count}` : emoji;
    row.appendChild(button);
  });

  return row;
}

function updateReactionRow(messageId, reactions, isPrivate) {
  const selector = `.msg[data-message-id="${messageId}"][data-message-private="${Boolean(isPrivate)}"] .reaction-row`;
  messagesDiv.querySelectorAll(selector).forEach((container) => {
    container.replaceWith(buildReactionRow(messageId, reactions || {}));
  });
}

function normalizeModerationName(value) {
  return (value || '').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

function refreshMyPoints() {
  const pointsEl = document.getElementById('my-points');
  if (pointsEl) {
    pointsEl.textContent = '0';
  }
  return 0;
}

function isCurrentUserAdmin() {
  return getCurrentRoleName() === 'owner';
}

function isCurrentUserModerator() {
  return getCurrentRoleName() === 'moderator';
}

function updateAdminPanel(users) {
  const panel = document.getElementById('admin-portal');
  const list = document.getElementById('admin-portal-list');
  const count = document.getElementById('admin-portal-count');
  const title = document.getElementById('admin-portal-title');
  const badge = document.getElementById('admin-portal-role');
  if (!panel || !list || !count || !title || !badge) return;

  const currentIsAdmin = isCurrentUserAdmin();
  const currentIsModerator = isCurrentUserModerator();
  const canModerate = currentIsAdmin || currentIsModerator;
  panel.style.display = canModerate ? 'block' : 'none';
  if (!canModerate) return;

  title.textContent = 'Moderácia';
  badge.textContent = currentIsAdmin ? 'Správca celého chatu' : 'moderátor';
  count.textContent = String(Array.isArray(users) ? users.length : 0);
  list.innerHTML = '';

  users.forEach((user) => {
    const row = document.createElement('div');
    row.className = 'admin-portal-user';

    const name = document.createElement('span');
    name.className = 'admin-portal-user-name';
    name.textContent = user.username;

    const badgeItem = document.createElement('span');
    badgeItem.className = 'admin-user-badge';
    badgeItem.textContent = user.role === 'admin' ? 'Správca celého chatu' : (user.role === 'moderator' ? 'moderátor' : 'user');

    const actions = document.createElement('div');
    actions.className = 'admin-portal-actions';

    const kickBtn = document.createElement('button');
    kickBtn.type = 'button';
    kickBtn.className = 'admin-action-btn kick';
    kickBtn.textContent = 'Kick';
    kickBtn.disabled = user.username === currentUsername || user.role === 'admin' || (currentIsModerator && user.role === 'moderator');
    kickBtn.addEventListener('click', () => {
      socket.emit('command', { type: 'kick', target: user.username, from: currentUsername });
    });

    const banBtn = document.createElement('button');
    banBtn.type = 'button';
    banBtn.className = 'admin-action-btn ban';
    banBtn.textContent = 'Ban 24h';
    banBtn.disabled = user.username === currentUsername || user.role === 'admin' || (currentIsModerator && user.role === 'moderator');
    banBtn.addEventListener('click', () => {
      socket.emit('command', { type: 'ban', target: user.username, hours: 24, from: currentUsername });
    });

    actions.appendChild(kickBtn);
    actions.appendChild(banBtn);
    row.appendChild(name);
    row.appendChild(badgeItem);
    row.appendChild(actions);
    list.appendChild(row);
  });
}

function updateUserList(users) {
  if (activeUsersCount) {
    activeUsersCount.textContent = users.length;
  }
  if (currentUsernameDisplay) {
    currentUsernameDisplay.textContent = currentUsername;
  }
  if (typeof refreshMyPoints === 'function') {
    refreshMyPoints();
  }
  refreshIgnoreStatus();
  updateAdminPanel(users);
  if (!usersList) return;
  usersList.innerHTML = '';
  users.forEach((user) => {
    const li = document.createElement('li');
    const name = user.username;
    const roleSuffix = user.role === 'owner'
      ? ' [Správca celého chatu]'
      : (user.role === 'moderator' ? ' [moderator 🛡]' : (user.role === 'tester' ? ' [tester]' : ''));
    const cupSuffix = Number(user.goldCups) > 0 ? ` 🏆 ${user.goldCups}` : '';
    const identity = document.createElement('span');
    identity.className = 'room-user-identity';
    const avatar = document.createElement(user.avatarDataUrl ? 'img' : 'span');
    avatar.className = user.avatarDataUrl ? 'room-user-avatar' : 'room-user-avatar-fallback';
    if (user.avatarDataUrl) {
      avatar.src = user.avatarDataUrl;
      avatar.alt = '';
      avatar.setAttribute('aria-hidden', 'true');
      avatar.loading = 'lazy';
    } else {
      avatar.textContent = Array.from(name || '?')[0].toUpperCase();
      avatar.setAttribute('aria-hidden', 'true');
    }
    const nameSpan = document.createElement('span');
    nameSpan.className = 'room-user-name';
    nameSpan.textContent = `${name}${roleSuffix}${cupSuffix}${window.partyBadge?.(name) || ''}`;
    if (Number(user.goldCups) > 0) nameSpan.title = `Zlaté poháre: ${user.goldCups}`;
    const onlineDot = document.createElement('span');
    onlineDot.className = `online-dot${typingUsers.has(name) ? ' typing' : ''}`;
    onlineDot.dataset.name = name;
    onlineDot.title = 'Online';
    const label = document.createElement('span');
    label.className = 'room-user-label';
    label.appendChild(nameSpan);
    if (name !== 'Chat') {
      const diamondsLine = document.createElement('small');
      diamondsLine.textContent = `💎 ${Number(user.diamonds) || 0}`;
      label.appendChild(diamondsLine);
    }
    identity.append(avatar, onlineDot, label);
    li.appendChild(identity);

    if (user.username === currentUsername) {
      li.style.fontWeight = '700';
      li.style.cursor = 'default';
    } else {
      const friendBtn = document.createElement('button');
      friendBtn.type = 'button';
      friendBtn.className = `friend-envelope${isFriend(name) ? ' active' : ''}`;
      friendBtn.title = isFriend(name) ? 'Odobrať z priateľov' : 'Pridať do priateľov';
      friendBtn.textContent = '✉';
      friendBtn.addEventListener('click', (event) => {
        event.stopPropagation();
        const added = toggleFriend(name);
        friendBtn.classList.toggle('active', added);
        friendBtn.title = added ? 'Odobrať z priateľov' : 'Pridať do priateľov';
        addMessage({
          system: true,
          text: added
            ? `✉ Pridal si ${name} medzi priateľov.`
            : `✉ Odobral si ${name} z priateľov.`,
          timestamp: new Date().toISOString()
        });
      });

      li.appendChild(friendBtn);

      const reportUserBtn = document.createElement('button');
      reportUserBtn.type = 'button';
      reportUserBtn.className = 'report-user-btn';
      reportUserBtn.title = `Nahlásiť správcovi ${name}`;
      reportUserBtn.textContent = 'Nahlásiť správcovi';
      reportUserBtn.addEventListener('click', (event) => {
        event.stopPropagation();
        reportUserToAdmin(name);
      });
      li.appendChild(reportUserBtn);

      if (name === 'Chat') {
        const robotBtn = document.createElement('button');
        robotBtn.type = 'button';
        robotBtn.className = 'friend-envelope robot-call-btn';
        robotBtn.title = 'Osloviť Chat';
        robotBtn.textContent = 'Osloviť';
        robotBtn.addEventListener('click', (event) => {
          event.stopPropagation();
          activateRobotConversation(user);
        });
        li.appendChild(robotBtn);
      }

      li.dataset.id = user.id;
      li.dataset.name = user.username;
      li.addEventListener('click', () => {
        if (name === 'Chat') return;
        messageInput.value = `@${user.username} `;
        messageInput.focus();
        showToast(`Adresuješ: ${user.username}`);
      });
      li.addEventListener('dblclick', () => {
        if (name === 'Chat') {
          activateRobotConversation(user);
          return;
        }
        setPrivateTarget(user.id, user.username);
      });
    }
    usersList.appendChild(li);
  });

  // Aktualizuj call zoznam
  const callUsersList = document.getElementById('call-users-list');
  const callHint = document.getElementById('call-hint');
  if (callUsersList) {
    const others = users.filter(u => u.username !== currentUsername);
    callUsersList.innerHTML = '';
    if (others.length === 0) {
      if (callHint) callHint.style.display = '';
    } else {
      if (callHint) callHint.style.display = 'none';
      others.forEach(u => {
        const li = document.createElement('li');
        li.className = 'call-user-item';
        const nameSpan = document.createElement('span');
        nameSpan.textContent = u.username;
        li.appendChild(nameSpan);
        callUsersList.appendChild(li);
      });
    }
  }
}

function notifyFriendOnlineStatus(users) {
  const currentlyOnlineFriends = new Set();

  users.forEach((user) => {
    if (user.username === currentUsername) return;
    if (isFriend(user.username)) {
      const key = normalizeName(user.username);
      currentlyOnlineFriends.add(key);
      if (!onlineFriends.has(key)) {
        const now = new Date();
        addMessage({
          system: true,
          text: `✉ Tvoj priateľ ${user.username} je na chate. ${now.toLocaleString()} | Tvoj Čavko chat`,
          timestamp: now.toISOString()
        });
      }
    }
  });

  onlineFriends.clear();
  currentlyOnlineFriends.forEach((key) => onlineFriends.add(key));
}

function initiateCall(targetId, targetUsername) {
  if (!targetId || !targetUsername) return;
  const username = String(targetUsername).trim();
  setPrivateTarget(targetId, username);
}

// The server enforces the same rule; this only explains it before the person starts writing.
function privateMessageBlock(target) {
  if (!target || target.username === 'Chat') return '';
  const me = activeUsers.find((user) => user.username === currentUsername);
  if (!me || !me.role) return 'Súkromné správy môžu posielať iba registrovaní používatelia.';
  if (!target.role) return `${target.username} je hosť bez účtu, súkromnú správu mu poslať nemôžeš.`;
  return '';
}

function setPrivateTarget(id, username, allowRobotActivation = false) {
  const isRobotTarget = String(username || '').trim() === 'Chat';
  const block = privateMessageBlock(activeUsers.find((user) => user.id === id));
  if (block) {
    showToast(block);
    return;
  }
  if (isRobotTarget) {
    robotConversationEnabled = allowRobotActivation;
    if (!allowRobotActivation) {
      showToast('Klikni na tlačidlo Osloviť pri Chate a potom môžeš začať rozhovor.');
      return;
    }
  } else {
    robotConversationEnabled = false;
  }

  if (replyTarget?.isPrivate && replyTarget.conversationId && replyTarget.conversationId !== String(id)) {
    clearReplyTarget();
  }

  privateTargetId = id;
  privateTargetName = username;
  if (privateStatus && privateTargetNameDisplay) {
    privateTargetNameDisplay.textContent = privateTargetName;
    privateStatus.style.display = 'block';
  }
  if (privateThreadHeader && privateThreadName && privateThreadAvatar) {
    privateThreadName.textContent = privateTargetName;
    privateThreadAvatar.textContent = (privateTargetName || 'U').charAt(0).toUpperCase();
    privateThreadHeader.style.display = 'flex';
  }
  const message = privateTargetName && privateTargetName.toLowerCase() === 'chat'
    ? 'Chat je pripravený na rozhovor. Napíš mu správu.'
    : `Odkazovač aktivovaný: súkromná správa pre ${privateTargetName}`;
  showToast(message);
  messageInput.focus();
}

function activateRobotConversation(user) {
  if (!user || !user.id || user.username !== 'Chat') return;
  setPrivateTarget(user.id, user.username, true);
}

function clearPrivateTarget() {
  if (replyTarget?.isPrivate) clearReplyTarget();
  privateTargetId = null;
  privateTargetName = null;
  robotConversationEnabled = false;
  refreshPrivateStatus();
}

function refreshPrivateStatus() {
  if (!privateStatus || !privateTargetNameDisplay) return;
  if (privateTargetName) {
    privateTargetNameDisplay.textContent = privateTargetName;
    privateStatus.style.display = 'block';
    if (privateThreadHeader && privateThreadName && privateThreadAvatar) {
      privateThreadName.textContent = privateTargetName;
      privateThreadAvatar.textContent = privateTargetName.charAt(0).toUpperCase();
      privateThreadHeader.style.display = 'flex';
    }
    return;
  }
  if (autoPrivateEnabled && autoPrivateTargetName) {
    privateTargetNameDisplay.textContent = `${autoPrivateTargetName} (AUTO)`;
    privateStatus.style.display = 'block';
    if (privateThreadHeader && privateThreadName && privateThreadAvatar) {
      privateThreadName.textContent = autoPrivateTargetName;
      privateThreadAvatar.textContent = autoPrivateTargetName.charAt(0).toUpperCase();
      privateThreadHeader.style.display = 'flex';
    }
    return;
  }
  privateStatus.style.display = 'none';
  if (privateThreadHeader) {
    privateThreadHeader.style.display = 'none';
  }
}

function openSendSettings() {
  if (!sendSettingsModal || !sendSettingsTarget || !sendSettingsPrivateToggle) return;
  sendSettingsTarget.innerHTML = '';
  const others = activeUsers.filter((u) => u.username !== currentUsername);
  if (!others.length) {
    const opt = document.createElement('option');
    opt.value = '';
    opt.textContent = 'Nikto iný nie je online';
    sendSettingsTarget.appendChild(opt);
    sendSettingsTarget.disabled = true;
  } else {
    sendSettingsTarget.disabled = false;
    others.forEach((u) => {
      const opt = document.createElement('option');
      opt.value = u.username;
      opt.textContent = u.username;
      sendSettingsTarget.appendChild(opt);
    });
    const exists = others.some((u) => u.username.toLowerCase() === autoPrivateTargetName.toLowerCase());
    sendSettingsTarget.value = exists ? autoPrivateTargetName : others[0].username;
  }
  sendSettingsPrivateToggle.checked = autoPrivateEnabled;
  sendSettingsModal.style.display = 'flex';
}

function saveSendSettings() {
  if (!sendSettingsPrivateToggle || !sendSettingsTarget) return;
  autoPrivateEnabled = !!sendSettingsPrivateToggle.checked;
  autoPrivateTargetName = sendSettingsTarget.value || '';
  localStorage.setItem('autoPrivateEnabled', autoPrivateEnabled ? 'true' : 'false');
  localStorage.setItem('autoPrivateTargetName', autoPrivateTargetName);
  refreshPrivateStatus();
  showToast(autoPrivateEnabled && autoPrivateTargetName
    ? `Súkromné odosielanie je zapnuté pre ${autoPrivateTargetName}.`
    : 'Súkromné odosielanie je vypnuté.');
  if (sendSettingsModal) sendSettingsModal.style.display = 'none';
}

function canCreateRoom() {
  const storedUser = localStorage.getItem('chatUsername')?.trim();
  const registered = localStorage.getItem('chatRegistered') === 'true';
  const isAdmin = ['admin', 'administrator', 'spravca', 'správca'].includes((storedUser || '').toLowerCase());
  return !!storedUser || registered || isAdmin;
}

function canManageRooms() {
  const storedUser = localStorage.getItem('chatUsername')?.trim();
  const normalized = (storedUser || currentUsername || '').toLowerCase();
  return ['admin', 'administrator', 'spravca', 'správca'].includes(normalized);
}

function updateCreateRoomControl() {
  const allowed = canCreateRoom();
  if (createRoomInput) {
    createRoomInput.disabled = !allowed;
    createRoomInput.placeholder = allowed
      ? 'Napíš názov novej miestnosti...' 
      : 'Iba registrovaný a admin môže vytvoriť';
  }
  if (createRoomBtn) {
    createRoomBtn.disabled = !allowed;
  }
}

function addRoomToList(name, options = {}) {
  if (!roomsList || !name) return;
  const roomName = normalizeRoomName(name);
  const existing = Array.from(roomsList.querySelectorAll('.room-item')).find(
    (roomEl) => normalizeRoomName(roomEl.dataset.roomName || roomEl.textContent.replace('✕', '')) === roomName
  );
  if (existing) {
    existing.dataset.roomName = roomName;
    return existing;
  }
  const roomItem = document.createElement('div');
  roomItem.className = 'room-item';
  roomItem.dataset.roomName = roomName;
  roomItem.textContent = `${roomName} (0)`;
  const del = document.createElement('button');
  del.className = 'room-delete';
  del.setAttribute('title', 'Zmazať miestnosť');
  del.textContent = '✕';
  roomItem.appendChild(del);
  roomsList.appendChild(roomItem);
  if (options.activate) {
    setActiveRoom(roomName, { silent: true });
  } else {
    updateRoomHighlight();
  }
  if (options.persist !== false) {
    saveRoomList();
  }
  return roomItem;
}

// Handle delete clicks (delegation)
let roomNoticeTimer;
roomsList?.addEventListener('click', (e) => {
  const btn = e.target.closest('.room-delete');
  const roomEl = e.target.closest('.room-item');
  if (!roomEl) return;
  if (btn) {
    const isPermanent = roomEl.getAttribute('data-permanent') === 'true';
    if (isPermanent) {
      const notice = document.getElementById('room-delete-notice');
      notice.hidden = false;
      clearTimeout(roomNoticeTimer);
      roomNoticeTimer = setTimeout(() => { notice.hidden = true; }, 4000);
      return;
    }
    const removedRoom = normalizeRoomName(roomEl.dataset.roomName || roomEl.textContent.replace('✕', ''));
    roomEl.remove();
    saveRoomList();
    if (removedRoom === currentRoom) {
      setActiveRoom('Spoločná', { silent: true });
    }
    showToast('Miestnosť zmazaná.');
    return;
  }

  const selectedRoom = normalizeRoomName(roomEl.dataset.roomName || roomEl.textContent.replace('✕', ''));
  if (selectedRoom) {
    setActiveRoom(selectedRoom);
  }
});

function insertEmoji(emoji) {
  if (!messageInput) return;
  const start = messageInput.selectionStart ?? messageInput.value.length;
  const end = messageInput.selectionEnd ?? messageInput.value.length;
  const value = messageInput.value;
  messageInput.value = `${value.slice(0, start)}${emoji}${value.slice(end)}`;
  const pos = start + emoji.length;
  messageInput.focus();
  messageInput.setSelectionRange(pos, pos);
}

function initEmojiLine() {
  if (!emojiLine) return;
  emojiLine.innerHTML = '';
  emojiSet.forEach((emoji) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'emoji-btn';
    btn.textContent = emoji;
    btn.setAttribute('aria-label', `Vložiť ${emoji}`);
    btn.addEventListener('click', () => insertEmoji(emoji));
    emojiLine.appendChild(btn);
  });
}

emojiToggleButton?.addEventListener('click', () => {
  if (!emojiLine) return;
  emojiLine.hidden = !emojiLine.hidden;
  emojiToggleButton.setAttribute('aria-expanded', String(!emojiLine.hidden));
});


function sendJoin() {
  currentUsername = localStorage.getItem('chatUsername')?.trim() || '';
  if (!localStorage.getItem('chatAuthToken') || !currentUsername) {
    window.location.replace('/');
    return;
  }
  if (currentUsernameDisplay) {
    currentUsernameDisplay.textContent = currentUsername;
  }
  updateCreateRoomControl();
  updateModerationAccess();
  socket.emit('join', { username: currentUsername, room: currentRoom });
  claimSharedProfile(currentUsername);
  shareProfileAvatarAfterJoin();
  socket.emit('moderation-center:request');
}

function publishProfileAvatar(avatarDataUrl) {
  socket.emit('profile:avatar:update', { avatarDataUrl }, (result) => {
    if (result && !result.ok) showToast('Profilovú fotku sa nepodarilo zdieľať.');
  });
}

function shareProfileAvatarAfterJoin() {
  const profile = loadProfileData();
  publishProfileAvatar(profile.avatarDataUrl || '');
}

function showRandomConversationTopic() {
  const topics = [
    '💬 Téma na rozhovor: Aký film by si si dnes pozrel znova?',
    '💬 Téma na rozhovor: Čo by si vymenil za lepšie v tejto komunite?',
    '💬 Téma na rozhovor: Aký je tvoj najlepší tip na relax po dni?',
    '💬 Téma na rozhovor: Čo ťa v poslednom čase najviac zaujalo?',
    '💬 Téma na rozhovor: Ktorý zvyk máš a nikto iný nepochopí?',
    '💬 Téma na rozhovor: Aký je tvoj najlepší spôsob, ako si oddýchnuť?',
    '💬 Téma na rozhovor: Ktoré miesto by si chcel navštíviť raz v živote?',
    '💬 Téma na rozhovor: Čo by si dal na večeru s kamarátmi?' 
  ];
  const pick = topics[Math.floor(Math.random() * topics.length)];
  addMessage({ system: true, text: pick, timestamp: new Date().toISOString() });
}

socket.on('connect', () => {
  initEmojiLine();
  const savedRooms = JSON.parse(localStorage.getItem('chatRoomNamesV1') || '[]');
  savedRooms.forEach((roomName) => addRoomToList(roomName, { persist: false }));
  if (currentRoom !== 'Spoločná' && !Array.from(roomsList?.querySelectorAll('.room-item') || []).some((roomEl) => normalizeRoomName(roomEl.dataset.roomName || roomEl.textContent.replace('✕', '')) === currentRoom)) {
    addRoomToList(currentRoom, { persist: false });
  }
  updateRoomHighlight();
  const joinPrompt = 'Ak chceš dostávať upozornenie o návštevách, napíš HISTÓRIA ÁNO. Ak ho nechceš, napíš HISTÓRIA NIE.';
  addMessage({ system: true, text: joinPrompt, timestamp: new Date().toISOString() });
  showRandomConversationTopic();
  sendJoin();
  if (!loadProfileData().avatarDataUrl && claimPhotoPrompt(currentUsername)) {
    openProfilePhotoPrompt();
  }
  applyMessengerMode();
  lastSpokenAt = Date.now();
});

setInterval(checkInactivityLogout, 60 * 1000);

socket.on('load-messages', (msgs) => {
  publicMessageHistory = Array.isArray(msgs) ? msgs.filter((msg) => !msg.private && !msg.system) : [];
  renderVisibleMessages();
});

socket.on('receive-message', (m) => {
  storePublicMessage(m);
  const visibleRoom = normalizeRoomName(m && m.room ? m.room : 'Spoločná');
  const isVisible = !m || m.private || m.system || visibleRoom === currentRoom;
  if (isVisible) {
    if (m && !m.private && !m.system && String(m.username || '').trim() !== String(currentUsername || '').trim()) {
      playIncomingChatSound();
    }
    addMessage(m);
  }
});

socket.on('clear-chat', (payload) => {
  lastClearTime = Date.now();
  localStorage.setItem('chatClearAt', String(lastClearTime));
  publicMessageHistory = [];
  messagesDiv.innerHTML = '';
  if (payload && payload.byUsername) {
    showToast(`Chat bol vymazaný pre všetkých používateľov ${payload.byUsername}.`);
  } else {
    showToast('Chat bol vymazaný pre všetkých.');
  }
});

socket.on('system-message', (msg) => {
  const rawText = String(msg || '').trim();
  const nowLabel = new Date().toLocaleTimeString('sk-SK', {
    hour: '2-digit',
    minute: '2-digit'
  });
  const cleanedText = rawText
    .replace(/\s*\(.*?\)\s*$/, '')
    .replace(/\s*\d{1,2}:\d{2}\s*$/, '')
    .trim();
  const displayText = cleanedText ? `${cleanedText} ${nowLabel}`.trim() : `Systém ${nowLabel}`;
  const isBanWarning = /zabanovan|banovan|bol si zabanovan|si zabanovan|vyhodený na 24 hodín|vyhodil/i.test(rawText);
  if (isBanWarning) {
    playBanAlarm();
    showToast(cleanedText || 'Bol si zabanovaný.');
  }
  addMessage({ system: true, text: displayText, timestamp: new Date().toISOString() });
});

socket.on('ban-screen', (data) => {
  showBanOverlay({ ...(data || {}), mode: 'ban' });
});

socket.on('kick-screen', (data) => {
  showBanOverlay({ ...(data || {}), mode: 'kick' });
});

socket.on('quiz:invite', addQuizJoinInviteMessage);

socket.on('quiz:invite-expired', ({ id } = {}) => {
  const invite = Array.from(messagesDiv?.querySelectorAll('.system-quiz-invite') || [])
    .find((element) => element.dataset.inviteId === String(id || ''));
  invite?.remove();
});

socket.on('tic-tac-toe:state', renderTicTacToeState);

socket.on('tic-tac-toe:invitation', ({ token, from, gameName } = {}) => {
  if (!token || !window.confirm(`${from || 'Používateľ'} ťa pozýva zahrať si ${gameName || 'hru'}. Prijať pozvánku?`)) return;
  socket.emit('tic-tac-toe:join', { token }, (result) => {
    if (!result || !result.ok) showToast((result && result.message) || 'Pozvánka už nie je platná.');
  });
});

socket.on('quiz:daily-start', ({ dailyKey } = {}) => {
  if (!dailyKey || localStorage.getItem(DAILY_AUTO_QUIZ_STARTED_KEY) === dailyKey) return;
  localStorage.setItem(DAILY_AUTO_QUIZ_STARTED_KEY, dailyKey);
  addMessage({ system: true, text: 'Denný kvíz s 25 otázkami sa začína o chvíľu!', timestamp: new Date().toISOString() });
  startCountdown(10, {
    headline: 'Denný kvíz sa začína',
    finishText: 'Štart!',
    onFinish: () => showQuizRound(dailyQuizQuestions, 25, 'Denný kvíz')
  });
});

const YEAR_QUIZ_START = Date.parse('2026-12-31T18:10:00+01:00');
const YEAR_QUIZ_UNTIL = YEAR_QUIZ_START + 15 * 60 * 1000;
const YEAR_QUIZ_KEY = 'chatYearQuiz2026';
const yearQuizQuestions = [
  { category: 'Začiatky', question: 'V ktorom mesiaci roku 2026 vznikol tento chat?', answer: 'máj', altAnswers: ['5', 'v máji'] },
  { category: 'Začiatky', question: 'Ako sa chat volal, kým sa nepremenoval na Čavko chat?', answer: 'Oddych chat', altAnswers: ['Oddych'] },
  { category: 'Novinky', question: 'Na akej doméne dnes beží Čavko chat?', answer: 'cavko.sk' },
  { category: 'Novinky', question: 'Ako sa volá funkcia, cez ktorú posíelaš odkazy?', answer: 'Odkazovač' },
  { category: 'Novinky', question: 'Ako sa volá chatbot v Čavko chate?', answer: 'Chat' },
  { category: 'Prihlasovanie', question: 'Účtom ktorej firmy pribudlo možnosť prihlásenia?', answer: 'Google' },
  { category: 'Hry', question: 'Aký zlatý predmet získaš za 7 dní po sebe?', answer: 'pohár', altAnswers: ['zlatý pohár'] },
  { category: 'Hry', question: 'Koľko políčok na šírku majú piškvorky v chate?', answer: '10', altAnswers: ['desať'] },
  { category: 'Moderácia', question: 'Ktorá rola dostala pri mene štít?', answer: 'moderátor' },
  { category: 'Galéria', question: 'V ktorom mesiaci pribudla do chatu galéria?', answer: 'december', altAnswers: ['12', 'v decembri'] },
  { category: 'Začiatky', question: 'Aká bola farba chatu pred tým, ako sa v máji zmenila na oranžovú?', answer: 'zelená' },
  { category: 'Začiatky', question: 'Akými znakmi začal chat v máji nahrádzať nadávky?', answer: 'mriežky', altAnswers: ['mriežkami', 'hashtag', 'hashtagy', 'hashtagmi'] },
  { category: 'Začiatky', question: 'Aké slovo v júni blikalo v hlavičke dúhovými farbami?', answer: 'posteľ' },
  { category: 'Začiatky', question: 'Ako sa volal prvý AI bot v chate?', answer: 'Oddych-AI', altAnswers: ['Oddych AI'] },
  { category: 'Začiatky', question: 'Cez akú službu pribudli v júni finančné príspevky?', answer: 'Ko-fi', altAnswers: ['Kofi'] },
  { category: 'Leto', question: 'Ako sa volal júlový príkaz na hromadné premenovanie, ktorý zasa zmizol?', answer: 'koza', altAnswers: ['.koza'] },
  { category: 'Novinky', question: 'Cez akú službu bežala adresa chatu pred doménou cavko.sk?', answer: 'DuckDNS', altAnswers: ['Duck DNS'] },
  { category: 'Hry', question: 'Ako sa volá hra, v ktorej zbieraš jablká?', answer: 'Hadík', altAnswers: ['had'] },
  { category: 'Hry', question: 'Ako sa po slovensky volá hra s krížikmi a krúžkami v chate?', answer: 'Piškvorky' },
  { category: 'Vianoce', question: 'Koľko okienok mal adventný kalendár v chate?', answer: '24', altAnswers: ['dvadsaťštyri'] },
  { category: 'Kvízy', question: 'O ktorej hodine ráno začína denný kvíz?', answer: '9', altAnswers: ['9:00', '09:00', 'o 9'] },
  { category: 'Kvízy', question: 'Koľko otázok má denný kvíz?', answer: '25', altAnswers: ['dvadsaťpäť'] },
  { category: 'Správy', question: 'Koľko rôznych smajlíkov môžeš dať ako reakciu na správu?', answer: '5', altAnswers: ['päť'] },
  { category: 'Prihlasovanie', question: 'Ako vstúpiš do chatu, keď necháš heslo prázdne?', answer: 'hosť', altAnswers: ['ako hosť'] },
  { category: 'Prihlasovanie', question: 'Aký kód potrebuješ na obnovu zabudnutého hesla?', answer: 'záchranný', altAnswers: ['záchranný kód'] },
  { category: 'Príkazy', question: 'Aký príkaz ťa označí, že si na chvíľu preč?', answer: '.prec', altAnswers: ['prec'] },
  { category: 'Novinky', question: 'Ako sa volá tabuľka vstupov na úvodnej stránke?', answer: 'Rebríček návštev', altAnswers: ['rebríček'] },
  { category: 'Silvester', question: 'Ktorú hru na Silvestra z chatu odstránili?', answer: 'Kocky' },
  { category: 'Silvester', question: 'Ktoré mesto je na tapete chatu?', answer: 'Bratislava' },
  { category: 'Silvester', question: 'O koľkej hodine sa začala silvestrovská párty?', answer: '18', altAnswers: ['18:00', 'o 18', '6'] }
];

function startYearQuiz() {
  addMessage({ system: true, text: 'Začína sa kvíz o tom, čo sa v Čavko chate dialo v roku 2026!', timestamp: new Date().toISOString() });
  startCountdown(10, {
    headline: 'Čavko chat v roku 2026',
    finishText: 'Štart!',
    onFinish: () => showQuizRound(yearQuizQuestions, yearQuizQuestions.length, 'Čavko kvíz')
  });
}

setInterval(() => {
  const now = Date.now();
  if (now < YEAR_QUIZ_START || now >= YEAR_QUIZ_UNTIL || !currentUsername || localStorage.getItem(YEAR_QUIZ_KEY)) return;
  localStorage.setItem(YEAR_QUIZ_KEY, '1');
  startYearQuiz();
}, 1000);
if (new URLSearchParams(window.location.search).has('kviz')) setTimeout(startYearQuiz, 1500);

socket.on('weekly-challenge:state', ({ streakDays = 0, daysToGoldCup = 7, goldCups = 0 } = {}) => {
  weeklyChallengeProgress = { streakDays, daysToGoldCup, goldCups };
  renderWeeklyChallengeProfile();
});

socket.on('weekly-challenge:gold-cup', ({ goldCups = 1, streakDays = 7 } = {}) => {
  const message = `Gratulujeme! Za ${streakDays} dní v rade získavaš zlatý pohár 🏆`;
  showToast(message);
  addMessage({ system: true, text: message, timestamp: new Date().toISOString() });
});

socket.on('moderation-center-state', (payload) => {
  Object.assign(moderationState, payload || {});
  renderModerationPanel();
});

socket.on('moderation-panel:unlock-result', (result) => {
  if (!result || !result.ok) {
    moderationPanelUnlocked = false;
    if (moderationGateError) moderationGateError.textContent = (result && result.message) || 'Prístup zamietnutý.';
    return;
  }
  moderationPanelUnlocked = true;
  closeModerationGate();
  if (moderationCenterModal) moderationCenterModal.style.display = 'flex';
});

socket.on('disconnect', () => {
  moderationPanelUnlocked = false;
  closeModerationCenter();
  closeModerationGate();
});

socket.on('moderation-unread-count', (count) => {
  unreadNotificationCount = Number(count) || 0;
  renderModerationPanel();
});

socket.on('moderation-notification', (notification) => {
  if (!notification) return;
  unreadNotificationCount += 1;
  moderationState.notifications = Array.isArray(moderationState.notifications)
    ? [notification, ...moderationState.notifications]
    : [notification];
  renderModerationPanel();
  playCinkTone();
  showToast(notification.title || 'Nové upozornenie');
});

socket.on('moderation-sound', () => {
  playCinkTone();
});

socket.on('appeal-submitted', (payload) => {
  if (payload && payload.appeal) {
    showToast(`Odvolanie bolo odoslané. ID: ${payload.appeal.id}`);
  }
});

socket.on('join-denied', (message) => {
  addMessage({ system: true, text: `⚠ ${message || 'Toto meno je už obsadené. Zvoľ si iné.'}`, timestamp: new Date().toISOString() });
});

socket.on('auth-required', () => {
  localStorage.removeItem('chatAuthToken');
  localStorage.removeItem('chatUserRole');
  window.location.replace('/');
});

socket.on('user-list', (users) => {
  activeUsers = users;
  const currentMatch = Array.isArray(users)
    ? users.find((user) => normalizeModerationName(user.username || '') === normalizeModerationName(currentUsername || localStorage.getItem('chatUsername') || ''))
    : null;
  if (currentMatch) {
    currentUserRole = currentMatch.role || null;
  } else currentUserRole = null;
  updateUserList(users);
  updateAdminPanel(users);
  notifyFriendOnlineStatus(users);
  refreshPrivateStatus();
  updateModerationAccess();
});

socket.on('security-banner', (payload) => {
  updateSecurityPanel(payload);
  joinPendingTicTacToeInvite();
});
socket.on('antivirus-status', (payload) => updateSecurityPanel(payload));

socket.on('message-deleted', ({ messageId }) => {
  messagesDiv.querySelector(`.msg[data-message-id="${Number(messageId)}"][data-message-private="false"]`)?.remove();
});

socket.on('message-reaction-updated', ({ messageId, reactions, private: isPrivate }) => {
  updateReactionRow(messageId, reactions, isPrivate);
});

socket.on('countdown:start', ({ value, byUsername, rewardText }) => {
  const n = Math.floor(Number(value));
  if (!Number.isFinite(n) || n < 1) return;
  const who = (byUsername || 'Správca celého chatu').toString();
  const bonusText = rewardText || `Dostávaš ${n} bodov!`;
  startCountdown(n, {
    headline: `${who} spustil odpočítanie`,
    finishText: bonusText
  });
});

function sendMessage() {
  let text = messageInput.value.trim();
  if (!text) return;

  if (dailyQuizReplyPending && handleDailyQuizCalendarReply(text)) {
    messageInput.value = '';
    return;
  }

  const historyChoice = text.match(/^hist[oó]ria\s+(áno|ano|nie)$/i);
  if (historyChoice) {
    const choice = historyChoice[1].toLowerCase();
    const accepted = choice !== 'nie';
    localStorage.setItem('joinHistoryConsent', accepted ? 'accept' : 'decline');
    addMessage({
      system: true,
      text: accepted
        ? 'Emailové upozornenie o návštevách je zapnuté. Ak chceš zmeniť rozhodnutie, napíš HISTÓRIA NIE.'
        : 'Emailové upozornenie o návštevách je vypnuté. Ak chceš zmeniť rozhodnutie, napíš HISTÓRIA ÁNO.',
      timestamp: new Date().toISOString()
    });
    messageInput.value = '';
    return;
  }

  if (text.startsWith('.zmaz')) {
    socket.emit('clear-chat');
    messageInput.value = '';
    return;
  }

  const adminMessageMatch = text.match(/^:m(?:\s+(.+))?$/i);
  if (adminMessageMatch) {
    const valueText = (adminMessageMatch[1] || '').trim();
    if (!valueText) {
      showToast('Použi :m správu, napríklad :m Vítam vás všetkých.');
      messageInput.value = '';
      return;
    }
    if (!canManageRooms()) {
      showToast('Príkaz :m môže spustiť iba Správca/admin.');
      messageInput.value = '';
      return;
    }
    socket.emit('admin-broadcast', { text: valueText });
    messageInput.value = '';
    return;
  }

  const countdownMatch = text.match(/^\.countdown(?:\s+(.+))?$/i);
  if (countdownMatch) {
    const valueText = (countdownMatch[1] || '').trim();
    if (!valueText) {
      showToast('Použi .countdown číslo, napríklad .countdown 10');
      messageInput.value = '';
      return;
    }
    if (!canManageRooms()) {
      showToast('Príkaz .countdown môže spustiť iba Správca/admin.');
      messageInput.value = '';
      return;
    }
    socket.emit('countdown:start', { value: valueText });
    messageInput.value = '';
    return;
  }

  if (text.startsWith('.ignoruj')) {
    const parts = text.split(' ');
    const target = parts.slice(1).join(' ').trim();
    if (!target) {
      showToast('Použi .ignoruj meno');
      return;
    }
    const lowerTarget = normalizeName(target);
    const wasAdded = !ignoreList.has(lowerTarget);
    toggleIgnoreUser(target);
    if (wasAdded) {
      socket.emit('notify-ignored', { targetName: target, byName: currentUsername });
    }
    messageInput.value = '';
    return;
  }

  if (text.startsWith('.neignoruj')) {
    const parts = text.split(' ');
    const target = parts.slice(1).join(' ').trim();
    if (!target) {
      showToast('Použi .neignoruj meno');
      return;
    }
    const removed = removeIgnoredUser(target);
    if (removed) {
      showToast(`Už neignoruješ ${target}.`);
    } else {
      showToast(`Používateľ ${target} nie je v ignorovaných.`);
    }
    messageInput.value = '';
    return;
  }

  if (text.toLowerCase().startsWith('.prec')) {
    const awayMessage = window.commandUtils && typeof window.commandUtils.getPrecMessage === 'function'
      ? window.commandUtils.getPrecMessage(currentUsername)
      : `${currentUsername} je na chvíľu preč.`;
    socket.emit('send-message', {
      text: awayMessage,
      username: currentUsername,
      timestamp: new Date().toISOString()
    });
    showToast('Správa o tom, že si na chvíľu preč, bola odoslaná.');
    messageInput.value = '';
    return;
  }

  if (text.toLowerCase().startsWith('.aktivita')) {
    showToast(getActivityStatusText());
    messageInput.value = '';
    return;
  }

  if (text.startsWith('.ban')) {
    const parts = text.split(/\s+/);
    const target = parts[1] ? parts[1].trim() : '';
    const hoursText = parts[2] ? parts[2].trim() : '29';
    if (!target) {
      showToast('Použi .ban meno 29');
      return;
    }
    if (!canManageRooms()) {
      showToast('Príkaz .ban môže spustiť iba Správca/admin.');
      messageInput.value = '';
      return;
    }
    const hours = Number(hoursText);
    if (!Number.isFinite(hours) || hours <= 0) {
      showToast('Počet hodín musí byť kladné číslo.');
      messageInput.value = '';
      return;
    }
    socket.emit('command', { type: 'ban', target, hours, from: currentUsername });
    messageInput.value = '';
    return;
  }

  if (text.startsWith('.zrusitmiestnost')) {
    if (!canManageRooms()) {
      addMessage({
        system: true,
        text: 'Neblbni, stálu miestnosť neni možné zrušiť!',
        timestamp: new Date().toISOString()
      });
      messageInput.value = '';
      return;
    }

    addMessage({
      system: true,
      text: 'Príkaz pre správcu je prijatý, zrušenie miestnosti ešte nie je implementované.',
      timestamp: new Date().toISOString()
    });
    messageInput.value = '';
    return;
  }

  if (privateTargetId) {
    if (privateTargetName === 'Chat' && !robotConversationEnabled) {
      showToast('Najprv klikni na tlačidlo Osloviť pri Chate.');
      messageInput.value = '';
      return;
    }
    markSpokenActivity();
    updateActivityStats(currentUsername, { messages: 1 });
    socket.emit('send-private-message', {
      to: privateTargetId,
      text,
      robotActivated: privateTargetName === 'Chat' ? robotConversationEnabled : undefined,
      replyTo: getReplyReference()
    });
    messageInput.value = '';
    clearReplyTarget();
    clearPrivateTarget();
    return;
  }

  if (autoPrivateEnabled && autoPrivateTargetName) {
    const targetUser = activeUsers.find((u) => u.username.toLowerCase() === autoPrivateTargetName.toLowerCase());
    if (!targetUser) {
      showToast(`Používateľ ${autoPrivateTargetName} nie je online. Správa nebola odoslaná.`);
      return;
    }
    markSpokenActivity();
    updateActivityStats(currentUsername, { messages: 1 });
    socket.emit('send-private-message', {
      to: targetUser.id,
      text,
      replyTo: getReplyReference()
    });
    messageInput.value = '';
    clearReplyTarget();
    return;
  }

  if (replyTarget?.isPrivate) {
    showToast('Odpoveď na súkromnú správu môžeš poslať iba v jej súkromnom rozhovore.');
    clearReplyTarget();
    return;
  }

  markSpokenActivity();
  updateActivityStats(currentUsername, { messages: 1 });
  socket.emit('send-message', {
    username: currentUsername,
    text,
    timestamp: new Date().toISOString(),
    room: currentRoom,
    replyToId: replyTarget ? replyTarget.id : undefined
  });
  messageInput.value = '';
  clearReplyTarget();
}

socket.on('receive-private-message', (m) => {
  if (m && m.dailyQuizInvite && !m.self) {
    dailyQuizReplyPending = true;
    localStorage.setItem(DAILY_QUIZ_REPLY_PENDING_KEY, 'true');
  }

  if (!m.self) {
    playPrivateMessageSound();
    notifyIncomingMessage(m.from, m.text);
  }

  if (m && m.from === 'Chat' && typeof m.text === 'string') {
    const replyText = m.text.toLowerCase();
    if (replyText.includes('napíš ano')) {
      // Kalendár sa otvára až po potvrdení ANO používateľom.
    }
  }

  rememberQuicklinkMessage(m);
  addQuicklinkUnread(m);
  if (m && m.source === 'quicklink') return;
  addMessage({
    id: m.id,
    username: m.self ? currentUsername : m.from,
    text: m.text,
    timestamp: m.timestamp,
    replyTo: m.replyTo,
    replyTargetId: m.from === 'Chat' ? 'robot' : (m.self ? m.to : m.fromId),
    replyTargetName: m.from === 'Chat' ? 'Chat' : (m.self ? m.toUsername : m.from),
    private: true,
    self: m.self,
    toUsername: m.toUsername
  });
});

function createTopicMessage(topicName) {
  const label = (topicName || '').toString().trim();
  if (!label) {
    showToast('Napíš názov témy.');
    return;
  }
  addMessage({
    system: true,
    text: `📝 Téma: ${label}`,
    timestamp: new Date().toISOString()
  });
  addNewsHistoryEntry('Vytvorená téma', `Bola vytvorená téma „${label}“.`);
  if (topicNameInput) {
    topicNameInput.value = '';
  }
}

function showToast(message) {
  addMessage({
    system: true,
    text: message,
    timestamp: new Date().toISOString()
  });
}

const quicklinkThreads = new Map();
const quicklinkUnread = new Map();
let latestQuicklinkUnreadPeer = '';
let quicklinkPeer = '';

function findOnlineUser(name) {
  return activeUsers.find((user) => user.username.toLowerCase() === name.toLowerCase());
}

function showQuicklinkStep(peer) {
  quicklinkPeer = peer;
  quicklinkNewForm.hidden = Boolean(peer);
  quicklinkThread.hidden = !peer;
  document.getElementById('quicklink-error').textContent = '';
  document.getElementById('quicklink-send-error').textContent = '';
  if (!peer) {
    quicklinkTargetInput.focus();
    return;
  }
  clearQuicklinkUnread(peer);
  document.getElementById('quicklink-peer-name').textContent = peer;
  document.getElementById('quicklink-peer-avatar').textContent = Array.from(peer)[0].toUpperCase();
  renderQuicklinkMessages();
  document.getElementById('quicklink-message').focus();
}

function renderQuicklinkMessages() {
  const box = document.getElementById('quicklink-messages');
  const rows = (quicklinkThreads.get(quicklinkPeer.toLowerCase()) || []).map((message) => {
    const row = document.createElement('div');
    row.className = `quicklink-bubble${message.self ? ' mine' : ''}`;
    row.textContent = message.text;
    const time = document.createElement('small');
    time.textContent = new Date(message.timestamp).toLocaleTimeString('sk-SK', { hour: '2-digit', minute: '2-digit' });
    row.appendChild(time);
    return row;
  });
  if (!rows.length) {
    const empty = document.createElement('p');
    empty.className = 'quicklink-empty';
    empty.textContent = 'Zatiaľ ste si nič nenapísali';
    rows.push(empty);
  }
  box.replaceChildren(...rows);
  box.scrollTop = box.scrollHeight;
}

function rememberQuicklinkMessage(message) {
  const peer = message.self ? message.toUsername : message.from;
  if (!peer) return;
  const key = peer.toLowerCase();
  quicklinkThreads.set(key, [...(quicklinkThreads.get(key) || []), message].slice(-50));
  if (quicklinkPeer.toLowerCase() === key) renderQuicklinkMessages();
}

function updateQuicklinkUnreadBadge() {
  const badge = document.getElementById('quicklink-unread-badge');
  if (!badge || !navQuicklink) return;
  const unreadCount = Array.from(quicklinkUnread.values()).reduce((sum, entry) => sum + entry.count, 0);
  badge.textContent = unreadCount > 99 ? '99+' : String(unreadCount);
  badge.hidden = unreadCount === 0;
  navQuicklink.setAttribute('aria-label', unreadCount
    ? `Odkazovač, ${unreadCount} neprečítaných správ`
    : 'Odkazovač');
}

function addQuicklinkUnread(message) {
  if (!message || message.self || message.source !== 'quicklink' || !message.from) return;
  const peer = String(message.from);
  const key = peer.toLowerCase();
  const isReadingConversation = quicklinkOverlay?.style.display !== 'none'
    && quicklinkPeer.toLowerCase() === key;
  if (isReadingConversation) return;
  const previous = quicklinkUnread.get(key);
  quicklinkUnread.set(key, { username: peer, count: (previous?.count || 0) + 1 });
  latestQuicklinkUnreadPeer = key;
  updateQuicklinkUnreadBadge();
}

function clearQuicklinkUnread(peer) {
  const key = String(peer || '').toLowerCase();
  if (!key) return;
  quicklinkUnread.delete(key);
  if (latestQuicklinkUnreadPeer === key) {
    latestQuicklinkUnreadPeer = Array.from(quicklinkUnread.keys()).at(-1) || '';
  }
  updateQuicklinkUnreadBadge();
}

function openQuicklinkModal() {
  if (!quicklinkOverlay) return;
  quicklinkOverlay.style.display = 'flex';
  quicklinkTargetInput.value = '';
  const unread = quicklinkUnread.get(latestQuicklinkUnreadPeer);
  showQuicklinkStep(unread?.username || '');
}

function closeQuicklinkModal() {
  if (quicklinkOverlay) {
    quicklinkOverlay.style.display = 'none';
  }
}

renderNewsHistory();

navLogout?.addEventListener('click', (event) => {
  event.preventDefault();
  localStorage.removeItem('chatUsername');
  localStorage.removeItem('chatRegistered');
  localStorage.removeItem('chatAuthToken');
  localStorage.removeItem('chatUserRole');
  window.location.href = '/';
});
navHelp?.addEventListener('click', (event) => {
  event.preventDefault();
  const overlay = document.getElementById('help-overlay');
  if (!overlay) return;
  const isOpen = overlay.style.display !== 'none';
  overlay.style.display = isOpen ? 'none' : 'flex';
});
document.getElementById('nav-gallery')?.addEventListener('click', (event) => {
  event.preventDefault();
  const overlay = document.getElementById('gallery-overlay');
  if (!overlay) return;
  const isOpen = overlay.style.display !== 'none';
  overlay.style.display = isOpen ? 'none' : 'flex';
});
document.getElementById('gallery-close')?.addEventListener('click', () => {
  const overlay = document.getElementById('gallery-overlay');
  if (overlay) overlay.style.display = 'none';
});
document.getElementById('gallery-overlay')?.addEventListener('click', (e) => {
  if (e.target === e.currentTarget) e.currentTarget.style.display = 'none';
});
document.getElementById('help-close')?.addEventListener('click', () => {
  const overlay = document.getElementById('help-overlay');
  if (overlay) overlay.style.display = 'none';
});
document.getElementById('help-suggestions-btn')?.addEventListener('click', () => {
  const panel = document.getElementById('help-suggestions');
  if (!panel) return;
  panel.style.display = panel.style.display === 'block' ? 'none' : 'block';
});
document.getElementById('suggestion-submit')?.addEventListener('click', () => {
  const input = document.getElementById('suggestion-input');
  const checkedType = document.querySelector('input[name="feedback-type"]:checked');
  const category = checkedType ? checkedType.value : 'Návrh čo pridať';
  const text = input?.value.trim();
  if (!text) {
    showToast('Napíš najprv svoju pripomienku.');
    return;
  }
  socket.emit('send-message', {
    text: `💬 ${category} od ${currentUsername}: ${text}`,
    username: currentUsername,
    timestamp: new Date().toISOString()
  });
  if (input) input.value = '';
  showToast('Pripomienka odoslaná do chatu.');
});
document.getElementById('help-overlay')?.addEventListener('click', (e) => {
  if (e.target === e.currentTarget) e.currentTarget.style.display = 'none';
});
quicklinkOverlay?.addEventListener('click', (event) => {
  if (event.target === quicklinkOverlay) closeQuicklinkModal();
});
quicklinkClose?.addEventListener('click', closeQuicklinkModal);
quicklinkNewForm?.addEventListener('submit', (event) => {
  event.preventDefault();
  const targetName = quicklinkTargetInput.value.trim();
  const error = document.getElementById('quicklink-error');
  const target = targetName && findOnlineUser(targetName);
  if (!targetName) error.textContent = 'Napíš nick príjemcu.';
  else if (!target) error.textContent = 'Tento používateľ nie je online.';
  else if (target.username === currentUsername) error.textContent = 'Sebe odkaz poslať nemôžeš.';
  else showQuicklinkStep(target.username);
});
document.getElementById('quicklink-back')?.addEventListener('click', () => showQuicklinkStep(''));
document.getElementById('quicklink-send')?.addEventListener('submit', (event) => {
  event.preventDefault();
  const input = document.getElementById('quicklink-message');
  const error = document.getElementById('quicklink-send-error');
  const text = input.value.trim();
  if (!text) return;
  const target = findOnlineUser(quicklinkPeer);
  if (!target) {
    error.textContent = `${quicklinkPeer} už nie je online, odkaz sa neodoslal.`;
    return;
  }
  const block = privateMessageBlock(target);
  if (block) {
    error.textContent = block;
    return;
  }
  error.textContent = '';
  socket.emit('send-private-message', {
    to: target.id,
    text,
    source: 'quicklink',
    robotActivated: target.username === 'Chat' || undefined
  });
  input.value = '';
});
profileModal?.addEventListener('click', (event) => {
  if (event.target === profileModal) closeProfileModal();
});
profileCloseBtn?.addEventListener('click', closeProfileModal);
profileCancelBtn?.addEventListener('click', closeProfileModal);
replyCancelButton?.addEventListener('click', clearReplyTarget);
profilePhotoPromptYes?.addEventListener('click', () => {
  closeProfilePhotoPrompt();
  openProfileModal();
  profileAvatarInput?.click();
});
profilePhotoPromptNo?.addEventListener('click', closeProfilePhotoPrompt);
profileAvatarRemove?.addEventListener('click', () => {
  const profile = loadProfileData();
  saveProfileData({ ...profile, avatarDataUrl: '' });
  publishProfileAvatar('');
  profileAvatarPreview?.removeAttribute('src');
  if (profileAvatarPreview) profileAvatarPreview.style.display = 'none';
  if (profileAvatarEmpty) profileAvatarEmpty.style.display = 'flex';
  if (profileAvatarRemove) profileAvatarRemove.style.display = 'none';
  if (profileAvatarInput) profileAvatarInput.value = '';
});
profileAvatarInput?.addEventListener('change', (event) => {
  const file = event.target.files && event.target.files[0];
  if (!file) return;
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
    showToast('Nahraj obrázok vo formáte JPG, PNG alebo WEBP.');
    return;
  }
  if (file.size > 8 * 1024 * 1024) {
    showToast('Fotka môže mať najviac 8 MB.');
    return;
  }
  createProfileAvatarDataUrl(file).then((dataUrl) => {
    if (profileAvatarPreview) {
      profileAvatarPreview.src = dataUrl;
      profileAvatarPreview.style.display = 'block';
    }
    if (profileAvatarRemove) profileAvatarRemove.style.display = 'grid';
    if (profileAvatarEmpty) {
      profileAvatarEmpty.style.display = 'none';
    }
  }).catch((error) => showToast(error.message || 'Fotku sa nepodarilo spracovať.'));
});
profileSaveBtn?.addEventListener('click', () => {
  const avatarUrl = profileAvatarPreview && profileAvatarPreview.getAttribute('src') ? profileAvatarPreview.getAttribute('src') : '';
  const profileData = {
    bio: profileBioInput?.value || '',
    age: profileAgeInput?.value || '',
    birthdate: profileBirthdateInput?.value || '',
    city: profileCityInput?.value || '',
    status: profileStatusInput?.value || '',
    hobbies: profileHobbiesInput?.value || '',
    avatarDataUrl: avatarUrl
  };
  saveProfileData(profileData);
  publishProfileAvatar(avatarUrl);
  closeProfileModal();
  showToast('Profil bol uložený.');
});
navProfile?.addEventListener('click', (event) => {
  event.preventDefault();
  openProfileModal();
});

const snakeGameState = {
  boardSize: 10,
  snake: [],
  apple: { x: 0, y: 0 },
  direction: { x: 1, y: 0 },
  nextDirection: { x: 1, y: 0 },
  score: 0,
  timer: null,
  over: false,
  tickMs: 180
};
const snakeGameCells = [];

function initializeSnakeBoard() {
  if (!snakeGameBoard) return;
  if (snakeGameCells.length) return;

  for (let y = 0; y < snakeGameState.boardSize; y += 1) {
    for (let x = 0; x < snakeGameState.boardSize; x += 1) {
      const cell = document.createElement('div');
      cell.className = 'snake-game-cell';
      cell.dataset.x = String(x);
      cell.dataset.y = String(y);
      snakeGameBoard.appendChild(cell);
      snakeGameCells.push(cell);
    }
  }
}

function resetSnakeGame() {
  initializeSnakeBoard();
  snakeGameState.snake = [
    { x: 2, y: 5 },
    { x: 1, y: 5 },
    { x: 0, y: 5 }
  ];
  snakeGameState.direction = { x: 1, y: 0 };
  snakeGameState.nextDirection = { x: 1, y: 0 };
  snakeGameState.score = 0;
  snakeGameState.over = false;
  if (snakeGameState.timer) {
    clearInterval(snakeGameState.timer);
    snakeGameState.timer = null;
  }
  placeAppleInSnakeGame();
  renderSnakeGame();
}

function placeAppleInSnakeGame() {
  const cells = [];
  for (let y = 0; y < snakeGameState.boardSize; y += 1) {
    for (let x = 0; x < snakeGameState.boardSize; x += 1) {
      const occupied = snakeGameState.snake.some((part) => part.x === x && part.y === y);
      if (!occupied) {
        cells.push({ x, y });
      }
    }
  }
  if (!cells.length) {
    snakeGameState.apple = { x: -1, y: -1 };
    return;
  }
  const pick = cells[Math.floor(Math.random() * cells.length)];
  snakeGameState.apple = pick;
}

function renderSnakeGame() {
  if (!snakeGameBoard || !snakeGameCells.length) {
    initializeSnakeBoard();
  }

  for (const cell of snakeGameCells) {
    const x = Number(cell.dataset.x);
    const y = Number(cell.dataset.y);
    const isApple = snakeGameState.apple.x === x && snakeGameState.apple.y === y;
    const snakeHead = snakeGameState.snake[0];
    const isSnake = snakeGameState.snake.some((part) => part.x === x && part.y === y);

    cell.className = 'snake-game-cell';
    if (isSnake) {
      cell.classList.add('snake');
    }
    if (snakeHead && snakeHead.x === x && snakeHead.y === y) {
      cell.classList.add('snake-head');
      if (snakeGameState.over) {
        cell.classList.add('crashed');
      }
    }
    if (isApple) {
      cell.classList.add('apple');
    }
  }

  if (snakeGameScore) {
    snakeGameScore.textContent = String(snakeGameState.score);
  }
}

function setSnakeDirection(next) {
  if (!snakeGameState || snakeGameState.over) return;
  const current = snakeGameState.direction;
  if (current.x + next.x === 0 && current.y + next.y === 0) {
    return;
  }
  snakeGameState.nextDirection = next;
}

function finishSnakeGame() {
  snakeGameState.over = true;
  if (snakeGameState.timer) {
    clearInterval(snakeGameState.timer);
    snakeGameState.timer = null;
  }
  if (snakeGameOverlay) {
    snakeGameOverlay.style.display = 'flex';
  }
}

function stepSnakeGame() {
  if (!snakeGameState || snakeGameState.over) return;
  snakeGameState.direction = { ...snakeGameState.nextDirection };
  const head = snakeGameState.snake[0];
  const nextHead = {
    x: head.x + snakeGameState.direction.x,
    y: head.y + snakeGameState.direction.y
  };

  const hitsWall = nextHead.x < 0 || nextHead.y < 0 || nextHead.x >= snakeGameState.boardSize || nextHead.y >= snakeGameState.boardSize;
  if (hitsWall) {
    finishSnakeGame();
    return;
  }

  const hitsSelf = snakeGameState.snake.some((part) => part.x === nextHead.x && part.y === nextHead.y);
  if (hitsSelf) {
    finishSnakeGame();
    return;
  }

  const nextSnake = [nextHead, ...snakeGameState.snake];
  const ateApple = nextHead.x === snakeGameState.apple.x && nextHead.y === snakeGameState.apple.y;

  if (ateApple) {
    snakeGameState.score += 1;
    placeAppleInSnakeGame();
  } else {
    nextSnake.pop();
  }

  snakeGameState.snake = nextSnake;
  renderSnakeGame();
}

function openSnakeGame() {
  if (!snakeGameModal) return;
  resetSnakeGame();
  snakeGameModal.style.display = 'flex';
  if (snakeGameOverlay) {
    snakeGameOverlay.style.display = 'none';
  }
  if (snakeGameState.timer) {
    clearInterval(snakeGameState.timer);
  }
  snakeGameState.timer = setInterval(stepSnakeGame, snakeGameState.tickMs);
}

function closeSnakeGame() {
  if (snakeGameModal) {
    snakeGameModal.style.display = 'none';
  }
  if (snakeGameOverlay) {
    snakeGameOverlay.style.display = 'none';
  }
  if (snakeGameState.timer) {
    clearInterval(snakeGameState.timer);
    snakeGameState.timer = null;
  }
}

snakeGameButton?.addEventListener('click', () => {
  openSnakeGame();
});
snakeGameClose?.addEventListener('click', closeSnakeGame);
snakeGameBack?.addEventListener('click', closeSnakeGame);
snakeGameRetry?.addEventListener('click', () => {
  if (snakeGameOverlay) {
    snakeGameOverlay.style.display = 'none';
  }
  openSnakeGame();
});
snakeGameModal?.addEventListener('click', (event) => {
  if (event.target === snakeGameModal) closeSnakeGame();
});
gameLauncherButton?.addEventListener('click', () => {
  renderGameLauncher();
});
quizGameButton?.addEventListener('click', () => {
  quizLobbyPlayers = new Set([currentUsername]);
  renderQuizLobby();
});
wordGameButton?.addEventListener('click', () => {
  showWordGame();
});
sudokuGameButton?.addEventListener('click', () => {
  showSudokuGame();
});
gameClose?.addEventListener('click', () => closeGameModal());
gameModal?.addEventListener('click', (event) => {
  if (event.target === gameModal) closeGameModal();
});
window.addEventListener('keydown', (event) => {
  if (snakeGameModal && snakeGameModal.style.display === 'flex') {
    const isArrowKey = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.key);
    if (!isArrowKey) {
      return;
    }
    event.preventDefault();
    if (event.key === 'ArrowUp') setSnakeDirection({ x: 0, y: -1 });
    if (event.key === 'ArrowDown') setSnakeDirection({ x: 0, y: 1 });
    if (event.key === 'ArrowLeft') setSnakeDirection({ x: -1, y: 0 });
    if (event.key === 'ArrowRight') setSnakeDirection({ x: 1, y: 0 });
  }
});
navFriends?.addEventListener('click', (event) => {
  event.preventDefault();
  usersList?.scrollIntoView({ behavior: 'smooth', block: 'start' });
});
navIgnore?.addEventListener('click', (event) => {
  event.preventDefault();
  const names = Array.from(ignoreList).join(', ') || 'žiadni';
  showToast(`Ignorovaní: ${names}`);
});
navSettings?.addEventListener('click', (event) => {
  event.preventDefault();
  openSendSettings();
});
commandsToggle?.addEventListener('click', (event) => {
  event.preventDefault();
  toggleCommandsPanel();
});
navQuicklink?.addEventListener('click', (event) => {
  event.preventDefault();
  openQuicklinkModal();
});
document.querySelectorAll('.topic-chip').forEach((chip) => {
  chip.addEventListener('click', () => {
    const topicName = chip.dataset.topic || chip.textContent.trim();
    if (topicNameInput) {
      topicNameInput.value = topicName;
    }
    createTopicMessage(topicName);
  });
});

createTopicBtn?.addEventListener('click', () => {
  createTopicMessage(topicNameInput?.value || '');
});

newsHistoryToggle?.addEventListener('click', (event) => {
  event.preventDefault();
  openNewsHistory();
});
newsHistoryClose?.addEventListener('click', () => {
  closeNewsHistory();
});
newsHistoryBackdrop?.addEventListener('click', () => {
  closeNewsHistory();
});
window.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    closeNewsHistory();
  }
});
navMessenger?.addEventListener('click', (event) => {
  event.preventDefault();
  window.location.href = '/messenger';
});

document.getElementById('nav-call-open')?.addEventListener('click', (event) => {
  event.preventDefault();
  const modal = document.getElementById('call-modal');
  const list = document.getElementById('call-modal-list');
  if (!modal || !list) return;
  const others = activeUsers.filter(u => u.username !== currentUsername);
  list.innerHTML = '';
  if (others.length === 0) {
    list.innerHTML = '<li style="color:#888;text-align:center;padding:10px;">Nikto iný nie je online.</li>';
  } else {
    others.forEach(u => {
      const li = document.createElement('li');
      li.style.cssText = 'display:flex;align-items:center;justify-content:space-between;padding:10px 12px;background:#f9f9f9;border-radius:12px;border:1px solid #eee;';
      const name = document.createElement('span');
      name.style.cssText = 'font-weight:700;color:#3e2513;font-size:0.95rem;';
      name.textContent = u.username;
      li.appendChild(name);
      list.appendChild(li);
    });
  }
  modal.style.display = 'flex';
});

document.getElementById('call-modal-close')?.addEventListener('click', () => {
  const modal = document.getElementById('call-modal');
  if (modal) modal.style.display = 'none';
});

sendSettingsSave?.addEventListener('click', saveSendSettings);
sendSettingsCancel?.addEventListener('click', () => {
  if (sendSettingsModal) sendSettingsModal.style.display = 'none';
});
createRoomBtn?.addEventListener('click', () => {
  if (!canCreateRoom()) {
    showToast('Na vytvorenie miestnosti musíš byť registrovaný alebo admin.');
    return;
  }
  const roomName = createRoomInput?.value.trim() || `Miestnosť ${Date.now()}`;
  if (!roomName || roomName === 'Miestnosť') {
    showToast('Zadaj názov miestnosti.');
    return;
  }
  const roomItem = addRoomToList(roomName, { activate: true });
  if (roomItem) {
    setActiveRoom(roomName, { silent: true });
  }
  if (createRoomInput) {
    createRoomInput.value = '';
  }
  showToast('Miestnosť vytvorená a otvorená.');
});

quickQuizBtn?.addEventListener('click', () => {
  quizLobbyPlayers = new Set([currentUsername]);
  renderQuizLobby();
});

const typingUsers = new Map();
let lastTypingSent = 0;

function syncTyping() {
  if (!messageInput.value.trim()) {
    if (lastTypingSent) socket.emit('typing', false);
    lastTypingSent = 0;
  } else if (Date.now() - lastTypingSent > 2000) {
    lastTypingSent = Date.now();
    socket.emit('typing', true);
  }
}

function setTyping(username, typing) {
  clearTimeout(typingUsers.get(username));
  if (typing) typingUsers.set(username, setTimeout(() => setTyping(username, false), 4000));
  else typingUsers.delete(username);
  usersList?.querySelectorAll('.online-dot').forEach((dot) => {
    if (dot.dataset.name === username) dot.classList.toggle('typing', typing);
  });
}

socket.on('user-typing', ({ username, typing }) => setTyping(username, typing));
messageInput?.addEventListener('input', syncTyping);

sendBtn?.addEventListener('click', sendMessage);
sendBtn?.addEventListener('click', syncTyping);
messageInput?.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    sendMessage();
    syncTyping();
  }
});

messagesDiv?.addEventListener('click', (event) => {
  const button = event.target.closest('.reaction-btn');
  if (!button) return;

  const messageId = Number(button.dataset.messageId);
  const emoji = button.dataset.emoji;
  if (!messageId || !emoji) return;

  const message = button.closest('.msg');
  socket.emit('toggle-reaction', { messageId, emoji, private: message?.dataset.messagePrivate === 'true' });
  message?.classList.remove('picking');
});
