const express = require('express');
const http = require('http');
const path = require('path');
const crypto = require('crypto');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const bcrypt = require('bcrypt');
const { accountKey, loadAccountStore, saveAccountStore, verifyAccountPassword } = require('./account-store');
const {
  getChallengeDateKey,
  loadWeeklyChallengeStore,
  recordDailyVisit,
  saveWeeklyChallengeStore
} = require('./weekly-challenge-store');
const {
  applyTicTacToeMove,
  chooseRobotMove,
  createTicTacToeGame
} = require('./tic-tac-toe');
const nodemailer = require('nodemailer');
const { ROBOT_NAME, generateRobotReplyFromApi } = require('./bot');
const { buildBanScreenData, buildKickScreenData } = require('./ban-utils');
const { createBingo } = require('./bingo-game');
const { createAnimationContest } = require('./animation-game');
const app = express();
const server = http.createServer(app);
const io = require('socket.io')(server, { cors: { origin: '*' } });
// Only sockets that passed 'join' are in this channel; nothing goes to anonymous connections.
const MEMBERS_CHANNEL = 'members';
const members = {
  emit: (...args) => io.to(MEMBERS_CHANNEL).emit(...args),
  to: (id) => io.to(id)
};
const roomChannel = (room) => `room:${normalizeRoomName(room || 'Spoločná')}`;
const MIN_PASSWORD_LENGTH = 10;
const analyticsEvents = [];
const MAX_ANALYTICS_EVENTS = 1800;

app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use(helmet({ contentSecurityPolicy: false }));
app.use(express.json({ limit: '256kb' }));
app.use((req, res, next) => {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  next();
});

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 120,
  standardHeaders: true,
  legacyHeaders: false,
});

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  // Asking for the age (428) is not a failed attempt.
  skipFailedRequests: true,
  requestWasSuccessful: (req, res) => res.statusCode !== 428,
  message: { ok: false, message: 'Príliš veľa pokusov o prihlásenie. Skús to znova o chvíľu.' }
});

const registerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  // Asking for the age (428) is not a failed attempt.
  skipFailedRequests: true,
  requestWasSuccessful: (req, res) => res.statusCode !== 428,
  message: { ok: false, message: 'Príliš veľa pokusov o registráciu. Skús to znova o chvíľu.' }
});

app.use('/api/', apiLimiter);
app.use('/api/', (req, res, next) => {
  if (req.method === 'GET' || req.method === 'HEAD') {
    return next();
  }
  if (req.body && containsSuspiciousPayload(req.body)) {
    res.status(400).json({ ok: false, message: 'Neplatná požiadavka.' });
    return;
  }
  next();
});

function servePublicPage(pageName) {
  return (req, res) => {
    const filePath = path.join(__dirname, 'public', `${pageName}.html`);
    res.sendFile(filePath);
  };
}

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});
app.get('/home', (req, res) => res.redirect(301, '/'));
app.get('/index', (req, res) => res.redirect(301, '/'));
app.get('/index.html', (req, res) => res.redirect(301, '/'));
app.get('/chat', (req, res) => {
  servePublicPage('chat')(req, res);
});
app.get('/chat/', (req, res) => res.redirect(301, '/chat'));
app.get('/chat.html', (req, res) => res.redirect(301, '/chat'));
app.get('/messenger', (req, res) => {
  res.set('X-Robots-Tag', 'noindex, nofollow');
  servePublicPage('messenger')(req, res);
});
app.get('/messenger/', (req, res) => res.redirect(301, '/messenger'));
app.get('/messenger.html', (req, res) => res.redirect(301, '/messenger'));
app.get('/register', (req, res) => {
  res.set('X-Robots-Tag', 'noindex, nofollow');
  servePublicPage('register')(req, res);
});
app.get('/register/', (req, res) => res.redirect(301, '/register'));
app.get('/register.html', (req, res) => res.redirect(301, '/register'));
app.get('/guestbook', (req, res) => {
  res.set('X-Robots-Tag', 'noindex, nofollow');
  servePublicPage('guestbook')(req, res);
});
app.get('/guestbook/', (req, res) => res.redirect(301, '/guestbook'));
app.get('/guestbook.html', (req, res) => res.redirect(301, '/guestbook'));
app.get('/privacy', servePublicPage('privacy'));
app.get('/privacy/', (req, res) => res.redirect(301, '/privacy'));
app.get('/privacy.html', (req, res) => res.redirect(301, '/privacy'));
app.get('/terms', servePublicPage('terms'));
app.get('/terms/', (req, res) => res.redirect(301, '/terms'));
app.get('/terms.html', (req, res) => res.redirect(301, '/terms'));
app.get('/contact', servePublicPage('contact'));
app.get('/contact/', (req, res) => res.redirect(301, '/contact'));
app.get('/contact.html', (req, res) => res.redirect(301, '/contact'));
app.get('/robots.txt', (req, res) => {
  res.type('text/plain');
  res.sendFile(path.join(__dirname, 'robots.txt'));
});
app.get('/sitemap.xml', (req, res) => {
  res.type('application/xml');
  res.sendFile(path.join(__dirname, 'sitemap.xml'));
});
app.get('/analytics', (req, res) => {
  res.set('X-Robots-Tag', 'noindex, nofollow');
  res.sendFile(path.join(__dirname, 'public', 'analytics.html'));
});
app.get('/analytics/', (req, res) => res.redirect(301, '/analytics'));
app.get('/analytics.html', (req, res) => res.redirect(301, '/analytics'));
app.post('/api/analytics/track', (req, res) => {
  const payload = req.body || {};
  const forwardedIp = req.headers['x-forwarded-for'] || req.ip || 'unknown';
  const remoteIp = Array.isArray(forwardedIp) ? forwardedIp[0] : String(forwardedIp).split(',')[0].trim();
  const userAgent = String(payload.userAgent || req.get('User-Agent') || 'unknown');
  const rawPage = String(payload.page || req.path || '/');
  const page = rawPage.startsWith('http') ? (() => {
    try {
      return new URL(rawPage).pathname || '/';
    } catch (_) {
      return '/';
    }
  })() : rawPage;
  const referrerRaw = String(payload.referrer || req.get('Referer') || '');
  const referrer = referrerRaw && referrerRaw.startsWith('http') ? (() => {
    try {
      return new URL(referrerRaw).hostname;
    } catch (_) {
      return 'Direct';
    }
  })() : (referrerRaw ? referrerRaw : 'Direct');
  const visitorKey = `${remoteIp || 'unknown'}:${String(userAgent).slice(0, 80)}`;

  analyticsEvents.push({
    id: Date.now() + Math.random().toString(16).slice(2, 8),
    timestamp: new Date().toISOString(),
    dayKey: new Date().toISOString().slice(0, 10),
    page: page || '/',
    referrer,
    visitorKey
  });

  if (analyticsEvents.length > MAX_ANALYTICS_EVENTS) {
    analyticsEvents.shift();
  }

  res.json({ ok: true });
});
app.get('/api/analytics/summary', requireAuthToken, requireOwner, (req, res) => {
  res.json(buildAnalyticsSummary());
});
app.get('/contribute', (req, res) => res.redirect(301, '/chat'));
app.get('/contribute/', (req, res) => res.redirect(301, '/chat'));
app.get('/contribute.html', (req, res) => res.redirect(301, '/chat'));
app.use((req, res, next) => {
  if (req.path === '/contribute' || req.path === '/contribute.html' || req.path === '/contribute/') {
    return res.redirect(301, '/chat');
  }
  next();
});

app.use(express.static(path.join(__dirname, 'public')));

const messages = [];
const messageAuthors = new WeakMap();
const privateReactions = new Map();
const REACTION_EMOJIS = ['👍', '❤️', '😂', '😮', '😡'];

function trackPrivateMessage(id, ...socketIds) {
  privateReactions.set(id, { id, members: new Set(socketIds), reactions: {} });
  if (privateReactions.size > 1000) privateReactions.delete(privateReactions.keys().next().value);
}
const users = new Map();
const robotUser = { id: 'robot', username: ROBOT_NAME, role: 'bot' };
const QUIZ_INVITE_DURATION_MS = 5 * 60 * 1000;
let activeQuizInvite = null;
let quizInviteExpiryTimer = null;
const DAILY_QUIZ_TIME_ZONE = 'Europe/Bratislava';
const DAILY_QUIZ_JOIN_WINDOW_MS = 15 * 60 * 1000;
let activeDailyQuiz = null;
let lastDailyQuizKey = null;
const ticTacToeGames = new Map();
const ticTacToeInviteTokens = new Map();
const TICTACTOE_INVITE_TTL_MS = 24 * 60 * 60 * 1000;
const googleOAuthStates = new Map();
const GOOGLE_OAUTH_CALLBACK_PATH = '/auth/google/callback';
const GOOGLE_OAUTH_STATE_TTL_MS = 10 * 60 * 1000;
const banList = new Map();
const authTokens = new Map();
const moderationReports = [];
const appeals = [];
const moderationNotifications = [];
const moderationHistory = [];
function readLocalSecret(key) {
  if (process.env[key]) return String(process.env[key]);
  try {
    const raw = require('fs').readFileSync(path.join(__dirname, '.env'), 'utf8');
    const line = raw.split(/\r?\n/).find((entry) => entry.startsWith(`${key}=`));
    return line ? line.slice(key.length + 1).trim() : '';
  } catch (error) {
    return '';
  }
}
const accountsFilePath = readLocalSecret('CHAT_ACCOUNTS_FILE') || path.join(__dirname, 'private', 'accounts.json');
const accounts = loadAccountStore(accountsFilePath);
const googleOAuthClientId = readLocalSecret('GOOGLE_CLIENT_ID').trim();
const bingo = createBingo({
  io: members,
  users,
  filePath: path.join(path.dirname(accountsFilePath), 'diamonds.json'),
  accountKey: (name) => String(name || '').trim().toLocaleLowerCase('en-US'),
  onDiamonds: () => broadcastUserList()
});
const animationContest = createAnimationContest({
  io: members,
  users,
  accountKey: (name) => String(name || '').trim().toLocaleLowerCase('en-US'),
  addDiamonds: (name) => bingo.addDiamonds(name)
});
const googleOAuthClientSecret = readLocalSecret('GOOGLE_CLIENT_SECRET').trim();
const robotApiOptions = {
  apiKey: readLocalSecret('ROBOT_API_KEY') || readLocalSecret('OPENAI_API_KEY'),
  apiBase: readLocalSecret('ROBOT_API_BASE'),
  model: readLocalSecret('ROBOT_MODEL')
};
const googleOAuthRedirectUri = readLocalSecret('GOOGLE_REDIRECT_URI').trim();
if (!Array.from(accounts.values()).some((account) => account.role === 'owner')) {
  console.warn('No owner account is configured. Run npm run accounts:init before granting moderator roles.');
}
const weeklyChallengeFilePath = readLocalSecret('CHAT_WEEKLY_CHALLENGE_FILE') || path.join(__dirname, 'private', 'weekly-challenge.json');
const weeklyChallengeRecords = loadWeeklyChallengeStore(weeklyChallengeFilePath);
const moderationPanelUnlocks = new Map();
const moderationPanelFailures = new Map();
const { canModerateAction } = require('./moderation');
const resetEmailTransporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: Number(process.env.SMTP_PORT || 587),
  secure: false,
  auth: {
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || ''
  }
});
const antivirusStrikes = new Map();
const usernamePattern = /^[\p{L}0-9_]{3,20}$/u;

