/* Demo auth for static LMS UI (no backend auth). */
(() => {
  const KEY = 'olearn.session.v1';

  /**
   * @typedef {{
   *  userId:number,
   *  role:'student'|'instructor'|'admin',
   *  name:string,
   *  level:number,
   *  permissions:string[]
   * }} Session
   */

  const ROLE_LEVEL = { student: 1, instructor: 5, admin: 9 };
  const ROLE_PERMS = {
    student: [
      'COURSE_VIEW',
      'COURSE_ENROLL',
      'LEARNING_VIEW',
      'ASSIGNMENT_VIEW',
      'ASSIGNMENT_SUBMIT',
      'QUIZ_VIEW',
      'QUIZ_ATTEMPT',
      'MESSAGE_SEND',
      'ANNOUNCEMENT_VIEW',
      'CALENDAR_VIEW',
      'PROFILE_EDIT',
      'SUPPORT_CREATE',
    ],
    instructor: [
      'COURSE_VIEW',
      'COURSE_CREATE',
      'COURSE_EDIT',
      'MATERIAL_UPLOAD',
      'ASSIGNMENT_CREATE',
      'ASSIGNMENT_REVIEW',
      'QUIZ_CREATE',
      'QUIZ_VIEW',
      'GRADE_EDIT',
      'MESSAGE_SEND',
      'ANNOUNCEMENT_VIEW',
      'ANNOUNCEMENT_PUBLISH',
      'CALENDAR_VIEW',
      'CALENDAR_EDIT',
      'PROFILE_EDIT',
      'SUPPORT_CREATE',
    ],
    admin: [
      'COURSE_VIEW',
      'COURSE_CREATE',
      'COURSE_EDIT',
      'MATERIAL_UPLOAD',
      'ASSIGNMENT_CREATE',
      'ASSIGNMENT_REVIEW',
      'QUIZ_CREATE',
      'QUIZ_VIEW',
      'GRADE_EDIT',
      'MESSAGE_SEND',
      'ANNOUNCEMENT_VIEW',
      'ANNOUNCEMENT_PUBLISH',
      'CALENDAR_VIEW',
      'CALENDAR_EDIT',
      'PROFILE_EDIT',
      'SUPPORT_CREATE',
      'USER_MANAGE',
      'AUDIT_VIEW',
      'REPORTS_VIEW',
      'SETTINGS_ADMIN',
    ],
  };

  const DEMO_USERS = [
    { userId: 1, role: 'student', username: 'student1', password: 'student123', name: 'Test Student' },
    { userId: 1, role: 'instructor', username: 'instructor1', password: 'instructor123', name: 'Raj Kumar' },
    { userId: 1, role: 'admin', username: 'admin1', password: 'admin123', name: 'System Admin' },
  ];

  function safeJsonParse(s) {
    try { return JSON.parse(s); } catch { return null; }
  }

  /** @returns {Session|null} */
  function getSession() {
    const raw = localStorage.getItem(KEY);
    const ses = raw ? safeJsonParse(raw) : null;
    if (!ses || !ses.role || !ses.userId) return null;
    return ses;
  }

  /** @param {Session} session */
  function setSession(session) {
    localStorage.setItem(KEY, JSON.stringify(session));
  }

  function clearSession() {
    localStorage.removeItem(KEY);
  }

  function signIn(username, password) {
    const u = DEMO_USERS.find(x => x.username === username && x.password === password);
    if (!u) return { ok: false, error: 'Invalid demo credentials.' };
    const level = ROLE_LEVEL[u.role] || 1;
    const permissions = ROLE_PERMS[u.role] || ROLE_PERMS.student;
    setSession({ userId: u.userId, role: u.role, name: u.name, level, permissions });
    return { ok: true };
  }

  function requireAuth({ redirectToLogin = true } = {}) {
    const s = getSession();
    if (!s && redirectToLogin) window.location.href = '/login.html';
    return s;
  }

  window.oLearnAuth = {
    DEMO_USERS,
    ROLE_LEVEL,
    ROLE_PERMS,
    getSession,
    setSession,
    clearSession,
    signIn,
    requireAuth,
  };
})();