const curseWords = ['hovno', 'kurva', 'kokot', 'sranie', 'sračky', 'debil', 'blbec', 'piča', 'chuj', 'zmetok', 'sprostost', 'nadavka', 'nadávka', 'fuck', 'shit', 'bitch', 'asshole', 'damn', 'crap', 'fucker', 'motherfucker', 'slut', 'whore'];
const curseWordsSet = new Set(curseWords);
const MAX_MESSAGE_LENGTH = 280;
const MAX_ROOM_LENGTH = 40;
const MAX_USERNAME_LENGTH = 20;
const SUSPICIOUS_PATTERN = /(?:javascript:|vbscript:|data:|<script|on\w+\s*=)/i;
const SECURITY_BANNER = '🛡 Bezpečnostná ochrana';
const SECURITY_PROTECTIONS = ['rate limiting', 'helmet headers', 'súborové filtry', 'zabanovanie podozrivých používateľov', 'blokovanie škodlivých skriptov', 'kontrola vstupov'];
const ANTIVIRUS_DANGEROUS_PATTERN = /(?:<script\b|<iframe\b|<svg\b|javascript:|data:text\/html|onerror\s*=|onload\s*=|document\.(cookie|location)|window\.(location|open)|localStorage|sessionStorage|eval\(|fromcharcode\(|atob\(|\b(?:cmd|powershell|bash|sh)\b|\b(?:wget|curl|nc|python|perl)\b|\b(?:mshta|rundll32)\b|\.(?:exe|bat|ps1|cmd)\b|__proto__|constructor\.constructor)/i;
const ANTIVIRUS_MAX_STRIKES = 3;
const ANTIVIRUS_STRIKE_WINDOW_MS = 30 * 60 * 1000;
const MAX_PROFILE_AVATAR_DATA_URL_LENGTH = 90 * 1024;
const MAX_PROFILE_AVATAR_BYTES = 64 * 1024;

function normalizeProfileAvatar(value) {
  if (value === '' || value === null) return { ok: true, avatarDataUrl: null };
  if (typeof value !== 'string' || value.length > MAX_PROFILE_AVATAR_DATA_URL_LENGTH) return { ok: false };
  const match = /^data:image\/(?:jpeg|png|webp);base64,([A-Za-z0-9+/]+={0,2})$/.exec(value);
  if (!match) return { ok: false };
  const imageBytes = Buffer.from(match[1], 'base64');
  if (imageBytes.length > MAX_PROFILE_AVATAR_BYTES || imageBytes.toString('base64') !== match[1]) return { ok: false };
  return { ok: true, avatarDataUrl: value };
}

function normalizePrivateReplyReference(value) {
  if (!value || typeof value !== 'object') return null;
  const id = String(value.id || '').slice(0, 40);
  const username = String(value.username || '').trim().slice(0, MAX_USERNAME_LENGTH);
  const text = String(value.text || '').slice(0, MAX_MESSAGE_LENGTH);
  if (!id || !username || !text) return null;
  return {
    id,
    username,
    text,
    private: Boolean(value.private),
    unavailable: value.unavailable === true
  };
}

function sanitizeProfanity(text) {
  if (!text) return text;
  return text.replace(/\b([a-zA-ZáäčďéíĺľňóôŕšťúýžÁÄČĎÉÍĹĽŇÓÔŔŠŤÚÝŽ]+)\b/g, (match) => {
    const lower = match.toLowerCase();
    if (curseWordsSet.has(lower)) {
      return '#'.repeat(match.length);
    }
    return match;
  });
}

let moderationSequence = 1;

function createModerationId(prefix) {
  const next = moderationSequence++;
  return `${prefix}-${String(next).padStart(4, '0')}`;
}

function recordModerationEvent(event) {
  moderationHistory.push({
    id: `HIST-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp: new Date().toISOString(),
    ...event
  });
  if (moderationHistory.length > 200) moderationHistory.shift();
}

function addModerationNotification(notification) {
  const entry = {
    id: notification.id || `NOT-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    createdAt: new Date().toISOString(),
    readBy: [],
    ...notification
  };
  moderationNotifications.push(entry);
  if (moderationNotifications.length > 200) moderationNotifications.shift();
  const humanModerators = Array.from(users.values()).filter((user) => user && hasModerationPanelRole(user.role));
  humanModerators.forEach((user) => {
    const socket = io.sockets.sockets.get(user.id);
    if (socket && isModerationPanelUnlocked(socket.id)) {
      socket.emit('moderation-notification', entry);
      socket.emit('moderation-sound', { type: entry.type || 'alert' });
    }
  });
  return entry;
}

function getModeratorStateForRole(role) {
  const activeReports = moderationReports.slice().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  const sortedAppeals = appeals.slice().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  const summary = {
    totalReports: activeReports.length,
    totalAppeals: sortedAppeals.length,
    openAppeals: sortedAppeals.filter((item) => item.status === 'pending' || item.status === 'review').length,
    totalActions: moderationHistory.length,
    activeUsers: users.size,
    totalMessages: messages.length
  };

  return {
    role,
    summary,
    reports: activeReports,
    appeals: sortedAppeals,
    notifications: moderationNotifications,
    history: moderationHistory.slice().sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp)),
    stats: summary
  };
}

function isModerationPanelUnlocked(socketId) {
  const until = moderationPanelUnlocks.get(socketId);
  if (!until || Date.now() > until) {
    if (until) moderationPanelUnlocks.delete(socketId);
    return false;
  }
  return true;
}

function hasModerationPanelRole(role) {
  return ['owner', 'admin', 'moderator'].includes(role);
}

function broadcastModerationState() {
  const targets = Array.from(users.values()).filter((user) => user && hasModerationPanelRole(user.role));
  targets.forEach((user) => {
    const socket = io.sockets.sockets.get(user.id);
    if (socket && isModerationPanelUnlocked(socket.id)) {
      socket.emit('moderation-center-state', getModeratorStateForRole(user.role));
    }
  });
}

function buildAnalyticsSummary() {
  const now = new Date();
  const todayKey = now.toISOString().slice(0, 10);
  const pageCounts = {};
  const referrerCounts = {};
  const uniqueVisitors = new Set();
  const todayVisitors = new Set();

  analyticsEvents.forEach((event) => {
    uniqueVisitors.add(event.visitorKey);
    if (event.dayKey === todayKey) {
      todayVisitors.add(event.visitorKey);
    }

    const page = event.page || '/';
    pageCounts[page] = (pageCounts[page] || 0) + 1;

    const source = event.referrer || 'Direct';
    referrerCounts[source] = (referrerCounts[source] || 0) + 1;
  });

  return {
    totalViews: analyticsEvents.length,
    uniqueVisitors: uniqueVisitors.size,
    todayViews: analyticsEvents.filter((event) => event.dayKey === todayKey).length,
    todayVisitors: todayVisitors.size,
    topPages: Object.entries(pageCounts).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([page, count]) => ({ page, count })),
    referrers: Object.entries(referrerCounts).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([source, count]) => ({ source, count })),
    recent: analyticsEvents.slice(-8).reverse().map((event) => ({
      page: event.page,
      timestamp: event.timestamp,
      referrer: event.referrer || 'Direct',
      visitor: event.visitorKey.slice(0, 12)
    }))
  };
}

function getVisibleUsers() {
  const list = Array.from(users.values());
  const hasRobot = list.some((user) => user && user.username === ROBOT_NAME);
  if (!hasRobot) {
    list.push(robotUser);
  }
  return list.map((user) => ({ ...user, diamonds: bingo.diamondsFor(user.username) }));
}

function sendDailyQuizInvitation(targetUser) {
  const targetSocket = io.sockets.sockets.get(targetUser.id);
  if (!targetSocket) return;

  const inviteText = `Ahoj ${targetUser.username}! Denný kvíz má 25 otázok a začína každý deň o 9:00. Napíš ÁNO a otvorím pozvánku v Google Kalendári.`;
  const payload = {
    id: Date.now() + Math.random(),
    from: ROBOT_NAME,
    to: targetUser.username,
    text: inviteText,
    timestamp: new Date().toISOString(),
    self: false,
    dailyQuizInvite: true
  };
  trackPrivateMessage(payload.id, targetUser.id);
  targetSocket.emit('receive-private-message', payload);
}

function broadcastUserList() {
  members.emit('user-list', getVisibleUsers());
}

function pruneTicTacToeGames() {
  const now = Date.now();
  ticTacToeGames.forEach((game, gameId) => {
    if (now - game.createdAt <= TICTACTOE_INVITE_TTL_MS) return;
    ticTacToeGames.delete(gameId);
    ticTacToeInviteTokens.delete(game.token);
  });
}

function sendTicTacToeGameState(game) {
  const playerIds = [game.hostSocketId, game.opponentSocketId].filter((id) => id && id !== 'robot');
  playerIds.forEach((playerId) => {
    const playerSocket = io.sockets.sockets.get(playerId);
    if (!playerSocket) return;
    playerSocket.emit('tic-tac-toe:state', {
      gameId: game.id,
      gameName: 'Piškvorky',
      mode: game.mode,
      inviteToken: playerId === game.hostSocketId && game.mode === 'external' && game.status === 'waiting' ? game.token : null,
      hostName: game.hostName,
      opponentName: game.opponentName || 'Čaká sa na spoluhráča',
      board: [...game.board],
      turn: game.turn,
      status: game.status,
      winner: game.winner,
      yourSymbol: playerId === game.hostSocketId ? 'X' : 'O'
    });
  });
}

function acknowledgeGameEvent(acknowledge, result) {
  if (typeof acknowledge === 'function') acknowledge(result);
}

function maybeStartDailyQuiz() {
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-GB', {
    timeZone: DAILY_QUIZ_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23'
  }).formatToParts(new Date()).map((part) => [part.type, part.value]));
  const dailyKey = `${parts.year}-${parts.month}-${parts.day}`;

  if (activeDailyQuiz && activeDailyQuiz.expiresAt <= Date.now()) activeDailyQuiz = null;
  if (parts.hour !== '09' || Number(parts.minute) > 5 || lastDailyQuizKey === dailyKey) return;

  lastDailyQuizKey = dailyKey;
  activeDailyQuiz = {
    dailyKey,
    expiresAt: Date.now() + DAILY_QUIZ_JOIN_WINDOW_MS
  };
  members.emit('quiz:daily-start', { dailyKey });
}

const dailyQuizScheduler = setInterval(maybeStartDailyQuiz, 5000);
dailyQuizScheduler.unref?.();
maybeStartDailyQuiz();

async function maybeRobotReply(authorUsername, roomName, text) {
  if (!text || authorUsername === ROBOT_NAME) return;

  const normalized = String(text).trim();
  const shouldReact = /(ahoj|hello|hi|dobrý deň|dobry den|zdravo|nazdar|servus|ciao|robot|ako sa|čo robíš|co robis|kde si|chceš|chces|\?)/i.test(normalized);
  if (!shouldReact) return;

  const reply = await generateRobotReplyFromApi(normalized, robotApiOptions);
  if (!reply) return;

  const botMessage = {
    id: Date.now() + Math.floor(Math.random() * 10000),
    username: ROBOT_NAME,
    text: reply,
    timestamp: new Date().toISOString(),
    room: normalizeRoomName(roomName || 'Spoločná'),
    reactions: {}
  };

  io.to(roomChannel(botMessage.room)).emit('receive-message', botMessage);
}

function cleanBans() {
  const now = Date.now();
  for (const [username, expires] of banList.entries()) {
    if (expires <= now) {
      banList.delete(username);
    }
  }
}

function isBanned(username) {
  cleanBans();
  return banList.has(username.toLowerCase());
}

function getUserSocketsByName(username) {
  const lookup = String(username || '').trim().toLowerCase();
  if (!lookup) return [];

  const matches = [];
  for (const [socketId, user] of users.entries()) {
    if (!user || !user.username) continue;
    if (user.username.toLowerCase() !== lookup) continue;

    const socket = io.sockets.sockets.get(socketId);
    if (socket) {
      matches.push({ id: socketId, socket, user });
    }
  }
  return matches;
}

function applyBanForUser(username, hours, reason, initiatorName) {
  const safeName = String(username || '').trim();
  if (!safeName) return;

  const banHours = Number.isFinite(hours) && hours > 0 ? Math.min(Math.floor(hours), 240) : 24;
  const startedAt = Date.now();
  const expires = startedAt + banHours * 60 * 60 * 1000;
  banList.set(safeName.toLowerCase(), expires);

  const banScreenData = buildBanScreenData({
    username: safeName,
    reason,
    hours: banHours,
    startedAt,
    initiator: initiatorName || 'Moderátor'
  });

  const sockets = getUserSocketsByName(safeName);
  sockets.forEach(({ socket, id }) => {
    socket.emit('system-message', `Bol si ${reason} na ${banHours} hodín.`);
    socket.emit('ban-screen', banScreenData);
    setTimeout(() => {
      socket.disconnect(true);
      users.delete(id);
    }, 120);
  });

  if (initiatorName) {
    members.emit('system-message', `${initiatorName} ${reason} ${safeName} na ${banHours} hodín.`);
  }

  broadcastUserList();
}

function normalizeUsername(value) {
  return (value || '').toString().trim();
}

function normalizeRoomName(value) {
  return (value || '').toString().trim().replace(/\s+/g, ' ').slice(0, 40) || 'Spoločná';
}

function formatChatTimestamp(value) {
  const date = value ? new Date(value) : new Date();
  return date.toLocaleString('sk-SK', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });
}

function sanitizeChatText(text) {
  if (typeof text !== 'string') return '';
  let cleaned = text.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, ' ');
  cleaned = cleaned.replace(/<[^>]*>/g, ' ');
  cleaned = cleaned.replace(/javascript:/gi, '');
  cleaned = cleaned.replace(/on\w+=/gi, '');
  cleaned = cleaned.replace(/\s+/g, ' ').trim();
  return cleaned.slice(0, MAX_MESSAGE_LENGTH);
}

function containsSuspiciousPayload(value) {
  if (value == null) return false;
  if (typeof value === 'string') {
    return SUSPICIOUS_PATTERN.test(value) || ANTIVIRUS_DANGEROUS_PATTERN.test(value);
  }
  if (typeof value === 'object') {
    try {
      return containsSuspiciousPayload(JSON.stringify(value));
    } catch (_) {
      return false;
    }
  }
  return false;
}

function detectDangerousContent(text) {
  const value = String(text || '').trim();
  if (!value) return null;
  if (!ANTIVIRUS_DANGEROUS_PATTERN.test(value)) return null;
  return {
    reason: 'detegovaný podozrivý skript/škodlivý príkaz',
    preview: value.slice(0, 80)
  };
}

function getAntivirusState(username) {
  const key = normalizeUsername(username).toLowerCase();
  if (!key) return { strikes: 0, expiresAt: 0 };

  const current = antivirusStrikes.get(key);
  if (!current) return { strikes: 0, expiresAt: 0 };

  if (current.expiresAt <= Date.now()) {
    antivirusStrikes.delete(key);
    return { strikes: 0, expiresAt: 0 };
  }
  return current;
}

function notifyAdminsSecurity(message) {
  for (const [socketId, user] of users.entries()) {
    if (!user || user.role !== 'admin') continue;
    const targetSocket = io.sockets.sockets.get(socketId);
    if (targetSocket) {
      targetSocket.emit('system-message', message);
    }
  }
}

function getSecurityStatus(username) {
  const state = getAntivirusState(username);
  return {
    ok: true,
    active: true,
    level: '10000000909%',
    message: `${SECURITY_BANNER}\nAktívne ochrany: ${SECURITY_PROTECTIONS.join(', ')}\nTvoje varovania: ${state.strikes || 0}/${ANTIVIRUS_MAX_STRIKES}.`
  };
}

function registerAntivirusStrike(socket, user, threat) {
  const key = normalizeUsername(user.username).toLowerCase();
  if (!key) return;

  const current = getAntivirusState(user.username);
  const nextStrikes = Number(current.strikes || 0) + 1;
  antivirusStrikes.set(key, {
    strikes: nextStrikes,
    expiresAt: Date.now() + ANTIVIRUS_STRIKE_WINDOW_MS
  });

  socket.emit('system-message', `${SECURITY_BANNER} · zablokoval správu (${threat.reason}). Pokus ${nextStrikes}/${ANTIVIRUS_MAX_STRIKES}.`);
  notifyAdminsSecurity(`${SECURITY_BANNER} · ${user.username} poslal podozrivý obsah (${threat.reason}).`);

  if (nextStrikes < ANTIVIRUS_MAX_STRIKES) {
    return;
  }

  const banHours = 24;
  const banUntil = Date.now() + banHours * 60 * 60 * 1000;
  banList.set(key, banUntil);

  socket.emit('system-message', `${SECURITY_BANNER} · podozrivá aktivita bola zaznamenaná. Získal si automatický ban na ${banHours} hodín.`);
  socket.emit('security-banner', {
    ok: true,
    active: true,
    level: '10000000909%',
    message: `${SECURITY_BANNER}\nAutomatický ban: ${banHours} hodín. Pokus o ďalšie útoky bude okamžite zablokovaný.`
  });
  socket.disconnect(true);
  notifyAdminsSecurity(`${SECURITY_BANNER} · ${user.username} bol automaticky zabanovaný na ${banHours} hodín kvôli opakovanému podozrivému obsahu.`);
}

function isValidUsername(username) {
  return usernamePattern.test(username);
}

function createSocketThrottle(limit, windowMs) {
  const timestamps = [];
  return () => {
    const now = Date.now();
    while (timestamps.length && timestamps[0] <= now - windowMs) {
      timestamps.shift();
    }
    if (timestamps.length >= limit) {
      return false;
    }
    timestamps.push(now);
    return true;
  };
}

function normalizePassword(value) {
  return (value || '').toString().trim();
}

function createAuthToken(username) {
  const token = crypto.randomBytes(32).toString('hex');
  authTokens.set(token, {
    username,
    isAccount: accounts.has(accountKey(username)),
    expiresAt: Date.now() + 24 * 60 * 60 * 1000
  });
  return token;
}

function getGoogleOAuthConfiguration() {
  if (!googleOAuthClientId || !googleOAuthClientSecret || !googleOAuthRedirectUri) return null;
  try {
    const redirectUrl = new URL(googleOAuthRedirectUri);
    const localHost = ['localhost', '127.0.0.1', '[::1]'].includes(redirectUrl.hostname);
    if (redirectUrl.pathname !== GOOGLE_OAUTH_CALLBACK_PATH || redirectUrl.search || redirectUrl.hash) return null;
    if (redirectUrl.protocol !== 'https:' && !(redirectUrl.protocol === 'http:' && localHost)) return null;
    return { clientId: googleOAuthClientId, clientSecret: googleOAuthClientSecret, redirectUri: googleOAuthRedirectUri };
  } catch (_) {
    return null;
  }
}

function getRequestCookie(req, name) {
  const cookies = String(req.headers.cookie || '').split(';');
  const cookie = cookies.map((part) => part.trim()).find((part) => part.startsWith(`${name}=`));
  return cookie ? cookie.slice(name.length + 1) : '';
}

function setGoogleOAuthStateCookie(res, state, secure) {
  const secureAttribute = secure ? '; Secure' : '';
  res.setHeader('Set-Cookie', `google_oauth_state=${state}; Max-Age=600; Path=${GOOGLE_OAUTH_CALLBACK_PATH}; HttpOnly; SameSite=Lax${secureAttribute}`);
}

function clearGoogleOAuthStateCookie(res, secure) {
  const secureAttribute = secure ? '; Secure' : '';
  res.setHeader('Set-Cookie', `google_oauth_state=; Max-Age=0; Path=${GOOGLE_OAUTH_CALLBACK_PATH}; HttpOnly; SameSite=Lax${secureAttribute}`);
}

function redirectGoogleOAuthError(res, error) {
  const target = new URL('/', 'http://localhost');
  target.searchParams.set('google_auth_error', error);
  res.redirect(303, `${target.pathname}${target.search}`);
}

function getGoogleUsername(profile) {
  const profileName = profile.given_name || profile.name || String(profile.email || '').split('@')[0];
  let base = Array.from(String(profileName).normalize('NFKC').replace(/[^\p{L}0-9_]/gu, '')).slice(0, 20).join('');
  if (Array.from(base).length < 3) base = 'GoogleUser';

  for (let suffixNumber = 1; suffixNumber < 1000000; suffixNumber += 1) {
    const suffix = suffixNumber === 1 ? '' : String(suffixNumber);
    const stem = Array.from(base).slice(0, 20 - Array.from(suffix).length).join('');
    const username = `${stem}${suffix}`;
    if (!accounts.has(accountKey(username))) return username;
  }
  throw new Error('Nepodarilo sa vytvoriť jedinečnú prezývku.');
}

async function findOrCreateGoogleAccount(profile) {
  const existing = Array.from(accounts.values()).find((account) => account.googleSubject === profile.sub);
  if (existing) return existing;

  const username = getGoogleUsername(profile);
  const passwordHash = await bcrypt.hash(crypto.randomBytes(32).toString('base64url'), 10);
  const existingAfterHash = Array.from(accounts.values()).find((account) => account.googleSubject === profile.sub);
  if (existingAfterHash) return existingAfterHash;

  const uniqueUsername = accounts.has(accountKey(username)) ? getGoogleUsername(profile) : username;
  const account = { username: uniqueUsername, passwordHash, role: 'user', googleSubject: profile.sub };
  const key = accountKey(uniqueUsername);
  accounts.set(key, account);
  try {
    saveAccountStore(accountsFilePath, accounts);
  } catch (error) {
    accounts.delete(key);
    throw new Error('Google účet sa nepodarilo bezpečne uložiť.');
  }
  revokeGuestSessionsForUsername(uniqueUsername);
  return account;
}

function sendGoogleOAuthSuccess(res, account) {
  const token = createAuthToken(account.username);
  recordLeaderboardEntry(account.username);
  const nonce = crypto.randomBytes(18).toString('base64');
  const safeJson = (value) => JSON.stringify(value).replace(/[<>&]/g, (character) => ({
    '<': '\\u003c',
    '>': '\\u003e',
    '&': '\\u0026'
  })[character]);
  res.setHeader('Content-Security-Policy', `default-src 'none'; script-src 'nonce-${nonce}'; base-uri 'none'; frame-ancestors 'none'`);
  res.type('html').send(`<!doctype html><html lang="sk"><meta charset="utf-8"><title>Prihlásenie</title><body><p>Prihlasujem ťa…</p><script nonce="${nonce}">try{localStorage.setItem('chatUsername',${safeJson(account.username)});localStorage.setItem('chatRegistered','true');localStorage.setItem('chatAuthToken',${safeJson(token)});localStorage.setItem('chatUserRole',${safeJson(account.role || 'user')});location.replace('/chat')}catch(e){document.body.textContent='Prihlásenie sa nepodarilo. Vráť sa na úvodnú stránku a skús to znova.'}</script></body></html>`);
}

function hasSmtpConfiguration() {
  return Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
}

async function sendPasswordResetEmail(account, resetCode) {
  const resetMessage = `Ahoj ${account.username},\n\nTvoje nové dočasné heslo je: ${resetCode}\n\nPo prihlásení sa môžeš prihlásiť a zmeniť ho v nastaveniach alebo po prihlásení.\n\nOddych Chat`;

  if (!hasSmtpConfiguration()) {
    console.log(`[password-reset] fallback email delivery for ${account.email}: ${resetCode}`);
    return { delivered: false, fallback: true, resetCode };
  }

  try {
    await resetEmailTransporter.sendMail({
      from: process.env.SMTP_FROM || process.env.SMTP_USER,
      to: account.email,
      subject: 'Oddych Chat – obnovenie hesla',
      text: resetMessage
    });
    return { delivered: true, fallback: false, resetCode };
  } catch (error) {
    console.error('[password-reset] email send failed', error.message);
    return { delivered: false, fallback: true, resetCode };
  }
}

function cleanupAuthTokens() {
  const now = Date.now();
  let expiredSession = false;
  for (const [token, record] of authTokens.entries()) {
    if (!record || record.expiresAt <= now) {
      authTokens.delete(token);
      for (const socket of io.sockets.sockets.values()) {
        if (socket.data.authToken !== token) continue;
        socket.emit('auth-required');
        users.delete(socket.id);
        socket.disconnect(true);
        expiredSession = true;
      }
    }
  }
  if (expiredSession) broadcastUserList();
}
const authTokenCleanupTimer = setInterval(cleanupAuthTokens, 60 * 1000);
authTokenCleanupTimer.unref();

function revokeGuestSessionsForUsername(username) {
  const key = accountKey(username);
  let revoked = false;
  for (const socket of io.sockets.sockets.values()) {
    const activeUser = users.get(socket.id);
    if (!activeUser || accountKey(activeUser.username) !== key) continue;
    const session = authTokens.get(socket.data.authToken);
    if (session && session.isAccount) continue;
    socket.emit('auth-required');
    users.delete(socket.id);
    socket.disconnect(true);
    revoked = true;
  }
  if (revoked) broadcastUserList();
}

function requireAuthToken(req, res, next) {
  cleanupAuthTokens();
  const token = normalizePassword(req.headers['x-auth-token']);
  if (!token || !authTokens.has(token)) {
    res.status(401).json({ ok: false, message: 'Neplatné prihlásenie.' });
    return;
  }
  req.authToken = token;
  req.authRecord = authTokens.get(token);
  next();
}

function requireOwner(req, res, next) {
  const account = req.authRecord.isAccount ? accounts.get(accountKey(req.authRecord.username)) : null;
  if (!account || account.role !== 'owner') {
    res.status(403).json({ ok: false, message: 'Štatistiky môže vidieť iba správca.' });
    return;
  }
  next();
}

class ConsentRequiredError extends Error {
  constructor() {
    super('Pred vstupom vyber svoj vek. Ak máš menej ako 16 rokov, potrebuješ súhlas rodiča.');
    this.code = 'consent_required';
  }
}

// Returns the age declaration from the request, or null when it is missing or incomplete.
function readConsent(body) {
  const ageGroup = body && body.ageGroup;
  if (ageGroup === '16plus') return { ageGroup, parentConsent: false, at: new Date().toISOString() };
  if (ageGroup === 'under16' && body.parentConsent === true) {
    return { ageGroup, parentConsent: true, at: new Date().toISOString() };
  }
  return null;
}

function sendEntryError(res, error, fallback) {
  if (error.code === 'consent_required') {
    res.status(428).json({ ok: false, code: error.code, message: error.message });
    return;
  }
  res.status(400).json({ ok: false, message: error.message || fallback });
}

// Google sign-in does not ask for this declaration yet; add it there before enabling Google sign-in.
function requireAccountConsent(account, consent) {
  if (account.consent) return;
  if (!consent) throw new ConsentRequiredError();
  account.consent = consent;
  try {
    saveAccountStore(accountsFilePath, accounts);
  } catch (error) {
    delete account.consent;
    throw new Error('Účet sa nepodarilo bezpečne uložiť.');
  }
}

async function authenticateEntry({ username, password, consent = null, allowGuest = false, createAccount = false }) {
  const normalizedUsername = normalizeUsername(username);
  const passwordValue = normalizePassword(password);

  if (!isValidUsername(normalizedUsername)) {
    throw new Error('Meno musí mať 3 až 20 znakov a môže obsahovať iba písmená, čísla alebo _.');
  }
  if (passwordValue.length > 128) throw new Error('Heslo môže mať najviac 128 znakov.');

  const normalizedKey = accountKey(normalizedUsername);
  const existingAccount = accounts.get(normalizedKey);
  if (existingAccount) {
    if (!passwordValue || !existingAccount.passwordHash) {
      throw new Error('Tento účet vyžaduje heslo.');
    }
    const passwordOk = await bcrypt.compare(passwordValue, existingAccount.passwordHash);
    if (!passwordOk) throw new Error('Nesprávne heslo.');
    requireAccountConsent(existingAccount, consent);
    return {
      ok: true,
      created: false,
      username: existingAccount.username,
      role: existingAccount.role,
      isAccount: true
    };
  }

  if (!passwordValue) {
    if (!allowGuest) throw new Error('Účet s touto prezývkou neexistuje. Najprv sa zaregistruj.');
    if (!consent) throw new ConsentRequiredError();
    return { ok: true, created: false, username: normalizedUsername, role: null, isAccount: false };
  }
  if (!createAccount) throw new Error('Účet s touto prezývkou neexistuje. Najprv sa zaregistruj.');
  if (passwordValue.length < MIN_PASSWORD_LENGTH || passwordValue.length > 128) {
    throw new Error(`Heslo musí mať ${MIN_PASSWORD_LENGTH} až 128 znakov.`);
  }
  if (!consent) throw new ConsentRequiredError();

  const passwordHash = await bcrypt.hash(passwordValue, 10);
  if (accounts.has(normalizedKey)) throw new Error('Účet s touto prezývkou už existuje.');
  const newAccount = { username: normalizedUsername, passwordHash, role: 'user', consent };
  const recoveryCode = issueRecoveryCode(newAccount);
  accounts.set(normalizedKey, newAccount);
  try {
    saveAccountStore(accountsFilePath, accounts);
  } catch (error) {
    accounts.delete(normalizedKey);
    throw new Error('Účet sa nepodarilo bezpečne uložiť.');
  }
  revokeGuestSessionsForUsername(normalizedUsername);
  return {
    ok: true,
    created: true,
    recoveryCode,
    username: newAccount.username,
    role: newAccount.role,
    isAccount: true
  };
}

async function registerAccount(username, password, consent) {
  const normalizedUsername = normalizeUsername(username);
  const passwordValue = normalizePassword(password);
  if (!isValidUsername(normalizedUsername)) {
    throw new Error('Meno musí mať 3 až 20 znakov a môže obsahovať iba písmená, čísla alebo _.');
  }
  if (passwordValue.length < MIN_PASSWORD_LENGTH || passwordValue.length > 128) {
    throw new Error(`Heslo musí mať ${MIN_PASSWORD_LENGTH} až 128 znakov.`);
  }

  const key = accountKey(normalizedUsername);
  if (accounts.has(key)) throw new Error('Účet s touto prezývkou už existuje.');
  if (!consent) throw new ConsentRequiredError();

  const passwordHash = await bcrypt.hash(passwordValue, 10);
  if (accounts.has(key)) throw new Error('Účet s touto prezývkou už existuje.');
  const account = { username: normalizedUsername, passwordHash, role: 'user', consent };
  const recoveryCode = issueRecoveryCode(account);
  accounts.set(key, account);
  try {
    saveAccountStore(accountsFilePath, accounts);
  } catch (error) {
    accounts.delete(key);
    throw new Error('Účet sa nepodarilo bezpečne uložiť.');
  }
  revokeGuestSessionsForUsername(normalizedUsername);
  return { account, recoveryCode };
}

function revokeAccountSessions(username) {
  const key = accountKey(username);
  let revoked = false;
  for (const [token, record] of authTokens.entries()) {
    if (!record.isAccount || accountKey(record.username) !== key) continue;
    authTokens.delete(token);
    for (const socket of io.sockets.sockets.values()) {
      if (socket.data.authToken !== token) continue;
      socket.emit('auth-required');
      users.delete(socket.id);
      socket.disconnect(true);
      revoked = true;
    }
  }
  if (revoked) broadcastUserList();
}

async function changeAccountPassword(username, currentPassword, newPassword) {
  const invalidCredentials = 'Nesprávna prezývka alebo aktuálne heslo.';
  const account = accounts.get(accountKey(username));
  if (!account || !currentPassword || currentPassword.length > 128) throw new Error(invalidCredentials);
  const previousHash = account.passwordHash;
  if (!await bcrypt.compare(currentPassword, previousHash)) throw new Error(invalidCredentials);
  if (newPassword === currentPassword) throw new Error('Nové heslo musí byť iné ako aktuálne.');
  return setAccountPassword(account, newPassword, previousHash, invalidCredentials);
}

function hashRecoveryCode(code) {
  return crypto.createHash('sha256').update(String(code).replace(/[^a-f0-9]/gi, '').toUpperCase()).digest('hex');
}

function issueRecoveryCode(account) {
  const code = crypto.randomBytes(10).toString('hex').toUpperCase().match(/.{4}/g).join('-');
  account.recoveryHash = hashRecoveryCode(code);
  return code;
}

async function resetAccountPassword(username, recoveryCode, newPassword) {
  const invalidCredentials = 'Nesprávna prezývka alebo záchranný kód.';
  const account = accounts.get(accountKey(username));
  const expected = Buffer.from((account && account.recoveryHash) || '0'.repeat(64), 'hex');
  const matches = crypto.timingSafeEqual(Buffer.from(hashRecoveryCode(recoveryCode), 'hex'), expected);
  if (!account || !account.recoveryHash || !matches) throw new Error(invalidCredentials);
  return setAccountPassword(account, newPassword, account.passwordHash, invalidCredentials);
}

async function setAccountPassword(account, newPassword, verifiedHash, invalidCredentials) {
  if (newPassword.length < MIN_PASSWORD_LENGTH || newPassword.length > 128) throw new Error(`Nové heslo musí mať ${MIN_PASSWORD_LENGTH} až 128 znakov.`);
  const passwordHash = await bcrypt.hash(newPassword, 10);
  if (account.passwordHash !== verifiedHash) throw new Error(invalidCredentials);
  const previousRecoveryHash = account.recoveryHash;
  account.passwordHash = passwordHash;
  const recoveryCode = issueRecoveryCode(account);
  try {
    saveAccountStore(accountsFilePath, accounts);
  } catch (error) {
    account.passwordHash = verifiedHash;
    account.recoveryHash = previousRecoveryHash;
    throw new Error('Heslo sa nepodarilo bezpečne uložiť.');
  }
  revokeAccountSessions(account.username);
  return recoveryCode;
}

app.post('/api/enter', loginLimiter, async (req, res) => {
  try {
    const username = normalizeUsername(req.body && req.body.username ? req.body.username : '');
    const password = normalizePassword(req.body && req.body.password ? req.body.password : '');

    if (containsSuspiciousPayload({ username, password })) {
      res.status(400).json({ ok: false, message: 'Neplatná požiadavka.' });
      return;
    }

    const result = await authenticateEntry({ username, password, consent: readConsent(req.body), allowGuest: true, createAccount: true });
    const token = createAuthToken(result.username);
    authTokens.get(token).isAccount = result.isAccount;
    recordLeaderboardEntry(result.username);

    res.json({ ok: true, created: result.created, token, username: result.username, role: result.role || null, recoveryCode: result.recoveryCode });
  } catch (error) {
    sendEntryError(res, error, 'Vstup do chatu zlyhal.');
  }
});

app.post('/api/register', registerLimiter, async (req, res) => {
  try {
    const username = normalizeUsername(req.body && req.body.username ? req.body.username : '');
    const password = normalizePassword(req.body && req.body.password ? req.body.password : '');

    if (containsSuspiciousPayload({ username, password })) {
      res.status(400).json({ ok: false, message: 'Neplatná požiadavka.' });
      return;
    }

    const { account, recoveryCode } = await registerAccount(username, password, readConsent(req.body));
    const token = createAuthToken(account.username);
    recordLeaderboardEntry(account.username);
    res.json({ ok: true, created: true, token, username: account.username, role: account.role, recoveryCode });
  } catch (error) {
    sendEntryError(res, error, 'Registrácia zlyhala.');
  }
});

app.post('/api/login', loginLimiter, async (req, res) => {
  try {
    const username = normalizeUsername(req.body && req.body.username ? req.body.username : '');
    const password = normalizePassword(req.body && req.body.password ? req.body.password : '');

    if (containsSuspiciousPayload({ username, password })) {
      res.status(400).json({ ok: false, message: 'Neplatná požiadavka.' });
      return;
    }

    const result = await authenticateEntry({ username, password, consent: readConsent(req.body) });
    const token = createAuthToken(result.username);

    res.json({ ok: true, token, username: result.username, role: result.role || null, created: result.created });
  } catch (error) {
    sendEntryError(res, error, 'Prihlásenie zlyhalo.');
  }
});

app.post('/api/change-password', loginLimiter, async (req, res) => {
  try {
    const username = normalizeUsername(req.body && req.body.username ? req.body.username : '');
    const currentPassword = normalizePassword(req.body && req.body.currentPassword ? req.body.currentPassword : '');
    const newPassword = normalizePassword(req.body && req.body.newPassword ? req.body.newPassword : '');

    const recoveryCode = await changeAccountPassword(username, currentPassword, newPassword);
    res.json({ ok: true, recoveryCode });
  } catch (error) {
    res.status(400).json({ ok: false, message: error.message || 'Zmena hesla zlyhala.' });
  }
});

app.post('/api/reset-password', loginLimiter, async (req, res) => {
  try {
    const username = normalizeUsername(req.body && req.body.username ? req.body.username : '');
    const code = String((req.body && req.body.recoveryCode) || '').slice(0, 64);
    const newPassword = normalizePassword(req.body && req.body.newPassword ? req.body.newPassword : '');

    const recoveryCode = await resetAccountPassword(username, code, newPassword);
    res.json({ ok: true, recoveryCode });
  } catch (error) {
    res.status(400).json({ ok: false, message: error.message || 'Obnova hesla zlyhala.' });
  }
});

const partyAnswersFilePath = path.join(path.dirname(accountsFilePath), 'party-answers.json');
const partyAnswers = loadPartyAnswers();

function loadPartyAnswers() {
  const fs = require('fs');
  if (!fs.existsSync(partyAnswersFilePath)) return new Map();
  return new Map(Object.entries(JSON.parse(fs.readFileSync(partyAnswersFilePath, 'utf8'))));
}

function savePartyAnswers() {
  const fs = require('fs');
  const temporaryPath = `${partyAnswersFilePath}.tmp`;
  fs.mkdirSync(path.dirname(partyAnswersFilePath), { recursive: true, mode: 0o700 });
  fs.writeFileSync(temporaryPath, JSON.stringify(Object.fromEntries(partyAnswers), null, 2), { mode: 0o600 });
  fs.renameSync(temporaryPath, partyAnswersFilePath);
}

app.post('/api/party-answer', (req, res) => {
  const visitorId = String((req.body && req.body.visitorId) || '');
  const answer = req.body && req.body.answer;
  if (!/^[a-f0-9]{32}$/.test(visitorId) || !['yes', 'no'].includes(answer)) {
    res.status(400).json({ ok: false });
    return;
  }
  const previous = partyAnswers.get(visitorId);
  if (!previous && partyAnswers.size >= 5000) {
    res.status(503).json({ ok: false });
    return;
  }
  // The nickname is taken only from a valid session, never from the request body.
  const session = authTokens.get(String(req.headers['x-auth-token'] || ''));
  const username = session && session.expiresAt > Date.now() ? session.username : (previous && previous.username) || null;
  partyAnswers.set(visitorId, { username, answer, updatedAt: new Date().toISOString() });
  try {
    savePartyAnswers();
  } catch (error) {
    if (previous) partyAnswers.set(visitorId, previous);
    else partyAnswers.delete(visitorId);
    console.error('[party-answer] Save failed:', error.message);
    res.status(500).json({ ok: false });
    return;
  }
  res.json({ ok: true });
});

const leaderboardFilePath = path.join(path.dirname(accountsFilePath), 'leaderboard.json');
let leaderboard = loadLeaderboard();

function getLeaderboardWeek() {
  const date = new Date(`${getChallengeDateKey()}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() - ((date.getUTCDay() + 6) % 7));
  return date.toISOString().slice(0, 10);
}

function loadLeaderboard() {
  const fs = require('fs');
  if (!fs.existsSync(leaderboardFilePath)) return { week: '', entries: [] };
  return JSON.parse(fs.readFileSync(leaderboardFilePath, 'utf8'));
}

function getLeaderboardEntries() {
  return leaderboard.week === getLeaderboardWeek() ? leaderboard.entries : [];
}

function recordLeaderboardEntry(username) {
  const fs = require('fs');
  const key = accountKey(username);
  if (key === 'tester1') return;
  const entries = getLeaderboardEntries().map((entry) => ({ ...entry }));
  const existing = entries.find((entry) => accountKey(entry.name) === key);
  if (existing) existing.count += 1;
  else if (entries.length < 500) entries.push({ name: username, count: 1 });
  entries.sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
  leaderboard = { week: getLeaderboardWeek(), entries };
  try {
    fs.mkdirSync(path.dirname(leaderboardFilePath), { recursive: true, mode: 0o700 });
    fs.writeFileSync(`${leaderboardFilePath}.tmp`, JSON.stringify(leaderboard), { mode: 0o600 });
    fs.renameSync(`${leaderboardFilePath}.tmp`, leaderboardFilePath);
  } catch (error) {
    console.error('[leaderboard] Save failed:', error.message);
  }
}

app.get('/api/leaderboard', (req, res) => {
  res.json({ entries: bingo.withDiamonds(getLeaderboardEntries()) });
});

app.get('/auth/google', loginLimiter, (req, res) => {
  const configuration = getGoogleOAuthConfiguration();
  if (!configuration) return redirectGoogleOAuthError(res, 'not_configured');

  const now = Date.now();
  for (const [state, record] of googleOAuthStates.entries()) {
    if (record.expiresAt <= now) googleOAuthStates.delete(state);
  }
  if (googleOAuthStates.size >= 1000) return redirectGoogleOAuthError(res, 'unavailable');

  const state = crypto.randomBytes(32).toString('base64url');
  const verifier = crypto.randomBytes(32).toString('base64url');
  const challenge = crypto.createHash('sha256').update(verifier).digest('base64url');
  googleOAuthStates.set(state, { verifier, expiresAt: now + GOOGLE_OAUTH_STATE_TTL_MS });
  const redirectUrl = new URL(configuration.redirectUri);
  setGoogleOAuthStateCookie(res, state, redirectUrl.protocol === 'https:');

  const authorizationUrl = new URL('https://accounts.google.com/o/oauth2/v2/auth');
  authorizationUrl.searchParams.set('client_id', configuration.clientId);
  authorizationUrl.searchParams.set('redirect_uri', configuration.redirectUri);
  authorizationUrl.searchParams.set('response_type', 'code');
  authorizationUrl.searchParams.set('scope', 'openid email profile');
  authorizationUrl.searchParams.set('state', state);
  authorizationUrl.searchParams.set('code_challenge', challenge);
  authorizationUrl.searchParams.set('code_challenge_method', 'S256');
  authorizationUrl.searchParams.set('prompt', 'select_account');
  res.redirect(302, authorizationUrl.toString());
});

app.get(GOOGLE_OAUTH_CALLBACK_PATH, loginLimiter, async (req, res) => {
  const configuration = getGoogleOAuthConfiguration();
  const redirectUrl = configuration ? new URL(configuration.redirectUri) : null;
  clearGoogleOAuthStateCookie(res, redirectUrl ? redirectUrl.protocol === 'https:' : req.secure);

  if (!configuration) return redirectGoogleOAuthError(res, 'not_configured');
  if (req.query.error) return redirectGoogleOAuthError(res, req.query.error === 'access_denied' ? 'cancelled' : 'failed');

  const state = String(req.query.state || '');
  const stateRecord = googleOAuthStates.get(state);
  googleOAuthStates.delete(state);
  if (!state || getRequestCookie(req, 'google_oauth_state') !== state || !stateRecord || stateRecord.expiresAt <= Date.now()) {
    return redirectGoogleOAuthError(res, 'failed');
  }

  const code = String(req.query.code || '');
  if (!code || code.length > 4096) return redirectGoogleOAuthError(res, 'failed');

  try {
    const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: configuration.clientId,
        client_secret: configuration.clientSecret,
        redirect_uri: configuration.redirectUri,
        grant_type: 'authorization_code',
        code_verifier: stateRecord.verifier
      }),
      signal: AbortSignal.timeout(10000)
    });
    const tokenData = await tokenResponse.json().catch(() => ({}));
    if (!tokenResponse.ok || !tokenData.access_token) throw new Error('Google token exchange failed.');

    const profileResponse = await fetch('https://openidconnect.googleapis.com/v1/userinfo', {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
      signal: AbortSignal.timeout(10000)
    });
    const profile = await profileResponse.json().catch(() => ({}));
    if (!profileResponse.ok || typeof profile.sub !== 'string' || !/^[A-Za-z0-9_-]{1,255}$/.test(profile.sub)
      || profile.email_verified !== true || typeof profile.email !== 'string') {
      throw new Error('Google profile is not verified.');
    }

    const account = await findOrCreateGoogleAccount(profile);
    sendGoogleOAuthSuccess(res, account);
  } catch (_) {
    console.error('[google-oauth] Sign-in failed.');
    redirectGoogleOAuthError(res, 'failed');
  }
});

io.on('connection', (socket) => {
  console.log('connected', socket.id);

  // Moves the socket to one chat room and sends that room's history.
  function enterRoom(roomName, sendHistory = true) {
    const room = normalizeRoomName(roomName || 'Spoločná');
    if (socket.data.room) socket.leave(roomChannel(socket.data.room));
    socket.data.room = room;
    socket.join(roomChannel(room));
    if (sendHistory) {
      socket.emit('load-messages', messages.filter((message) => normalizeRoomName(message.room || 'Spoločná') === room));
    }
    return room;
  }

  const allowJoin = createSocketThrottle(4, 60 * 1000);
  const allowMessage = createSocketThrottle(20, 10 * 1000);
  const allowPrivateMessage = createSocketThrottle(10, 10 * 1000);
  const allowTyping = createSocketThrottle(20, 10 * 1000);
  const allowRoomChange = createSocketThrottle(20, 10 * 1000);
  bingo.attach(socket, createSocketThrottle(60, 10 * 1000));
  animationContest.attach(socket, createSocketThrottle(200, 10 * 1000));
  socket.on('typing', (typing) => {
    const user = users.get(socket.id);
    if (!user || !allowTyping()) return;
    members.emit('user-typing', { username: user.username, typing: typing === true });
  });

  // Each bot reply can cost money at the API provider.
  const allowRobotRequest = createSocketThrottle(6, 60 * 1000);
  const allowProfileAvatarUpdate = createSocketThrottle(6, 60 * 1000);

  socket.on('join', (data) => {
    if (!allowJoin()) {
      socket.emit('join-denied', 'Príliš veľa pokusov o vstup. Počkaj chvíľu.');
      return;
    }

    cleanupAuthTokens();
    const token = normalizePassword(socket.handshake.auth && socket.handshake.auth.token);
    const authRecord = authTokens.get(token);
    if (!authRecord) {
      socket.emit('auth-required');
      socket.disconnect(true);
      return;
    }
    socket.data.authToken = token;

    const requestedUsername = normalizeUsername(data && data.username ? data.username : '');
    const safeUsername = authRecord.username;
    const normalizedUsername = accountKey(safeUsername);
    if (requestedUsername && accountKey(requestedUsername) !== normalizedUsername) {
      socket.emit('join-denied', 'Prihlásený účet sa nezhoduje s prezývkou.');
      return;
    }
    if (safeUsername.length > MAX_USERNAME_LENGTH) {
      socket.emit('join-denied', 'Meno je príliš dlhé. Použi max 20 znakov.');
      return;
    }
    if (!isValidUsername(safeUsername)) {
      socket.emit('join-denied', 'Meno musí mať 3 až 20 znakov a môže obsahovať iba písmená, čísla alebo _.');
      return;
    }
    const account = accounts.get(normalizedUsername);
    if (authRecord.isAccount !== Boolean(account)) {
      socket.emit('auth-required');
      socket.disconnect(true);
      return;
    }
    if (isBanned(safeUsername)) {
      socket.emit('system-message', 'Si zabanovaný na 24 hodín.');
      socket.disconnect(true);
      return;
    }

    const duplicateUser = Array.from(users.values()).find(
      (user) => user.username.toLowerCase() === normalizedUsername && user.id !== socket.id
    );
    if (duplicateUser) {
      const existingSocket = io.sockets.sockets.get(duplicateUser.id);
      if (existingSocket && existingSocket !== socket) {
        existingSocket.emit('system-message', 'Tvoje spojenie bolo nahradené novým pripojením.');
        existingSocket.disconnect(true);
      }
      users.delete(duplicateUser.id);
    }

    const updatedChallengeRecords = new Map(weeklyChallengeRecords);
    const challenge = recordDailyVisit(updatedChallengeRecords, safeUsername, getChallengeDateKey());
    if (challenge.countedToday) {
      try {
        saveWeeklyChallengeStore(weeklyChallengeFilePath, updatedChallengeRecords);
        weeklyChallengeRecords.clear();
        updatedChallengeRecords.forEach((record, key) => weeklyChallengeRecords.set(key, record));
      } catch (error) {
        console.error('Could not save weekly challenge attendance:', error.message);
      }
    }

    users.set(socket.id, {
      id: socket.id,
      username: safeUsername,
      role: account ? account.role : null,
      streakDays: challenge.streakDays,
      goldCups: challenge.goldCups
    });
    socket.data.joined = true;
    socket.join(MEMBERS_CHANNEL);
    enterRoom(data && data.room);
    socket.emit('security-banner', getSecurityStatus(safeUsername));
    socket.emit('weekly-challenge:state', {
      streakDays: challenge.streakDays,
      daysToGoldCup: 7 - (challenge.streakDays % 7),
      goldCups: challenge.goldCups
    });
    if (challenge.earnedGoldCup) {
      socket.emit('weekly-challenge:gold-cup', { goldCups: challenge.goldCups, streakDays: challenge.streakDays });
    }
    sendDailyQuizInvitation(users.get(socket.id));
    if (activeQuizInvite && activeQuizInvite.expiresAt > Date.now()) {
      socket.emit('quiz:invite', activeQuizInvite);
    } else {
      activeQuizInvite = null;
    }
    if (activeDailyQuiz && activeDailyQuiz.expiresAt > Date.now()) {
      socket.emit('quiz:daily-start', { dailyKey: activeDailyQuiz.dailyKey });
    } else {
      activeDailyQuiz = null;
    }
    broadcastUserList();
    bingo.sendState(socket);
    animationContest.sendState(socket);
  });

  socket.on('room:enter', (data) => {
    if (!users.has(socket.id)) return;
    if (!allowRoomChange()) {
      socket.emit('system-message', 'Miestnosti meníš príliš rýchlo. Počkaj chvíľu a skús to znova.');
      return;
    }
    enterRoom(data && data.room);
  });

  socket.on('profile:avatar:update', (data, acknowledge) => {
    const user = users.get(socket.id);
    if (!user || !allowProfileAvatarUpdate()) {
      if (typeof acknowledge === 'function') acknowledge({ ok: false });
      return;
    }
    const avatar = normalizeProfileAvatar(data && data.avatarDataUrl);
    if (!avatar.ok) {
      if (typeof acknowledge === 'function') acknowledge({ ok: false });
      return;
    }
    user.avatarDataUrl = avatar.avatarDataUrl;
    broadcastUserList();
    if (typeof acknowledge === 'function') acknowledge({ ok: true });
  });

  socket.on('quiz:create-invite', (data) => {
    const host = users.get(socket.id);
    if (!host) return;

    const dailyKey = data && /^\d{4}-\d{2}-\d{2}$/.test(String(data.dailyKey || ''))
      ? String(data.dailyKey)
      : null;
    if (dailyKey && activeQuizInvite && activeQuizInvite.dailyKey === dailyKey && activeQuizInvite.expiresAt > Date.now()) return;

    if (quizInviteExpiryTimer) clearTimeout(quizInviteExpiryTimer);
    const invite = {
      id: crypto.randomBytes(12).toString('hex'),
      host: host.username,
      description: String(data && data.description || '10 otázok zo všeobecných vedomostí.').trim().slice(0, 180),
      dailyKey,
      expiresAt: Date.now() + QUIZ_INVITE_DURATION_MS
    };
    activeQuizInvite = invite;
    members.emit('quiz:invite', invite);
    quizInviteExpiryTimer = setTimeout(() => {
      if (!activeQuizInvite || activeQuizInvite.id !== invite.id) return;
      activeQuizInvite = null;
      members.emit('quiz:invite-expired', { id: invite.id });
    }, QUIZ_INVITE_DURATION_MS);
    quizInviteExpiryTimer.unref?.();
  });

  socket.on('tic-tac-toe:create', (data, acknowledge) => {
    pruneTicTacToeGames();
    const host = users.get(socket.id);
    if (!host) return acknowledgeGameEvent(acknowledge, { ok: false, message: 'Najprv sa prihlás do chatu.' });

    const mode = data && data.mode;
    if (!['robot', 'online', 'external'].includes(mode)) {
      return acknowledgeGameEvent(acknowledge, { ok: false, message: 'Vybraný režim hry nie je platný.' });
    }

    const target = mode === 'online' ? users.get(String(data.targetId || '')) : null;
    if (mode === 'online' && (!target || target.id === socket.id)) {
      return acknowledgeGameEvent(acknowledge, { ok: false, message: 'Vybraný hráč už nie je v chate.' });
    }

    const token = crypto.randomBytes(24).toString('base64url');
    const game = createTicTacToeGame({
      id: crypto.randomBytes(12).toString('hex'),
      token,
      hostSocketId: socket.id,
      hostName: host.username,
      mode,
      targetSocketId: target ? target.id : null
    });
    ticTacToeGames.set(game.id, game);
    ticTacToeInviteTokens.set(token, game.id);

    if (target) {
      const targetSocket = io.sockets.sockets.get(target.id);
      targetSocket?.emit('tic-tac-toe:invitation', {
        token,
        from: host.username,
        gameName: 'Piškvorky'
      });
    }

    acknowledgeGameEvent(acknowledge, { ok: true, gameId: game.id, token, mode });
    sendTicTacToeGameState(game);
  });

  socket.on('tic-tac-toe:join', (data, acknowledge) => {
    pruneTicTacToeGames();
    const user = users.get(socket.id);
    const token = String(data && data.token || '');
    const gameId = ticTacToeInviteTokens.get(token);
    const game = gameId ? ticTacToeGames.get(gameId) : null;
    if (!user || !game || game.mode === 'robot' || game.status !== 'waiting') {
      return acknowledgeGameEvent(acknowledge, { ok: false, message: 'Pozvánka na hru je neplatná alebo už použitá.' });
    }
    if (game.hostSocketId === socket.id || (game.targetSocketId && game.targetSocketId !== socket.id)) {
      return acknowledgeGameEvent(acknowledge, { ok: false, message: 'Túto pozvánku nemôžeš prijať.' });
    }

    game.opponentSocketId = socket.id;
    game.opponentName = user.username;
    game.status = 'active';
    ticTacToeInviteTokens.delete(token);
    acknowledgeGameEvent(acknowledge, { ok: true, gameId: game.id });
    sendTicTacToeGameState(game);
  });

  socket.on('tic-tac-toe:move', (data, acknowledge) => {
    const game = ticTacToeGames.get(String(data && data.gameId || ''));
    const result = applyTicTacToeMove(game, socket.id, Number(data && data.index));
    if (!result.ok) return acknowledgeGameEvent(acknowledge, result);

    if (game.mode === 'robot' && game.status === 'active' && game.turn === 'O') {
      const robotMove = chooseRobotMove(game.board);
      if (Number.isInteger(robotMove)) applyTicTacToeMove(game, 'robot', robotMove);
    }

    sendTicTacToeGameState(game);
    acknowledgeGameEvent(acknowledge, { ok: true });
  });

  socket.on('command', (data) => {
    if (!data || !data.target) return;
    const fromUser = users.get(socket.id);
    if (!fromUser) return;

    const targetName = String(data.target).trim();
    if (!targetName) return;
    const targetEntry = Array.from(users.values()).find((user) => user.username.toLowerCase() === targetName.toLowerCase());
    if (!targetEntry) {
      socket.emit('system-message', `Užívateľ ${targetName} nie je pripojený.`);
      return;
    }

    const targetSocket = io.sockets.sockets.get(targetEntry.id);
    if (!targetSocket) {
      socket.emit('system-message', `Užívateľ ${targetName} sa nenašiel.`);
      return;
    }

    if (!canModerateAction(fromUser.role, targetEntry.role)) {
      socket.emit('system-message', 'Na moderovanie máš oprávnenie iba pre bežných používateľov.');
      return;
    }

    if (data.type === 'ban') {
      const hoursValue = Number(data.hours);
      const banHours = Number.isFinite(hoursValue) && hoursValue > 0 ? Math.min(Math.floor(hoursValue), 240) : 29;
      applyBanForUser(targetName, banHours, 'zabanoval', fromUser.username);
      recordModerationEvent({
        type: 'ban',
        actor: fromUser.username,
        target: targetName,
        reason: `zabanoval ${targetName} na ${banHours} hodín`,
        timestamp: new Date().toISOString()
      });
      broadcastModerationState();
      return;
    }

    if (data.type === 'kick') {
      if (targetSocket) {
        const kickScreenData = buildKickScreenData({
          username: targetName,
          room: normalizeRoomName(data.room || 'Spoločná'),
          reason: 'Vyhodenie z miestnosti',
          initiatedAt: Date.now(),
          initiator: fromUser.username
        });

        targetSocket.emit('system-message', 'Bol si vyhodený z miestnosti.');
        targetSocket.emit('kick-screen', kickScreenData);
        setTimeout(() => {
          targetSocket.disconnect(true);
        }, 180);
      }
      users.delete(targetEntry.id);
      recordModerationEvent({
        type: 'kick',
        actor: fromUser.username,
        target: targetName,
        reason: 'vyhodil z miestnosti',
        timestamp: new Date().toISOString()
      });
      broadcastUserList();
      members.emit('system-message', `${fromUser.username} vyhodil ${targetName} z chatu.`);
      broadcastModerationState();
      return;
    }

    if (targetSocket) {
      targetSocket.emit('system-message', 'Bol si vyhodený na 24 hodín.');
      targetSocket.disconnect(true);
    }
    users.delete(targetEntry.id);
    broadcastUserList();
    members.emit('system-message', `${fromUser.username} vyhodil ${targetName} na 24 hodín.`);
  });

  socket.on('clear-chat', () => {
    const user = users.get(socket.id);
    if (!user || !canModerateAction(user.role, 'user')) {
      if (user) {
        socket.emit('system-message', 'Vymazať chat môže iba správca alebo moderátor.');
      }
      return;
    }

    messages.length = 0;
    members.emit('clear-chat', {
      byUsername: user.username,
      timestamp: new Date().toISOString()
    });
    members.emit('system-message', `${user.username} vymazal chat pre všetkých.`);
  });

  socket.on('countdown:start', (data) => {
    const user = users.get(socket.id);
    if (!user) return;
    if (user.role !== 'admin') {
      socket.emit('system-message', 'Príkaz .countdown môže použiť iba Správca/admin.');
      return;
    }

    const value = Math.floor(Number(data && data.value));
    if (!Number.isFinite(value) || value < 1 || value > 9999) {
      socket.emit('system-message', 'Použi .countdown s číslom od 1 do 9999.');
      return;
    }

    members.emit('system-message', `${user.username} spustil odpočet. Číslo ${value} je teraz zobrazené všetkým v chate.`);

    members.emit('countdown:start', {
      value,
      byUsername: user.username || 'Správca',
      rewardPoints: 0,
      rewardText: 'Odpočet bez bodov.',
      rewardedUsers: []
    });
  });

  socket.on('antivirus:status', () => {
    const user = users.get(socket.id);
    if (!user) {
      socket.emit('antivirus-status', {
        ok: false,
        message: 'Najprv sa prihlás do chatu.'
      });
      return;
    }

    const state = getAntivirusState(user.username);
    const status = getSecurityStatus(user.username);
    socket.emit('security-banner', status);
    socket.emit('antivirus-status', {
      ok: true,
      message: `${SECURITY_BANNER}\nAktívne ochrany: ${SECURITY_PROTECTIONS.join(', ')}\nTvoje varovania: ${state.strikes || 0}/${ANTIVIRUS_MAX_STRIKES}.`
    });
  });

  socket.on('report-message', (data) => {
    const user = users.get(socket.id);
    if (!user) {
      socket.emit('system-message', 'Najprv sa prihlás do chatu.');
      return;
    }

    const isPrivateReport = Boolean(data && data.private === true);
    const privateMessage = isPrivateReport ? privateReactions.get(Number(data.messageId)) : null;
    if (isPrivateReport && (!privateMessage || !privateMessage.from || !privateMessage.members.has(socket.id) || privateMessage.from === user.username)) {
      socket.emit('system-message', 'Táto súkromná správa sa už nedá nahlásiť. Nahlás používateľa tlačidlom v zozname ľudí.');
      return;
    }
    const reportedUsername = isPrivateReport ? privateMessage.from : String(data && data.username ? data.username : '').trim();
    const reportedText = isPrivateReport ? privateMessage.text : String(data && data.text ? data.text : '').trim();
    const roomName = isPrivateReport ? 'Súkromná správa' : normalizeRoomName(data && data.room ? data.room : 'Spoločná');
    if (!reportedUsername || !reportedText) {
      socket.emit('system-message', 'Nahlásenie neobsahuje správnu správu.');
      return;
    }

    const safeText = sanitizeProfanity(sanitizeChatText(reportedText)).slice(0, isPrivateReport ? MAX_MESSAGE_LENGTH : 160);
    const reportEntry = {
      id: `REPORT-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      reporter: user.username,
      reportedUser: reportedUsername,
      reason: safeText,
      room: roomName,
      createdAt: new Date().toISOString(),
      status: 'pending'
    };
    moderationReports.push(reportEntry);
    recordModerationEvent({
      type: 'report',
      actor: user.username,
      target: reportedUsername,
      reason: safeText,
      room: roomName,
      timestamp: new Date().toISOString()
    });

    addModerationNotification({
      id: `NOT-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      type: 'report',
      title: 'Nové nahlásenie',
      message: `${user.username} nahlásil ${reportedUsername} v miestnosti ${roomName}.`,
      target: reportedUsername,
      actor: user.username,
      relatedId: reportEntry.id,
      route: 'reports'
    });

    const adminSockets = [...io.sockets.sockets.values()].filter((targetSocket) => {
      const targetUser = users.get(targetSocket.id);
      return Boolean(targetUser && hasModerationPanelRole(targetUser.role));
    });

    const reportMessage = `⚠ Nahlásenie: ${user.username} nahlásil správu od ${reportedUsername} v miestnosti ${roomName}: "${safeText}"`;
    adminSockets.forEach((targetSocket) => targetSocket.emit('system-message', reportMessage));
    broadcastModerationState();
    socket.emit('system-message', 'Správa bola nahlásená moderátorom.');
  });

  socket.on('moderation-panel:unlock', async (data) => {
    const user = users.get(socket.id);
    if (!user || !hasModerationPanelRole(user.role)) {
      socket.emit('moderation-panel:unlock-result', { ok: false, message: 'Prístup zamietnutý.' });
      return;
    }

    const failure = moderationPanelFailures.get(socket.id) || { count: 0, lockedUntil: 0 };
    if (failure.lockedUntil && Date.now() < failure.lockedUntil) {
      socket.emit('moderation-panel:unlock-result', { ok: false, message: 'Príliš veľa pokusov. Skús to neskôr.' });
      return;
    }

    const password = String(data && data.password ? data.password : '');
    const account = accounts.get(accountKey(user.username));
    let matches = false;
    if (password.length > 0 && account && account.passwordHash) {
      try {
        matches = await verifyAccountPassword(account, password);
      } catch (error) {
        matches = false;
      }
    }
    if (!matches) {
      failure.count += 1;
      if (failure.count >= 5) {
        failure.lockedUntil = Date.now() + 15 * 60 * 1000;
        failure.count = 0;
      }
      moderationPanelFailures.set(socket.id, failure);
      socket.emit('moderation-panel:unlock-result', { ok: false, message: 'Nesprávne heslo' });
      return;
    }

    moderationPanelFailures.delete(socket.id);
    moderationPanelUnlocks.set(socket.id, Date.now() + 30 * 60 * 1000);
    socket.emit('moderation-panel:unlock-result', { ok: true });
    socket.emit('moderation-center-state', getModeratorStateForRole(user.role));
  });

  socket.on('moderation:discard-report', (data) => {
    const user = users.get(socket.id);
    if (!user || !hasModerationPanelRole(user.role) || !isModerationPanelUnlocked(socket.id)) {
      socket.emit('system-message', 'Čavko moderácia je zamknutá.');
      return;
    }

    const rawIds = Array.isArray(data && data.ids) ? data.ids : (data && data.id ? [data.id] : []);
    const nextIds = rawIds.map((item) => String(item || '').trim()).filter(Boolean);
    if (!nextIds.length) {
      socket.emit('system-message', 'Nezvolil si žiadny report na zmazanie.');
      return;
    }

    const removed = [];
    for (let index = moderationReports.length - 1; index >= 0; index -= 1) {
      const report = moderationReports[index];
      if (nextIds.includes(String(report.id))) {
        removed.push(report);
        moderationReports.splice(index, 1);
      }
    }

    if (!removed.length) {
      socket.emit('system-message', 'Vybraný report neexistuje.');
      return;
    }

    recordModerationEvent({
      type: 'report-discarded',
      actor: user.username,
      target: removed.map((item) => item.reportedUser || 'Používateľ').join(', '),
      reason: 'Report bol zahodený moderátorom.',
      room: removed[0].room || 'Spoločná',
      durationHours: 0,
      isTest: false,
      status: 'discarded',
      timestamp: new Date().toISOString()
    });

    addModerationNotification({
      id: `NOT-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      type: 'report-discarded',
      title: 'Report bol zmazaný',
      message: `${user.username} zahodil report(y) pre ${removed.map((item) => item.reportedUser || 'Používateľ').join(', ')}.`,
      actor: user.username,
      route: 'reports'
    });

    broadcastModerationState();
    socket.emit('system-message', `${removed.length} report${removed.length > 1 ? 'y' : ''} bol${removed.length > 1 ? 'i' : ''} zmazan${removed.length > 1 ? 'é' : 'ý'}.`);
  });

  socket.on('moderation-center:request', () => {
    const user = users.get(socket.id);
    const role = user && user.role ? user.role : null;
    if (!role || !hasModerationPanelRole(role) || !isModerationPanelUnlocked(socket.id)) {
      return;
    }
    socket.emit('moderation-center-state', getModeratorStateForRole(role));
    socket.emit('moderation-unread-count', moderationNotifications.filter((notification) => !notification.readBy.includes(user.username)).length);
  });

  socket.on('moderation:assign-role', (data) => {
    const actor = users.get(socket.id);
    if (!actor || !hasModerationPanelRole(actor.role) || !isModerationPanelUnlocked(socket.id)) {
      socket.emit('system-message', 'Čavko moderácia je zamknutá.');
      return;
    }

    const targetName = String(data && data.target ? data.target : '').trim();
    const nextRole = String(data && data.role ? data.role : '').trim().toLowerCase();
    if (!targetName || !['moderator', 'user'].includes(nextRole)) {
      socket.emit('system-message', 'Neplatná úloha pre priradenie role.');
      return;
    }

    const normalizedKey = accountKey(targetName);
    const targetUser = Array.from(users.values()).find((entry) => entry.username.toLowerCase() === normalizedKey);
    const account = accounts.get(normalizedKey);

    if (!account || !account.passwordHash) {
      socket.emit('system-message', `Používateľ ${targetName} musí mať zaregistrovaný účet s heslom.`);
      return;
    }

    if (account.role === 'owner' || account.role === 'admin' || (targetUser && targetUser.role === 'owner')) {
      socket.emit('system-message', 'Správcu nie je možné zmeniť.');
      return;
    }

    const resolvedRole = nextRole === 'moderator' ? 'moderator' : 'user';

    if (account) {
      const previousRole = account.role;
      account.role = resolvedRole;
      try {
        saveAccountStore(accountsFilePath, accounts);
      } catch (error) {
        account.role = previousRole;
        socket.emit('system-message', 'Rolu sa nepodarilo uložiť. Skontroluj prístup k súboru účtov.');
        return;
      }
    }

    if (targetUser) {
      targetUser.role = resolvedRole;
    }

    broadcastUserList();
    broadcastModerationState();
    socket.emit('system-message', nextRole === 'moderator' ? `${targetName} dostal rolu Moderátor.` : `${targetName} stratil rolu Moderátor.`);
  });

  socket.on('moderation:execute', (data) => {
    const user = users.get(socket.id);
    if (!user || !hasModerationPanelRole(user.role) || !isModerationPanelUnlocked(socket.id)) {
      socket.emit('system-message', 'Čavko moderácia je zamknutá.');
      return;
    }

    const type = String(data && data.type ? data.type : 'ban').toLowerCase();
    if (!['ban', 'kick'].includes(type)) {
      socket.emit('system-message', 'Neplatný typ moderátorského zásahu.');
      return;
    }

    const targetName = String(data && data.target ? data.target : '').trim();
    if (!targetName) {
      socket.emit('system-message', 'Vyber používateľa pre moderátorský zásah.');
      return;
    }

    const targetEntry = Array.from(users.values()).find((entry) => entry.username.toLowerCase() === targetName.toLowerCase());
    if (targetEntry && !canModerateAction(user.role, targetEntry.role)) {
      socket.emit('system-message', 'Na tento zásah nemáš oprávnenie.');
      return;
    }

    const reason = String(data && data.reason ? data.reason : 'Porušenie pravidiel').trim() || 'Porušenie pravidiel';
    const room = normalizeRoomName(data && data.room ? data.room : socket.data.room || 'Spoločná');
    const durationHours = Number(data && data.durationHours ? data.durationHours : (type === 'ban' ? 24 : 0));
    const note = String(data && data.note ? data.note : '').trim();
    const mode = String(data && data.mode ? data.mode : 'test').toLowerCase() === 'real' ? 'real' : 'test';

    if (type === 'kick') {
      const kickPayload = buildKickScreenData({
        username: targetName,
        room,
        reason,
        initiatedAt: Date.now(),
        initiator: user.username
      });
      kickPayload.isTest = mode === 'test';
      kickPayload.testMode = mode === 'test';
      kickPayload.note = note;
      kickPayload.durationHours = 0;

      if (mode === 'test') {
        const targetSocket = targetEntry ? io.sockets.sockets.get(targetEntry.id) : null;
        if (targetSocket) {
          targetSocket.emit('kick-screen', kickPayload);
        }
        recordModerationEvent({
          type: 'kick-test',
          actor: user.username,
          target: targetName,
          reason,
          durationHours: 0,
          room,
          note,
          isTest: true,
          status: 'test',
          timestamp: new Date().toISOString()
        });
        socket.emit('system-message', 'Testovací režim kicku bol vytvorený iba ako ukážka. Skutočný kick nebol vykonaný.');
        broadcastModerationState();
        return;
      }

      if (!targetEntry) {
        socket.emit('system-message', `Používateľ ${targetName} nie je aktuálne pripojený.`);
        return;
      }

      const targetSocket = io.sockets.sockets.get(targetEntry.id);
      if (targetSocket) {
        targetSocket.emit('kick-screen', { ...kickPayload, isTest: false, testMode: false });
        setTimeout(() => {
          targetSocket.disconnect(true);
          users.delete(targetEntry.id);
        }, 200);
      }
      recordModerationEvent({
        type: 'kick',
        actor: user.username,
        target: targetName,
        reason,
        durationHours: 0,
        room,
        note,
        isTest: false,
        status: 'active',
        timestamp: new Date().toISOString()
      });
      broadcastUserList();
      members.emit('system-message', `${user.username} kickol ${targetName} z miestnosti ${room}.`);
      broadcastModerationState();
      return;
    }

    const safeBanHours = Number.isFinite(durationHours) && durationHours > 0 ? Math.min(Math.floor(durationHours), 240) : 24;
    const banPayload = buildBanScreenData({
      username: targetName,
      reason,
      hours: safeBanHours,
      startedAt: Date.now(),
      initiator: user.username
    });
    banPayload.isTest = mode === 'test';
    banPayload.testMode = mode === 'test';
    banPayload.note = note;
    banPayload.room = room;

    if (mode === 'test') {
      const targetSocket = targetEntry ? io.sockets.sockets.get(targetEntry.id) : null;
      if (targetSocket) {
        targetSocket.emit('ban-screen', banPayload);
      }
      recordModerationEvent({
        type: 'ban-test',
        actor: user.username,
        target: targetName,
        reason,
        durationHours: safeBanHours,
        room,
        note,
        isTest: true,
        status: 'test',
        timestamp: new Date().toISOString()
      });
      socket.emit('system-message', 'Testovací režim banu bol aktivovaný iba ako ukážka. Skutočný ban nebol uložený.');
      broadcastModerationState();
      return;
    }

    applyBanForUser(targetName, safeBanHours, reason, user.username);
    recordModerationEvent({
      type: 'ban',
      actor: user.username,
      target: targetName,
      reason,
      durationHours: safeBanHours,
      room,
      note,
      isTest: false,
      status: 'active',
      timestamp: new Date().toISOString()
    });
    socket.emit('system-message', `Používateľ ${targetName} bol banovaný na ${safeBanHours} hodín.`);
    broadcastModerationState();
  });

  socket.on('notifications:mark-read', (notificationIds = []) => {
    const user = users.get(socket.id);
    if (!user) return;
    const ids = Array.isArray(notificationIds) ? notificationIds : [notificationIds];
    moderationNotifications.forEach((notification) => {
      if (ids.includes(notification.id) && !notification.readBy.includes(user.username)) {
        notification.readBy.push(user.username);
      }
    });
    socket.emit('moderation-unread-count', moderationNotifications.filter((notification) => !notification.readBy.includes(user.username)).length);
    broadcastModerationState();
  });

  socket.on('submit-appeal', (data) => {
    const user = users.get(socket.id);
    if (!user) {
      socket.emit('system-message', 'Najprv sa prihlás do chatu.');
      return;
    }

    const type = String(data && data.type ? data.type : 'BAN').toUpperCase();
    const reason = String(data && data.reason ? data.reason : 'Neznámy dôvod').trim();
    const text = String(data && data.text ? data.text : '').trim();
    if (!text) {
      socket.emit('system-message', 'Odvolanie musí obsahovať popis prečo si myslíš, že ide o omyl.');
      return;
    }

    const appeal = {
      id: createModerationId('APPEAL'),
      username: user.username,
      type,
      reason,
      text,
      status: 'pending',
      createdAt: new Date().toISOString(),
      room: normalizeRoomName(data && data.room ? data.room : 'Spoločná')
    };
    appeals.push(appeal);
    recordModerationEvent({
      type: 'appeal',
      actor: user.username,
      target: user.username,
      reason: `${type}: ${reason}`,
      timestamp: new Date().toISOString()
    });
    const notification = addModerationNotification({
      id: `NOT-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      type: 'appeal',
      title: 'Nové odvolanie',
      message: `${user.username} odoslal odvolanie (${type}).`,
      target: user.username,
      actor: user.username,
      relatedId: appeal.id,
      route: 'appeals'
    });
    socket.emit('appeal-submitted', { appeal, notification });
    socket.emit('system-message', `Odvolanie bolo odoslané. Vaše ID: ${appeal.id}`);
    broadcastModerationState();
  });

  socket.on('appeal:decide', (data) => {
    const user = users.get(socket.id);
    if (!user || !hasModerationPanelRole(user.role) || !isModerationPanelUnlocked(socket.id)) {
      return;
    }

    const appealId = String(data && data.id ? data.id : '').trim();
    const decision = String(data && data.decision ? data.decision : 'rejected').toLowerCase();
    const appealIndex = appeals.findIndex((item) => item.id === appealId);
    if (appealIndex === -1) {
      return;
    }

    const appeal = appeals[appealIndex];
    appeal.status = decision === 'approved' ? 'approved' : (decision === 'review' ? 'review' : 'rejected');
    appeal.reviewedBy = user.username;
    appeal.reviewedAt = new Date().toISOString();

    if (decision === 'approved' && appeal.type === 'BAN') {
      banList.delete(appeal.username.toLowerCase());
    }

    recordModerationEvent({
      type: 'appeal-decision',
      actor: user.username,
      target: appeal.username,
      reason: `${decision} odvolanie ${appeal.id}`,
      timestamp: new Date().toISOString()
    });

    addModerationNotification({
      id: `NOT-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      type: 'appeal-decision',
      title: 'Výsledok odvolania',
      message: `Odvolanie ${appeal.id} bolo ${appeal.status}.`,
      target: appeal.username,
      actor: user.username,
      relatedId: appeal.id,
      route: 'appeals'
    });

    members.emit('system-message', `${user.username} ${appeal.status === 'approved' ? 'schválil' : 'zamietol'} odvolanie ${appeal.id} používateľa ${appeal.username}.`);
    broadcastModerationState();
  });

  socket.on('send-message', async (data) => {
    if (!allowMessage()) {
      socket.emit('system-message', 'Spomaľ trochu, posielaš správy príliš rýchlo.');
      return;
    }

    const user = users.get(socket.id);
    if (!user) {
      socket.emit('system-message', 'Najprv sa prihlás do chatu.');
      return;
    }

    const rawText = String(data && data.text ? data.text : '');
    const cleanedText = sanitizeChatText(rawText);
    const dangerous = detectDangerousContent(rawText);
    if (!cleanedText) {
      socket.emit('system-message', 'Prázdna správa sa neodosiela.');
      return;
    }
    if (dangerous) {
      registerAntivirusStrike(socket, user, dangerous);
      return;
    }
    const room = normalizeRoomName(data && data.room ? data.room : socket.data.room);
    // The sender always stands in the room they write to.
    if (room !== socket.data.room) enterRoom(room, false);
    let replyTo;
    if (data && data.replyToId != null && String(data.replyToId)) {
      const replyToId = String(data.replyToId).slice(0, 40);
      const originalMessage = messages.find((message) => (
        String(message.id) === replyToId
        && !message.private
        && !message.system
        && normalizeRoomName(message.room || 'Spoločná') === room
      ));
      replyTo = originalMessage
        ? {
          id: originalMessage.id,
          username: originalMessage.username,
          text: originalMessage.text,
          private: false
        }
        : {
          id: replyToId,
          username: 'Neznámy autor',
          text: 'Pôvodná správa už nie je dostupná.',
          private: false,
          unavailable: true
        };
    }
    const msg = {
      id: Date.now(),
      username: user.username || 'Správca',
      text: sanitizeProfanity(cleanedText),
      timestamp: new Date().toISOString(),
      room,
      ...(replyTo ? { replyTo } : {}),
      reactions: {}
    };
    messages.push(msg);
    messageAuthors.set(msg, { role: user.role, socketId: socket.id });
    io.to(roomChannel(room)).emit('receive-message', msg);
  });

  socket.on('delete-message', (data) => {
    const user = users.get(socket.id);
    if (!user || !data) return;
    const index = messages.findIndex((message) => String(message.id) === String(data.messageId));
    if (index < 0) return;
    const message = messages[index];
    const author = messageAuthors.get(message);
    // Guest names are reusable, so a guest owns a message only from the same connection.
    const own = author && message.username === user.username
      && (author.role ? Boolean(user.role) : author.socketId === socket.id);
    if (!own && !canModerateAction(user.role, (author && author.role) || 'user')) {
      socket.emit('system-message', 'Túto správu nemôžeš zahodiť.');
      return;
    }
    messages.splice(index, 1);
    io.to(roomChannel(message.room)).emit('message-deleted', { messageId: message.id });
  });

  socket.on('admin-broadcast', (data) => {
    const user = users.get(socket.id);
    if (!user || user.role !== 'admin') {
      socket.emit('system-message', 'Príkaz :m môže spustiť iba Správca/admin.');
      return;
    }

    const rawText = String(data && data.text ? data.text : '');
    const cleanedText = sanitizeChatText(rawText);
    const dangerous = detectDangerousContent(rawText);
    if (!cleanedText) return;
    if (dangerous) {
      registerAntivirusStrike(socket, user, dangerous);
      return;
    }
    members.emit('system-message', `📢 ${user.username}: ${sanitizeProfanity(cleanedText)}`);
  });

  socket.on('notify-ignored', (data) => {
    const sender = users.get(socket.id);
    if (!sender || !data || !data.targetName || !allowPrivateMessage()) return;
    const targetEntry = Array.from(users.values()).find(
      (u) => u.username.toLowerCase() === data.targetName.toString().toLowerCase()
    );
    if (!targetEntry) return;
    const targetSocket = io.sockets.sockets.get(targetEntry.id);
    if (targetSocket) {
      targetSocket.emit('system-message',
        `Správal/a si sa tak, že ti ${sender.username} udelil/a ignoráciu.`
      );
    }
  });

  socket.on('toggle-reaction', (data) => {
    const user = users.get(socket.id);
    if (!user || !data || !data.messageId || !data.emoji) return;

    const messageId = Number(data.messageId);
    const emoji = data.emoji.toString();
    if (!REACTION_EMOJIS.includes(emoji)) return;
    const isPrivate = data.private === true;
    const message = isPrivate
      ? privateReactions.get(messageId)
      : messages.find((m) => Number(m.id) === messageId);
    if (!message || (isPrivate && !message.members.has(socket.id))) return;
    if (!isPrivate && normalizeRoomName(message.room || 'Spoločná') !== socket.data.room) return;

    if (!message.reactions || typeof message.reactions !== 'object') {
      message.reactions = {};
    }

    const reactedUsers = Array.isArray(message.reactions[emoji])
      ? message.reactions[emoji]
      : [];
    const existingIndex = reactedUsers.indexOf(user.username);

    if (existingIndex >= 0) {
      reactedUsers.splice(existingIndex, 1);
    } else {
      reactedUsers.push(user.username);
    }

    if (reactedUsers.length > 0) {
      message.reactions[emoji] = reactedUsers;
    } else {
      delete message.reactions[emoji];
    }

    const update = { messageId: message.id, reactions: message.reactions, private: isPrivate };
    if (isPrivate) message.members.forEach((id) => io.to(id).emit('message-reaction-updated', update));
    else io.to(roomChannel(message.room)).emit('message-reaction-updated', update);
  });

  socket.on('send-private-message', async (data) => {
    if (!allowPrivateMessage()) {
      socket.emit('system-message', 'Súkromné správy posielaš príliš rýchlo.');
      return;
    }
    const user = users.get(socket.id);
    const rawText = data && data.text ? data.text.toString() : '';
    const text = sanitizeChatText(rawText);
    const dangerous = detectDangerousContent(rawText);
    const toId = data && data.to;
    const source = data && data.source === 'quicklink' ? 'quicklink' : 'private';
    if (!user || !toId || !text) return;
    if (dangerous) {
      registerAntivirusStrike(socket, user, dangerous);
      return;
    }
    const targetUsername = String(toId) === 'robot' ? ROBOT_NAME : (users.get(toId) ? users.get(toId).username : '');
    const replyTo = normalizePrivateReplyReference(data && data.replyTo);
    if (String(toId) === 'robot' || targetUsername === ROBOT_NAME) {
      const robotActivated = data && data.robotActivated === true;
      if (!robotActivated) {
        socket.emit('system-message', 'Najprv klikni na tlačidlo Osloviť pri Roboto a potom môžeš začať rozhovor.');
        return;
      }
      if (!allowRobotRequest()) {
        socket.emit('system-message', 'Chat potrebuje chvíľu oddych. Skús to o minútu.');
        return;
      }
      const question = {
        id: Date.now(),
        from: user.username,
        fromId: socket.id,
        to: 'robot',
        toUsername: ROBOT_NAME,
        text: sanitizeProfanity(text),
        timestamp: new Date().toISOString(),
        self: true,
        source,
        ...(replyTo ? { replyTo } : {})
      };
      trackPrivateMessage(question.id, socket.id);
      socket.emit('receive-private-message', question);

      const robotReply = await generateRobotReplyFromApi(text, robotApiOptions);
      const robotMessage = {
        id: question.id + Math.random(),
        from: ROBOT_NAME,
        fromId: 'robot',
        to: user.username,
        text: robotReply,
        timestamp: new Date().toISOString(),
        self: false,
        source
      };
      trackPrivateMessage(robotMessage.id, socket.id);
      socket.emit('receive-private-message', robotMessage);
      return;
    }

    // Guests have no role: private messages are only for registered people on both sides.
    const targetUser = users.get(toId);
    if (!user.role) {
      socket.emit('system-message', 'Súkromné správy môžu posielať iba registrovaní používatelia.');
      return;
    }
    if (!targetUser) {
      socket.emit('system-message', 'Správa sa neodoslala, používateľ už nie je v chate.');
      return;
    }
    if (!targetUser.role) {
      socket.emit('system-message', `${targetUser.username} je hosť bez účtu, súkromnú správu mu poslať nemôžeš.`);
      return;
    }

    const payload = {
      id: Date.now() + Math.random(),
      from: user.username,
      fromId: socket.id,
      to: toId,
      text: sanitizeProfanity(text),
      timestamp: new Date().toISOString(),
      self: false,
      source,
      ...(replyTo ? { replyTo } : {})
    };

    const targetSocket = io.sockets.sockets.get(toId);
    if (targetSocket) {
      trackPrivateMessage(payload.id, socket.id, toId);
      // Kept in memory only so that a report holds what was really written.
      Object.assign(privateReactions.get(payload.id), { from: user.username, text: payload.text });
      targetSocket.emit('receive-private-message', payload);
    }

    socket.emit('receive-private-message', {
      ...payload,
      self: true,
      toUsername: users.get(toId) ? users.get(toId).username : 'niekto'
    });
  });


  socket.on('disconnect', () => {
    console.log('disconnected', socket.id);
    moderationPanelUnlocks.delete(socket.id);
    moderationPanelFailures.delete(socket.id);
    const leavingUser = users.get(socket.id);
    ticTacToeGames.forEach((game, gameId) => {
      if (game.hostSocketId !== socket.id && game.opponentSocketId !== socket.id) return;
      if (game.status === 'waiting') {
        ticTacToeGames.delete(gameId);
        ticTacToeInviteTokens.delete(game.token);
        return;
      }
      if (game.status === 'active') {
        game.status = 'finished';
        game.winner = game.hostSocketId === socket.id ? 'O' : 'X';
        sendTicTacToeGameState(game);
      }
    });
    users.delete(socket.id);
    broadcastUserList();
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`New chat running on http://localhost:${PORT}`));
