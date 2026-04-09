/* Role-based LMS UI shell. Uses backend APIs if available, otherwise mocks. */
(() => {
  const API = ''; // same-origin Spring Boot

  // Professional labels (avoid emoji/icons)
  const MAT_LABEL = { VIDEO: 'Video', PDF: 'Document', QUIZ: 'Quiz', ARTICLE: 'Article' };

  const toastwrap = document.getElementById('toastwrap');
  function toast(msg, ok = true) {
    const t = document.createElement('div');
    t.className = 'toast' + (ok ? '' : ' bad');
    t.textContent = msg;
    toastwrap.appendChild(t);
    setTimeout(() => t.remove(), 3200);
  }

  async function api(path, opts = {}) {
    try {
      const r = await fetch(API + path, {
        headers: { 'Content-Type': 'application/json', ...(opts.headers || {}) },
        ...opts,
      });
      if (!r.ok) throw new Error(String(r.status));
      return await r.json();
    } catch {
      return getMock(path, opts);
    }
  }

  // ---- Persistent preview state (localStorage) ----
  // This keeps the LMS feeling "real" even without a backend auth layer.
  const STORE_KEY = 'olearn.preview.state.v1';
  function safeParse(json) { try { return JSON.parse(json); } catch { return null; } }
  function loadState() {
    const raw = localStorage.getItem(STORE_KEY);
    const s = raw ? safeParse(raw) : null;
    return s && typeof s === 'object' ? s : null;
  }
  function saveState() {
    const state = {
      mockCourses,
      mockStudents,
      mockInstructors,
      mockEnrollments,
      mockMaterials,
      mockGrades,
      mockAnnouncements,
      mockMessages,
      nextEnrollId,
      nextMatId,
      nextAnnouncementId,
      // support (added later in file)
      __olearnTickets: window.__olearnTickets || [],
      // product-like modules
      mockProfile: window.__olearnProfile || null,
      mockAssignments: window.__olearnAssignments || [],
      mockSubmissions: window.__olearnSubmissions || [],
      mockQuizzes: window.__olearnQuizzes || [],
      mockQuizAttempts: window.__olearnQuizAttempts || [],
      mockCertificates: window.__olearnCertificates || [],
      mockNotifications: window.__olearnNotifications || [],
      mockAudit: window.__olearnAudit || [],
      mockCalendar: window.__olearnCalendar || [],
      mockBookmarks: window.__olearnBookmarks || [],
      mockNotes: window.__olearnNotes || [],
      mockTodos: window.__olearnTodos || [],
    };
    localStorage.setItem(STORE_KEY, JSON.stringify(state));
  }

  // ---- Mock fallback (extends what you already had in index.html) ----
  let mockCourses = [
    { courseId: 1, courseName: 'Advanced Java & Spring Boot', duration: '40 Hours', price: 49.99 },
    { courseId: 2, courseName: 'Data Structures & Algorithms', duration: '30 Hours', price: 29.99 },
    { courseId: 3, courseName: 'System Design Fundamentals', duration: '20 Hours', price: 39.99 },
    { courseId: 4, courseName: 'Operating Systems Deep Dive', duration: '35 Hours', price: 0 },
  ];
  let mockStudents = [{ studentId: 1, name: 'Test Student', email: 'student@example.com', learningPath: 'Computer Science' }];
  let mockInstructors = [{ instructorId: 1, name: 'Prof. Raj Kumar', email: 'raj@olearn.app', specialization: 'Java & Backend' }];
  let mockEnrollments = [];
  let mockMaterials = { 1: [], 2: [], 3: [], 4: [] };
  let mockGrades = {};
  let mockAnnouncements = [
    { id: 1, title: 'Welcome', body: 'Role-based access is enabled. This preview stores demo data in-memory when backend APIs are unavailable.', audience: 'all', createdAt: 'Today' },
  ];
  let mockMessages = [];
  let nextEnrollId = 1;
  let nextMatId = 1;
  let nextAnnouncementId = 2;

  // Hydrate from localStorage (if available)
  (function hydrate() {
    const s = loadState();
    if (!s) return;
    mockCourses = Array.isArray(s.mockCourses) ? s.mockCourses : mockCourses;
    mockStudents = Array.isArray(s.mockStudents) ? s.mockStudents : mockStudents;
    mockInstructors = Array.isArray(s.mockInstructors) ? s.mockInstructors : mockInstructors;
    mockEnrollments = Array.isArray(s.mockEnrollments) ? s.mockEnrollments : mockEnrollments;
    mockMaterials = (s.mockMaterials && typeof s.mockMaterials === 'object') ? s.mockMaterials : mockMaterials;
    mockGrades = (s.mockGrades && typeof s.mockGrades === 'object') ? s.mockGrades : mockGrades;
    mockAnnouncements = Array.isArray(s.mockAnnouncements) ? s.mockAnnouncements : mockAnnouncements;
    mockMessages = Array.isArray(s.mockMessages) ? s.mockMessages : mockMessages;
    nextEnrollId = Number.isFinite(s.nextEnrollId) ? s.nextEnrollId : nextEnrollId;
    nextMatId = Number.isFinite(s.nextMatId) ? s.nextMatId : nextMatId;
    nextAnnouncementId = Number.isFinite(s.nextAnnouncementId) ? s.nextAnnouncementId : nextAnnouncementId;
    if (Array.isArray(s.__olearnTickets)) window.__olearnTickets = s.__olearnTickets;

    // initialize new product modules
    window.__olearnProfile = (s.mockProfile && typeof s.mockProfile === 'object') ? s.mockProfile : null;
    window.__olearnAssignments = Array.isArray(s.mockAssignments) ? s.mockAssignments : [];
    window.__olearnSubmissions = Array.isArray(s.mockSubmissions) ? s.mockSubmissions : [];
    window.__olearnQuizzes = Array.isArray(s.mockQuizzes) ? s.mockQuizzes : [];
    window.__olearnQuizAttempts = Array.isArray(s.mockQuizAttempts) ? s.mockQuizAttempts : [];
    window.__olearnCertificates = Array.isArray(s.mockCertificates) ? s.mockCertificates : [];
    window.__olearnNotifications = Array.isArray(s.mockNotifications) ? s.mockNotifications : [];
    window.__olearnAudit = Array.isArray(s.mockAudit) ? s.mockAudit : [];
    window.__olearnCalendar = Array.isArray(s.mockCalendar) ? s.mockCalendar : [];
    window.__olearnBookmarks = Array.isArray(s.mockBookmarks) ? s.mockBookmarks : [];
    window.__olearnNotes = Array.isArray(s.mockNotes) ? s.mockNotes : [];
    window.__olearnTodos = Array.isArray(s.mockTodos) ? s.mockTodos : [];
  })();

  function audit(action, entity = '') {
    if (!window.__olearnAudit) window.__olearnAudit = [];
    window.__olearnAudit.unshift({ at: new Date().toLocaleString(), actor: session.name, role, action, entity });
    saveState();
  }

  function notify(title, body, audienceRole = 'all') {
    if (!window.__olearnNotifications) window.__olearnNotifications = [];
    window.__olearnNotifications.unshift({ id: String(Date.now()), at: new Date().toLocaleString(), title, body, audienceRole, read: false });
    saveState();
  }

  function getMock(path, opts) {
    const m = (opts.method || 'GET').toUpperCase();

    if (path === '/api/courses' && m === 'GET') return [...mockCourses];
    if (path === '/api/courses' && m === 'POST') {
      const body = JSON.parse(opts.body || '{}');
      const c = { courseId: mockCourses.length + 1, ...body };
      mockCourses.push(c);
      mockMaterials[c.courseId] = [];
      saveState();
      return c;
    }

    if (path === '/api/admin/students') return [...mockStudents];
    if (path === '/api/admin/instructors') return [...mockInstructors];
    if (path === '/api/admin/analytics') {
      const paid = mockEnrollments.filter(e => ['COURSE_UNLOCKED', 'LEARNING_IN_PROGRESS', 'COURSE_COMPLETED'].includes(e.state));
      return {
        totalStudents: mockStudents.length,
        totalCourses: mockCourses.length,
        totalEnrollments: mockEnrollments.length,
        totalRevenue: paid.reduce((s, e) => s + (e.course?.price || 0), 0),
        completedCourses: mockEnrollments.filter(e => e.state === 'COURSE_COMPLETED').length,
      };
    }
    if (path === '/api/admin/enrollments') return [...mockEnrollments];

    const dmatch = path.match(/\/api\/students\/(\d+)\/enrollments/);
    if (dmatch && m === 'GET') return mockEnrollments.filter(e => e.student?.studentId == dmatch[1]);

    if (path.includes('/api/enrollments/initiate') && m === 'POST') {
      const u = new URLSearchParams(path.split('?')[1]);
      const sid = parseInt(u.get('studentId'));
      const cid = parseInt(u.get('courseId'));
      const exists = mockEnrollments.find(e => e.student?.studentId === sid && e.course?.courseId === cid);
      if (exists) return exists;
      const student = mockStudents.find(s => s.studentId === sid) || mockStudents[0];
      const course = mockCourses.find(c => c.courseId === cid);
      const en = { enrollmentId: nextEnrollId++, student, course, state: 'ENROLLMENT_INITIATED' };
      mockEnrollments.push(en);
      saveState();
      return en;
    }

    const payM = path.match(/\/api\/enrollments\/(\d+)\/pay/);
    if (payM && m === 'POST') {
      const en = mockEnrollments.find(e => e.enrollmentId == payM[1]);
      if (en) en.state = 'COURSE_UNLOCKED';
      saveState();
      return en;
    }

    const startM = path.match(/\/api\/students\/enrollments\/(\d+)\/(start|complete)/);
    if (startM && m === 'POST') {
      const en = mockEnrollments.find(e => e.enrollmentId == startM[1]);
      if (en) en.state = startM[2] === 'start' ? 'LEARNING_IN_PROGRESS' : 'COURSE_COMPLETED';
      saveState();
      return en;
    }

    const matGet = path.match(/\/api\/instructors\/courses\/(\d+)\/materials/);
    if (matGet && m === 'GET') return mockMaterials[matGet[1]] || [];
    if (matGet && m === 'POST') {
      const cid = matGet[1];
      const body = JSON.parse(opts.body || '{}');
      const mat = { materialId: nextMatId++, ...body, course: mockCourses.find(c => c.courseId == cid) };
      if (!mockMaterials[cid]) mockMaterials[cid] = [];
      mockMaterials[cid].push(mat);
      saveState();
      return mat;
    }

    const gradeM = path.match(/\/api\/admin\/enrollments\/(\d+)\/grade/);
    if (gradeM && m === 'POST') {
      const body = JSON.parse(opts.body || '{}');
      mockGrades[gradeM[1]] = body.grade;
      saveState();
      return { success: true };
    }

    // UI-only feature endpoints (mock only)
    if (path === '/ui/announcements' && m === 'GET') return [...mockAnnouncements];
    if (path === '/ui/announcements' && m === 'POST') {
      const body = JSON.parse(opts.body || '{}');
      const a = { id: nextAnnouncementId++, createdAt: 'Just now', ...body };
      mockAnnouncements.unshift(a);
      audit('ANNOUNCEMENT_PUBLISHED', `announcement:${a.id}`);
      notify('New announcement', a.title, 'all');
      saveState();
      return a;
    }
    if (path === '/ui/messages' && m === 'GET') return [...mockMessages];
    if (path === '/ui/messages' && m === 'POST') {
      const body = JSON.parse(opts.body || '{}');
      const msg = { id: mockMessages.length + 1, createdAt: 'Just now', ...body };
      mockMessages.unshift(msg);
      audit('MESSAGE_SENT', `message:${msg.id}`);
      saveState();
      return msg;
    }

    // Product-like modules (preview persistence)
    if (path === '/ui/profile' && m === 'GET') {
      return window.__olearnProfile || { name: session.name, email: role + '@olearn.local', role, organization: 'oLearn', timezone: 'Local' };
    }
    if (path === '/ui/profile' && m === 'POST') {
      const body = JSON.parse(opts.body || '{}');
      window.__olearnProfile = { ...(window.__olearnProfile || {}), ...body };
      audit('PROFILE_UPDATED', 'profile:self');
      saveState();
      return window.__olearnProfile;
    }
    if (path === '/ui/assignments' && m === 'GET') return [...(window.__olearnAssignments || [])];
    if (path === '/ui/assignments' && m === 'POST') {
      const body = JSON.parse(opts.body || '{}');
      const a = { id: String(Date.now()), createdAt: new Date().toLocaleString(), status: 'Open', ...body };
      if (!window.__olearnAssignments) window.__olearnAssignments = [];
      window.__olearnAssignments.unshift(a);
      audit('ASSIGNMENT_CREATED', `assignment:${a.id}`);
      notify('New assignment', a.title, 'student');
      saveState();
      return a;
    }
    if (path === '/ui/submissions' && m === 'GET') return [...(window.__olearnSubmissions || [])];
    if (path === '/ui/submissions' && m === 'POST') {
      const body = JSON.parse(opts.body || '{}');
      const s = { id: String(Date.now()), submittedAt: new Date().toLocaleString(), status: 'Submitted', grade: '', feedback: '', ...body };
      if (!window.__olearnSubmissions) window.__olearnSubmissions = [];
      window.__olearnSubmissions.unshift(s);
      audit('ASSIGNMENT_SUBMITTED', `assignment:${s.assignmentId}`);
      notify('Submission received', `Assignment ${s.assignmentId}`, 'instructor');
      saveState();
      return s;
    }
    if (path === '/ui/quizzes' && m === 'GET') return [...(window.__olearnQuizzes || [])];
    if (path === '/ui/quizzes' && m === 'POST') {
      const body = JSON.parse(opts.body || '{}');
      const q = { id: String(Date.now()), createdAt: new Date().toLocaleString(), status: 'Open', ...body };
      if (!window.__olearnQuizzes) window.__olearnQuizzes = [];
      window.__olearnQuizzes.unshift(q);
      audit('QUIZ_CREATED', `quiz:${q.id}`);
      notify('New quiz', q.title, 'student');
      saveState();
      return q;
    }
    if (path === '/ui/quizAttempts' && m === 'GET') return [...(window.__olearnQuizAttempts || [])];
    if (path === '/ui/quizAttempts' && m === 'POST') {
      const body = JSON.parse(opts.body || '{}');
      const a = { id: String(Date.now()), completedAt: new Date().toLocaleString(), ...body };
      if (!window.__olearnQuizAttempts) window.__olearnQuizAttempts = [];
      window.__olearnQuizAttempts.unshift(a);
      audit('QUIZ_ATTEMPT_RECORDED', `quiz:${a.quizId}`);
      saveState();
      return a;
    }
    if (path === '/ui/certificates' && m === 'GET') return [...(window.__olearnCertificates || [])];
    if (path === '/ui/notifications' && m === 'GET') return [...(window.__olearnNotifications || [])];
    if (path === '/ui/notifications/markAllRead' && m === 'POST') {
      (window.__olearnNotifications || []).forEach(n => n.read = true);
      saveState();
      return { ok: true };
    }
    if (path === '/ui/audit' && m === 'GET') return [...(window.__olearnAudit || [])];
    if (path === '/ui/calendar' && m === 'GET') return [...(window.__olearnCalendar || [])];
    if (path === '/ui/calendar' && m === 'POST') {
      const body = JSON.parse(opts.body || '{}');
      const e = { id: String(Date.now()), ...body };
      if (!window.__olearnCalendar) window.__olearnCalendar = [];
      window.__olearnCalendar.unshift(e);
      audit('CALENDAR_EVENT_CREATED', `event:${e.id}`);
      saveState();
      return e;
    }
    if (path === '/ui/bookmarks' && m === 'GET') return [...(window.__olearnBookmarks || [])];
    if (path === '/ui/bookmarks' && m === 'POST') {
      const body = JSON.parse(opts.body || '{}');
      if (!window.__olearnBookmarks) window.__olearnBookmarks = [];
      window.__olearnBookmarks.unshift(body);
      saveState();
      return body;
    }
    if (path === '/ui/notes' && m === 'GET') return [...(window.__olearnNotes || [])];
    if (path === '/ui/notes' && m === 'POST') {
      const body = JSON.parse(opts.body || '{}');
      if (!window.__olearnNotes) window.__olearnNotes = [];
      window.__olearnNotes.unshift({ id: String(Date.now()), at: new Date().toLocaleString(), ...body });
      saveState();
      return body;
    }
    if (path === '/ui/todos' && m === 'GET') return [...(window.__olearnTodos || [])];
    if (path === '/ui/todos' && m === 'POST') {
      const body = JSON.parse(opts.body || '{}');
      if (!window.__olearnTodos) window.__olearnTodos = [];
      window.__olearnTodos.unshift({ id: String(Date.now()), done: false, ...body });
      saveState();
      return body;
    }

    return {};
  }

  const STATE_META = {
    ENROLLMENT_INITIATED: { label: 'Enrolled', cls: 'info' },
    PROCESSING_PAYMENT: { label: 'Payment', cls: 'warn' },
    COURSE_UNLOCKED: { label: 'Unlocked', cls: '' },
    LEARNING_IN_PROGRESS: { label: 'Learning', cls: 'warn' },
    COURSE_COMPLETED: { label: 'Completed', cls: '' },
  };
  function statePill(state) {
    const m = STATE_META[state] || { label: state, cls: 'info' };
    return `<span class="badge ${m.cls}">${m.label}</span>`;
  }

  // ---- Auth/session ----
  const session = window.oLearnAuth.requireAuth();
  const role = session.role;
  const userId = session.userId;
  const permissions = Array.isArray(session.permissions) ? session.permissions : [];

  function hasPerm(p) {
    // Explicit permission list, with role hierarchy fallback
    if (permissions.includes(p)) return true;
    // Backward compatibility if session is old
    const lvl = Number(session.level || 0);
    const roleLvl = (window.oLearnAuth.ROLE_LEVEL && window.oLearnAuth.ROLE_LEVEL[role]) || 0;
    return Math.max(lvl, roleLvl) >= 9; // admin override
  }

  // ---- Layout wiring ----
  const who = document.getElementById('who');
  const roleBadge = document.getElementById('roleBadge');
  who.textContent = session.name;
  roleBadge.textContent = role.toUpperCase();

  document.getElementById('logoutBtn').addEventListener('click', () => {
    window.oLearnAuth.clearSession();
    window.location.href = '/login.html';
  });
  document.getElementById('notifyBtn').addEventListener('click', () => {
    // Route to a professional support/notifications area in real deployments.
    goto('support');
  });

  // ---- Nav model (role-aware) ----
  const NAV = [
    { section: 'Workspace' },
    { id: 'dashboard', label: 'Dashboard', perms: ['COURSE_VIEW'] },
    { id: 'courses', label: 'Courses', perms: ['COURSE_VIEW'] },
    { id: 'course', label: 'Course detail', perms: ['COURSE_VIEW'] },
    { id: 'learning', label: 'My learning', perms: ['LEARNING_VIEW'] },
    { id: 'assignments', label: 'Assignments', perms: ['ASSIGNMENT_VIEW','ASSIGNMENT_CREATE'] },
    { id: 'quizzes', label: 'Quizzes', perms: ['QUIZ_VIEW','QUIZ_CREATE'] },
    { id: 'grades', label: 'Grades', perms: ['GRADE_EDIT','LEARNING_VIEW'] },
    { id: 'messages', label: 'Messages', perms: ['MESSAGE_SEND'] },
    { id: 'calendar', label: 'Calendar', perms: ['CALENDAR_VIEW'] },
    { id: 'announcements', label: 'Announcements', perms: ['ANNOUNCEMENT_VIEW'] },
    { id: 'notifications', label: 'Notifications', perms: ['COURSE_VIEW'] },
    { id: 'bookmarks', label: 'Bookmarks', perms: ['COURSE_VIEW'] },
    { id: 'notes', label: 'Notes', perms: ['COURSE_VIEW'] },
    { id: 'todos', label: 'To‑dos', perms: ['COURSE_VIEW'] },
    { id: 'profile', label: 'Profile', perms: ['PROFILE_EDIT'] },
    { id: 'support', label: 'Support', perms: ['SUPPORT_CREATE'] },
    { section: 'Administration', roles: ['admin'] },
    { id: 'users', label: 'Users', perms: ['USER_MANAGE'] },
    { id: 'reports', label: 'Reports & analytics', perms: ['REPORTS_VIEW'] },
    { id: 'audit', label: 'Audit log', perms: ['AUDIT_VIEW'] },
    { id: 'settings', label: 'Settings', perms: ['SETTINGS_ADMIN'] },
  ];

  const nav = document.getElementById('nav');
  function renderNav() {
    nav.innerHTML = NAV.filter(x => {
      if (x.section) return true;
      if (x.roles && !x.roles.includes(role)) return false;
      if (!x.perms) return true;
      return x.perms.some(p => hasPerm(p));
    }).map(x => {
      if (x.section) return `<div class="section">${x.section}</div>`;
      return `<a href="#${x.id}" data-nav="${x.id}"><span>${x.label}</span></a>`;
    }).join('');
  }
  renderNav();

  const pageTitle = document.getElementById('pageTitle');
  const pageSub = document.getElementById('pageSub');
  const page = document.getElementById('page');
  const quick1 = document.getElementById('quickAction1');
  const quick2 = document.getElementById('quickAction2');

  function setActiveNav(id) {
    nav.querySelectorAll('a[data-nav]').forEach(a => a.classList.toggle('active', a.dataset.nav === id));
  }

  function setHeader({ title, sub, qa1, qa2 }) {
    pageTitle.textContent = title;
    pageSub.textContent = sub || '';
    quick1.textContent = qa1?.label || 'Quick action';
    quick2.textContent = qa2?.label || 'Create';
    quick1.onclick = qa1?.onClick || (() => toast('No quick action for this page.'));
    quick2.onclick = qa2?.onClick || (() => toast('Nothing to create here.'));
  }

  // ---- Pages ----
  async function showDashboard() {
    setHeader({
      title: 'Dashboard',
      sub: role === 'student'
        ? 'Track progress, upcoming items, and quick access.'
        : role === 'instructor'
          ? 'Manage content, engagement, and grading.'
          : 'Monitor system health and usage.',
      qa1: { label: 'View announcements', onClick: () => goto('announcements') },
      qa2: { label: role === 'admin' ? 'New announcement' : 'New message', onClick: () => goto(role === 'admin' ? 'announcements' : 'messages') },
    });

    const [courses, enrollments, analytics] = await Promise.all([
      api('/api/courses'),
      role === 'student' ? api(`/api/students/${userId}/enrollments`) : api('/api/admin/enrollments'),
      role === 'admin' ? api('/api/admin/analytics') : null,
    ]);

    const kpis = role === 'admin'
      ? [
          { num: analytics.totalStudents, lbl: 'Students' },
          { num: analytics.totalCourses, lbl: 'Courses' },
          { num: analytics.totalEnrollments, lbl: 'Enrollments' },
        ]
      : role === 'instructor'
        ? [
            { num: courses.length, lbl: 'Courses' },
            { num: enrollments.length, lbl: 'Enrollments' },
            { num: mockAnnouncements.length, lbl: 'Announcements' },
          ]
        : [
            { num: enrollments.length, lbl: 'My enrollments' },
            { num: courses.length, lbl: 'Catalog courses' },
            { num: mockAnnouncements.length, lbl: 'Announcements' },
          ];

    const upcoming = [
      { t: 'Assignment', d: 'Data Structures — Arrays Worksheet', when: 'Tomorrow' },
      { t: 'Quiz', d: 'System Design — Basics Quiz', when: 'Fri' },
      { t: 'Live session', d: 'Spring Boot — Q&A', when: 'Next week' },
    ];

    page.innerHTML = `
      <div class="grid cols-3">
        ${kpis.map(k => `<div class="card kpi"><div><div class="lbl">${k.lbl}</div><div class="num">${k.num}</div></div><div class="badge">Live</div></div>`).join('')}
      </div>
      <div style="height:14px"></div>
      <div class="grid cols-2">
        <div class="card">
          <h3>Upcoming</h3>
          <div class="muted">Upcoming events</div>
          <div style="height:10px"></div>
          ${upcoming.map(u => `<div style="display:flex;justify-content:space-between;gap:10px;padding:10px 0;border-bottom:1px dashed var(--border)">
              <div><strong>${u.t}</strong><div class="muted" style="font-size:.9rem">${u.d}</div></div>
              <div class="badge info">${u.when}</div>
            </div>`).join('')}
        </div>
        <div class="card">
          <h3>Quick links</h3>
          <div class="muted">Role-aware shortcuts</div>
          <div style="height:12px"></div>
          <div style="display:flex;gap:10px;flex-wrap:wrap">
            ${role === 'student'
              ? `<button class="btn primary" onclick="window.oLearnGoto('courses')">Browse catalog</button>
                 <button class="btn outline" onclick="window.oLearnGoto('learning')">My learning</button>`
              : role === 'instructor'
                ? `<button class="btn primary" onclick="window.oLearnGoto('courses')">Manage materials</button>
                   <button class="btn outline" onclick="window.oLearnGoto('grades')">Gradebook</button>`
                : `<button class="btn primary" onclick="window.oLearnGoto('reports')">Analytics</button>
                   <button class="btn outline" onclick="window.oLearnGoto('users')">User directory</button>`}
          </div>
        </div>
      </div>
    `;
  }

  async function showCourses() {
    setHeader({
      title: 'Courses',
      sub: role === 'student' ? 'Browse and enroll.' : role === 'instructor' ? 'Create courses and upload materials.' : 'Manage course catalog.',
      qa1: { label: 'Refresh', onClick: () => goto('courses') },
      qa2: { label: role === 'instructor' ? 'Create course' : 'New announcement', onClick: () => role === 'instructor' ? openCreateCourse() : goto('announcements') },
    });

    const courses = await api('/api/courses');
    const enrollments = role === 'student' ? await api(`/api/students/${userId}/enrollments`) : [];
    const enrolledIds = new Set((enrollments || []).map(e => e.course?.courseId));

    page.innerHTML = `
      <div class="grid cols-2">
        <div class="card">
          <h3>Catalog</h3>
          <p class="muted" style="margin:0 0 12px">Search and enroll (demo payment flow supported).</p>
          <div class="field">
            <label>Search</label>
            <input id="courseSearch" placeholder="Type to filter..." />
          </div>
          <div style="height:10px"></div>
          <div id="courseList"></div>
        </div>
        <div class="card">
          <h3>${role === 'student' ? 'My status' : role === 'instructor' ? 'Instructor tools' : 'Admin tools'}</h3>
          <div id="courseSide" class="muted"></div>
        </div>
      </div>
    `;

    const list = document.getElementById('courseList');
    function renderList(filter = '') {
      const q = filter.trim().toLowerCase();
      const items = courses.filter(c => c.courseName.toLowerCase().includes(q));
      list.innerHTML = items.map(c => {
        const isEnrolled = enrolledIds.has(c.courseId);
        return `<div style="padding:12px 0;border-bottom:1px dashed var(--border)">
          <div style="display:flex;justify-content:space-between;gap:10px;align-items:flex-start">
            <div>
              <strong>${c.courseName}</strong>
              <div class="muted" style="font-size:.9rem">⏱ ${c.duration} · 💵 ${c.price > 0 ? '$' + Number(c.price).toFixed(2) : 'Free'}</div>
            </div>
            ${role === 'student'
              ? `<button class="btn ${isEnrolled ? 'ghost' : 'primary'}" style="white-space:nowrap" ${isEnrolled ? 'disabled' : ''} onclick="window.oLearnEnroll(${c.courseId})">
                  ${isEnrolled ? 'Enrolled' : (c.price > 0 ? 'Enroll & Pay' : 'Enroll')}
                </button>`
              : `<button class="btn outline" style="white-space:nowrap" onclick="window.oLearnOpenMaterials(${c.courseId})">Materials</button>`}
          </div>
        </div>`;
      }).join('') || `<div class="muted" style="padding:10px 0">No courses match.</div>`;
    }
    renderList();
    document.getElementById('courseSearch').addEventListener('input', (e) => renderList(e.target.value));

    const side = document.getElementById('courseSide');
    if (role === 'student') {
      side.innerHTML = `
        <div class="badge info">Tip</div>
        <div style="height:10px"></div>
        Enroll in a course to unlock <strong>My learning</strong>, track progress, and view materials.
      `;
    } else if (role === 'instructor') {
      side.innerHTML = `
        <div class="badge">Upload</div>
        <div style="height:10px"></div>
        Open any course materials to upload content (Video/PDF/Quiz/Article).
        <div style="height:12px"></div>
        <button class="btn primary" onclick="window.oLearnCreateCourse()">Create a course</button>
      `;
    } else {
      side.innerHTML = `
        <div class="badge warn">Admin</div>
        <div style="height:10px"></div>
        Use <strong>Reports</strong> and <strong>Users</strong> to monitor the platform. Course deletion is demo-only in the old ` + "`index.html`" + `.
      `;
    }
  }

  async function showLearning() {
    setHeader({
      title: 'My learning',
      sub: 'Enrollments, progress, and materials.',
      qa1: { label: 'Refresh', onClick: () => goto('learning') },
      qa2: { label: 'Browse courses', onClick: () => goto('courses') },
    });

    const enrollments = await api(`/api/students/${userId}/enrollments`);
    if (!enrollments.length) {
      page.innerHTML = `<div class="card"><h3>No enrollments yet</h3><p class="muted">Go to Courses and enroll in something.</p></div>`;
      return;
    }

    const cards = [];
    for (const en of enrollments) {
      const mats = await api(`/api/instructors/courses/${en.course?.courseId}/materials`);
      cards.push(`
        <div class="card">
          <div style="display:flex;justify-content:space-between;gap:10px;align-items:flex-start">
            <div>
              <h3 style="margin:0">${en.course?.courseName}</h3>
              <div class="muted">⏱ ${en.course?.duration} · ${statePill(en.state)}</div>
            </div>
            <div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:flex-end">
              ${en.state === 'COURSE_UNLOCKED' ? `<button class="btn primary" onclick="window.oLearnStart(${en.enrollmentId})">Start</button>` : ''}
              ${en.state === 'LEARNING_IN_PROGRESS' ? `<button class="btn outline" onclick="window.oLearnComplete(${en.enrollmentId})">Complete</button>` : ''}
            </div>
          </div>
          <div style="height:10px"></div>
          <div class="muted" style="font-weight:700;font-size:.85rem;letter-spacing:.6px;text-transform:uppercase">Materials</div>
          <div style="height:8px"></div>
          ${mats.length ? mats.map(m => `<div style="display:flex;gap:10px;align-items:center;padding:8px 0;border-bottom:1px dashed var(--border)">
              <div style="flex:1;min-width:0"><strong>${m.title}</strong><div class="muted" style="font-size:.88rem">${MAT_LABEL[m.fileType] || m.fileType}</div></div>
              <div class="badge info">Available</div>
            </div>`).join('') : `<div class="muted">No materials available yet.</div>`}
        </div>
      `);
    }

    page.innerHTML = `<div class="grid cols-2">${cards.join('')}</div>`;
  }

  async function showGrades() {
    setHeader({
      title: 'Grades',
      sub: role === 'student' ? 'Your grades per enrollment.' : role === 'instructor' ? 'Gradebook (demo).' : 'Platform grade overview (demo).',
      qa1: { label: 'Refresh', onClick: () => goto('grades') },
      qa2: { label: 'Message student', onClick: () => goto('messages') },
    });

    const enrollments = role === 'student' ? await api(`/api/students/${userId}/enrollments`) : await api('/api/admin/enrollments');
    page.innerHTML = `
      <div class="card">
        <h3>${role === 'student' ? 'My grades' : 'Gradebook'}</h3>
        <p class="muted" style="margin:0 0 12px">This is a demo UI; grade updates write to in-memory mock when backend isn’t providing grade endpoints.</p>
        <table class="table">
          <thead><tr>
            <th>Enrollment</th>
            <th>Student</th>
            <th>Course</th>
            <th>Status</th>
            <th>Grade</th>
            ${role === 'student' ? '' : '<th>Action</th>'}
          </tr></thead>
          <tbody>
            ${enrollments.map(e => {
              const g = mockGrades[String(e.enrollmentId)] || '';
              return `<tr>
                <td>#${e.enrollmentId}</td>
                <td>${e.student?.name || (role === 'student' ? session.name : '—')}</td>
                <td>${e.course?.courseName || '—'}</td>
                <td>${statePill(e.state)}</td>
                <td>${role === 'student'
                  ? (g ? `<span class="badge">${g}</span>` : '<span class="muted">—</span>')
                  : `<input style="width:110px" value="${g}" placeholder="A / 92%" id="g-${e.enrollmentId}" />`}
                </td>
                ${role === 'student' ? '' : `<td><button class="btn ghost" onclick="window.oLearnSaveGrade(${e.enrollmentId})">Save</button></td>`}
              </tr>`;
            }).join('') || `<tr><td colspan="${role === 'student' ? 5 : 6}" class="muted">No enrollments yet.</td></tr>`}
          </tbody>
        </table>
      </div>
    `;
  }

  async function showAnnouncements() {
    setHeader({
      title: 'Announcements',
      sub: 'Broadcast updates to the platform (demo).',
      qa1: { label: 'Refresh', onClick: () => goto('announcements') },
      qa2: { label: 'New announcement', onClick: () => openAnnouncementComposer() },
    });

    const items = await api('/ui/announcements');
    const visible = items.filter(a => a.audience === 'all' || a.audience === role);
    page.innerHTML = `
      <div class="grid cols-2">
        <div class="card">
          <h3>Feed</h3>
          <p class="muted" style="margin:0 0 12px">Visible announcements for your role.</p>
          ${visible.map(a => `
            <div style="padding:12px 0;border-bottom:1px dashed var(--border)">
              <div style="display:flex;justify-content:space-between;gap:10px">
                <strong>${a.title}</strong>
                <span class="badge info">${a.createdAt}</span>
              </div>
              <div class="muted" style="margin-top:6px">${a.body}</div>
              <div style="margin-top:8px"><span class="badge">${(a.audience || 'all').toUpperCase()}</span></div>
            </div>
          `).join('') || `<div class="muted">No announcements.</div>`}
        </div>
        <div class="card">
          <h3>Create</h3>
          <p class="muted" style="margin:0 0 12px">Admins/instructors can publish; students can only read (enforced in UI).</p>
          <div id="annComposer"></div>
        </div>
      </div>
    `;
    openAnnouncementComposer();
  }

  function openAnnouncementComposer() {
    const el = document.getElementById('annComposer');
    if (!el) return;
    if (role === 'student') {
      el.innerHTML = `<div class="muted">You don’t have permission to publish announcements.</div>`;
      return;
    }
    el.innerHTML = `
      <div class="field">
        <label>Title</label>
        <input id="annTitle" placeholder="e.g. Midterm schedule" />
      </div>
      <div style="height:10px"></div>
      <div class="field">
        <label>Audience</label>
        <select id="annAudience">
          <option value="all">All</option>
          <option value="student">Students</option>
          <option value="instructor">Instructors</option>
          <option value="admin">Admins</option>
        </select>
      </div>
      <div style="height:10px"></div>
      <div class="field">
        <label>Body</label>
        <textarea id="annBody" rows="4" placeholder="Write the announcement..."></textarea>
      </div>
      <div style="height:12px"></div>
      <button class="btn primary" onclick="window.oLearnPostAnnouncement()">Publish</button>
    `;
  }

  async function showMessages() {
    setHeader({
      title: 'Messages',
      sub: 'Direct messaging (demo).',
      qa1: { label: 'Refresh', onClick: () => goto('messages') },
      qa2: { label: 'Compose', onClick: () => openMessageComposer() },
    });

    const msgs = await api('/ui/messages');
    page.innerHTML = `
      <div class="grid cols-2">
        <div class="card">
          <h3>Inbox</h3>
          <p class="muted" style="margin:0 0 12px">Messages are stored in-memory in demo mode.</p>
          ${msgs.map(m => `
            <div style="padding:12px 0;border-bottom:1px dashed var(--border)">
              <div style="display:flex;justify-content:space-between;gap:10px">
                <strong>${m.subject}</strong>
                <span class="badge info">${m.createdAt}</span>
              </div>
              <div class="muted" style="margin-top:6px">From: ${m.from} · To: ${m.to}</div>
              <div style="margin-top:8px">${m.body}</div>
            </div>
          `).join('') || `<div class="muted">No messages.</div>`}
        </div>
        <div class="card">
          <h3>Compose</h3>
          <div id="msgComposer"></div>
        </div>
      </div>
    `;
    openMessageComposer();
  }

  function openMessageComposer() {
    const el = document.getElementById('msgComposer');
    if (!el) return;
    const defaultTo = role === 'student' ? 'Prof. Raj Kumar' : 'Test Student';
    el.innerHTML = `
      <div class="field">
        <label>To</label>
        <input id="msgTo" value="${defaultTo}" />
      </div>
      <div style="height:10px"></div>
      <div class="field">
        <label>Subject</label>
        <input id="msgSubject" placeholder="Subject" />
      </div>
      <div style="height:10px"></div>
      <div class="field">
        <label>Message</label>
        <textarea id="msgBody" rows="4" placeholder="Write your message..."></textarea>
      </div>
      <div style="height:12px"></div>
      <button class="btn primary" onclick="window.oLearnSendMessage()">Send</button>
    `;
  }

  async function showCalendar() {
    setHeader({
      title: 'Calendar',
      sub: 'Events and deadlines.',
      qa1: { label: 'Refresh', onClick: () => goto('calendar') },
      qa2: { label: 'Add event', onClick: () => openCalendarCreate() },
    });
    const items = await api('/ui/calendar');
    page.innerHTML = `
      <div class="grid cols-2">
        <div class="card">
          <h3>Agenda</h3>
          ${(items || []).map(i => `<div style="display:flex;justify-content:space-between;gap:10px;padding:12px 0;border-bottom:1px dashed var(--border)">
            <div><strong>${i.title}</strong><div class="muted">${i.at}</div></div>
            <span class="badge info">${i.type || 'Event'}</span>
          </div>`).join('') || `<div class="muted">No events.</div>`}
        </div>
        <div class="card">
          <h3>Create event</h3>
          <div id="calCreate"></div>
        </div>
      </div>
    `;
    openCalendarCreate();
  }

  function openCalendarCreate() {
    const el = document.getElementById('calCreate');
    if (!el) return;
    el.innerHTML = `
      <div class="field"><label>Title</label><input id="calTitle" placeholder="e.g. Live session" /></div>
      <div style="height:10px"></div>
      <div class="field"><label>When</label><input id="calAt" placeholder="e.g. 2026-04-09 15:00" /></div>
      <div style="height:10px"></div>
      <div class="field"><label>Type</label>
        <select id="calType"><option>Event</option><option>Deadline</option><option>Session</option><option>Exam</option></select>
      </div>
      <div style="height:12px"></div>
      <button class="btn primary" onclick="window.oLearnCreateEvent()">Create</button>
    `;
  }

  async function showAssignments() {
    setHeader({
      title: 'Assignments',
      sub: role === 'student' ? 'View and submit assignments (demo).' : 'Create and review submissions (demo).',
      qa1: { label: 'Refresh', onClick: () => goto('assignments') },
      qa2: { label: role === 'instructor' ? 'Create assignment' : 'Submit', onClick: () => toast('Assignment workflow is demo-only.') },
    });
    page.innerHTML = `
      <div class="grid cols-2">
        <div class="card">
          <h3>Active</h3>
          <div class="muted">Assignment management is UI-only in this version.</div>
          <div style="height:12px"></div>
          <div><strong>DSA — Arrays Worksheet</strong><div class="muted">Due: Tomorrow</div></div>
          <div style="height:10px"></div>
          <div><strong>Spring Boot — REST API Mini Project</strong><div class="muted">Due: Next week</div></div>
        </div>
        <div class="card">
          <h3>${role === 'student' ? 'Submission' : 'Review'}</h3>
          <div class="field"><label>Notes</label><textarea rows="4" placeholder="Add notes..."></textarea></div>
          <div style="height:12px"></div>
          <button class="btn primary" onclick="window.oLearnToast('Saved (demo)')">Save</button>
        </div>
      </div>
    `;
  }

  async function showQuizzes() {
    setHeader({
      title: 'Quizzes',
      sub: 'Create, attempt, and review quizzes (demo).',
      qa1: { label: 'Refresh', onClick: () => goto('quizzes') },
      qa2: { label: role === 'instructor' ? 'Create quiz' : 'Start quiz', onClick: () => toast('Quiz engine is demo-only.') },
    });
    page.innerHTML = `
      <div class="card">
        <h3>Quiz list</h3>
        <p class="muted" style="margin:0 0 12px">A full quiz engine would require backend persistence; this UI demonstrates navigation + role gating.</p>
        <table class="table">
          <thead><tr><th>Quiz</th><th>Course</th><th>Time</th><th>Status</th></tr></thead>
          <tbody>
            <tr><td>Basics Quiz</td><td>System Design</td><td>10 min</td><td><span class="badge info">Open</span></td></tr>
            <tr><td>Arrays Quiz</td><td>DSA</td><td>15 min</td><td><span class="badge warn">Scheduled</span></td></tr>
          </tbody>
        </table>
      </div>
    `;
  }

  async function showUsers() {
    setHeader({
      title: 'Users',
      sub: 'Students and instructors directory.',
      qa1: { label: 'Refresh', onClick: () => goto('users') },
      qa2: { label: 'Invite user', onClick: () => toast('Invites are demo-only.') },
    });
    const [students, instructors] = await Promise.all([api('/api/admin/students'), api('/api/admin/instructors')]);
    page.innerHTML = `
      <div class="grid cols-2">
        <div class="card">
          <h3>Students</h3>
          <table class="table">
            <thead><tr><th>ID</th><th>Name</th><th>Email</th></tr></thead>
            <tbody>
              ${students.map(s => `<tr><td>#${s.studentId}</td><td>${s.name}</td><td>${s.email}</td></tr>`).join('') || `<tr><td colspan="3" class="muted">None.</td></tr>`}
            </tbody>
          </table>
        </div>
        <div class="card">
          <h3>Instructors</h3>
          <table class="table">
            <thead><tr><th>ID</th><th>Name</th><th>Email</th></tr></thead>
            <tbody>
              ${instructors.map(i => `<tr><td>#${i.instructorId}</td><td>${i.name}</td><td>${i.email}</td></tr>`).join('') || `<tr><td colspan="3" class="muted">None.</td></tr>`}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  async function showReports() {
    setHeader({
      title: 'Reports & analytics',
      sub: 'System overview powered by `/api/admin/analytics` (with mock fallback).',
      qa1: { label: 'Refresh', onClick: () => goto('reports') },
      qa2: { label: 'Export', onClick: () => toast('Export is demo-only.') },
    });
    const analytics = await api('/api/admin/analytics');
    const enrollments = await api('/api/admin/enrollments');
    page.innerHTML = `
      <div class="grid cols-3">
        <div class="card kpi"><div><div class="lbl">Students</div><div class="num">${analytics.totalStudents}</div></div><div class="badge">Total</div></div>
        <div class="card kpi"><div><div class="lbl">Courses</div><div class="num">${analytics.totalCourses}</div></div><div class="badge info">Catalog</div></div>
        <div class="card kpi"><div><div class="lbl">Revenue</div><div class="num">$${Number(analytics.totalRevenue || 0).toFixed(2)}</div></div><div class="badge warn">Gross</div></div>
      </div>
      <div style="height:14px"></div>
      <div class="card">
        <h3>Enrollment log</h3>
        <table class="table">
          <thead><tr><th>ID</th><th>Student</th><th>Course</th><th>Status</th></tr></thead>
          <tbody>
            ${enrollments.map(e => `<tr><td>#${e.enrollmentId}</td><td>${e.student?.name || '—'}</td><td>${e.course?.courseName || '—'}</td><td>${statePill(e.state)}</td></tr>`).join('') || `<tr><td colspan="4" class="muted">No enrollments.</td></tr>`}
          </tbody>
        </table>
      </div>
    `;
  }

  async function showNotifications() {
    setHeader({
      title: 'Notifications',
      sub: 'System and activity notifications.',
      qa1: { label: 'Mark all read', onClick: async () => { await api('/ui/notifications/markAllRead', { method: 'POST' }); toast('Updated.'); goto('notifications'); } },
      qa2: { label: 'Refresh', onClick: () => goto('notifications') },
    });
    const items = await api('/ui/notifications');
    const visible = (items || []).filter(n => n.audienceRole === 'all' || n.audienceRole === role);
    page.innerHTML = `
      <div class="card">
        <h3>Inbox</h3>
        ${visible.map(n => `
          <div style="padding:12px 0;border-bottom:1px dashed var(--border)">
            <div style="display:flex;justify-content:space-between;gap:10px">
              <strong>${n.title}</strong>
              <span class="badge info">${n.at}</span>
            </div>
            <div class="muted" style="margin-top:6px">${n.body}</div>
          </div>
        `).join('') || `<div class="muted">No notifications.</div>`}
      </div>
    `;
  }

  async function showBookmarks() {
    setHeader({
      title: 'Bookmarks',
      sub: 'Saved items for quick access.',
      qa1: { label: 'Refresh', onClick: () => goto('bookmarks') },
      qa2: { label: 'Add current course', onClick: () => toast('Open a course then bookmark it from there.') },
    });
    const items = await api('/ui/bookmarks');
    page.innerHTML = `
      <div class="card">
        <h3>Saved</h3>
        ${(items || []).map(b => `
          <div style="padding:12px 0;border-bottom:1px dashed var(--border)">
            <strong>${b.title}</strong>
            <div class="muted">${b.meta || ''}</div>
          </div>
        `).join('') || `<div class="muted">No bookmarks.</div>`}
      </div>
    `;
  }

  async function showNotes() {
    setHeader({
      title: 'Notes',
      sub: 'Personal notes across courses.',
      qa1: { label: 'Refresh', onClick: () => goto('notes') },
      qa2: { label: 'New note', onClick: () => openNoteComposer() },
    });
    const notes = await api('/ui/notes');
    page.innerHTML = `
      <div class="grid cols-2">
        <div class="card">
          <h3>Recent</h3>
          ${(notes || []).map(n => `
            <div style="padding:12px 0;border-bottom:1px dashed var(--border)">
              <div style="display:flex;justify-content:space-between;gap:10px">
                <strong>${n.title || 'Note'}</strong>
                <span class="badge info">${n.at}</span>
              </div>
              <div class="muted" style="margin-top:6px">${n.body || ''}</div>
            </div>
          `).join('') || `<div class="muted">No notes.</div>`}
        </div>
        <div class="card">
          <h3>Create</h3>
          <div id="noteComposer"></div>
        </div>
      </div>
    `;
    openNoteComposer();
  }

  function openNoteComposer() {
    const el = document.getElementById('noteComposer');
    if (!el) return;
    el.innerHTML = `
      <div class="field"><label>Title</label><input id="noteTitle" placeholder="e.g. Exam prep" /></div>
      <div style="height:10px"></div>
      <div class="field"><label>Note</label><textarea id="noteBody" rows="6" placeholder="Write your note..."></textarea></div>
      <div style="height:12px"></div>
      <button class="btn primary" onclick="window.oLearnCreateNote()">Save</button>
    `;
  }

  async function showTodos() {
    setHeader({
      title: 'To‑dos',
      sub: 'Personal task list.',
      qa1: { label: 'Refresh', onClick: () => goto('todos') },
      qa2: { label: 'New task', onClick: () => openTodoComposer() },
    });
    const todos = await api('/ui/todos');
    page.innerHTML = `
      <div class="grid cols-2">
        <div class="card">
          <h3>Tasks</h3>
          ${(todos || []).map(t => `
            <div style="display:flex;gap:10px;align-items:center;padding:10px 0;border-bottom:1px dashed var(--border)">
              <input type="checkbox" ${t.done ? 'checked' : ''} onchange="window.oLearnToggleTodo('${t.id}', this.checked)" />
              <div style="flex:1">
                <strong style="${t.done ? 'text-decoration:line-through;color:var(--muted)' : ''}">${t.title}</strong>
                <div class="muted" style="font-size:.9rem">${t.detail || ''}</div>
              </div>
            </div>
          `).join('') || `<div class="muted">No tasks.</div>`}
        </div>
        <div class="card">
          <h3>Create</h3>
          <div id="todoComposer"></div>
        </div>
      </div>
    `;
    openTodoComposer();
  }

  function openTodoComposer() {
    const el = document.getElementById('todoComposer');
    if (!el) return;
    el.innerHTML = `
      <div class="field"><label>Title</label><input id="todoTitle" placeholder="e.g. Submit assignment" /></div>
      <div style="height:10px"></div>
      <div class="field"><label>Details</label><input id="todoDetail" placeholder="Optional details" /></div>
      <div style="height:12px"></div>
      <button class="btn primary" onclick="window.oLearnCreateTodo()">Add</button>
    `;
  }

  async function showProfile() {
    setHeader({
      title: 'Profile',
      sub: 'Account and preferences.',
      qa1: { label: 'Refresh', onClick: () => goto('profile') },
      qa2: { label: 'Save', onClick: () => window.oLearnSaveProfile() },
    });
    const p = await api('/ui/profile');
    page.innerHTML = `
      <div class="card">
        <h3>Details</h3>
        <div class="grid cols-2" style="margin-top:12px">
          <div class="field"><label>Name</label><input id="pName" value="${(p.name || '').replaceAll('"','&quot;')}" /></div>
          <div class="field"><label>Email</label><input id="pEmail" value="${(p.email || '').replaceAll('"','&quot;')}" /></div>
          <div class="field"><label>Organization</label><input id="pOrg" value="${(p.organization || '').replaceAll('"','&quot;')}" /></div>
          <div class="field"><label>Timezone</label><input id="pTz" value="${(p.timezone || '').replaceAll('"','&quot;')}" /></div>
        </div>
        <div style="height:12px"></div>
        <button class="btn primary" onclick="window.oLearnSaveProfile()">Save changes</button>
      </div>
    `;
  }

  async function showAudit() {
    setHeader({
      title: 'Audit log',
      sub: 'Administrative audit trail.',
      qa1: { label: 'Refresh', onClick: () => goto('audit') },
      qa2: { label: 'Export', onClick: () => toast('Export can be wired to the backend.') },
    });
    const items = await api('/ui/audit');
    page.innerHTML = `
      <div class="card">
        <h3>Events</h3>
        <table class="table">
          <thead><tr><th>Time</th><th>Actor</th><th>Role</th><th>Action</th><th>Entity</th></tr></thead>
          <tbody>
            ${(items || []).map(e => `<tr><td>${e.at}</td><td>${e.actor}</td><td>${e.role}</td><td>${e.action}</td><td>${e.entity}</td></tr>`).join('') || `<tr><td colspan="5" class="muted">No events.</td></tr>`}
          </tbody>
        </table>
      </div>
    `;
  }

  async function showCourseDetail() {
    setHeader({
      title: 'Course detail',
      sub: 'Open a course from Courses to view details.',
      qa1: { label: 'Go to courses', onClick: () => goto('courses') },
      qa2: { label: 'Bookmark', onClick: () => toast('Open a course first.') },
    });
    page.innerHTML = `<div class="card"><h3>Select a course</h3><div class="muted">Open Courses and click View to open a course detail page.</div></div>`;
  }
  async function showSupport() {
    setHeader({
      title: 'Support',
      sub: 'Create and track support requests.',
      qa1: { label: 'Refresh', onClick: () => goto('support') },
      qa2: { label: 'New request', onClick: () => openSupportComposer() },
    });

    // Minimal professional support feature (local preview)
    if (!window.__olearnTickets) window.__olearnTickets = [];
    const tickets = window.__olearnTickets;

    page.innerHTML = `
      <div class="grid cols-2">
        <div class="card">
          <h3>Requests</h3>
          <p class="muted" style="margin:0 0 12px">In a production release, this would be backed by your server.</p>
          ${tickets.map(t => `
            <div style="padding:12px 0;border-bottom:1px dashed var(--border)">
              <div style="display:flex;justify-content:space-between;gap:10px">
                <strong>${t.subject}</strong>
                <span class="badge info">${t.status}</span>
              </div>
              <div class="muted" style="margin-top:6px">${t.createdAt} · ${t.createdBy} (${t.role})</div>
              <div style="margin-top:8px">${t.body}</div>
            </div>
          `).join('') || `<div class="muted">No support requests.</div>`}
        </div>
        <div class="card">
          <h3>Create request</h3>
          <div id="supportComposer"></div>
        </div>
      </div>
    `;
    openSupportComposer();
  }

  function openSupportComposer() {
    const el = document.getElementById('supportComposer');
    if (!el) return;
    el.innerHTML = `
      <div class="field">
        <label>Subject</label>
        <input id="supSubject" placeholder="e.g. Enrollment issue" />
      </div>
      <div style="height:10px"></div>
      <div class="field">
        <label>Details</label>
        <textarea id="supBody" rows="5" placeholder="Describe the issue..."></textarea>
      </div>
      <div style="height:12px"></div>
      <button class="btn primary" onclick="window.oLearnCreateSupport()">Submit</button>
    `;
  }

  async function showSettings() {
    setHeader({
      title: 'Settings',
      sub: 'UI preferences (demo).',
      qa1: { label: 'Reset demo data', onClick: () => { mockEnrollments = []; mockMaterials = { 1: [], 2: [], 3: [], 4: [] }; mockGrades = {}; toast('Demo data reset.'); } },
      qa2: { label: 'Go to dashboard', onClick: () => goto('dashboard') },
    });
    page.innerHTML = `
      <div class="card">
        <h3>Preferences</h3>
        <p class="muted" style="margin:0 0 12px">These settings are intentionally lightweight for a mini-project.</p>
        <div class="field">
          <label>Theme</label>
          <select disabled><option>Light (demo)</option></select>
        </div>
        <div style="height:12px"></div>
        <button class="btn danger" onclick="window.oLearnLogout()">Logout</button>
      </div>
    `;
  }

  // ---- Actions exposed to DOM ----
  window.oLearnToast = (m) => toast(m);
  window.oLearnGoto = (id) => goto(id);
  window.oLearnLogout = () => document.getElementById('logoutBtn').click();

  window.oLearnEnroll = async (courseId) => {
    if (!hasPerm('COURSE_ENROLL')) return toast('You do not have permission to enroll.', false);
    const en = await api(`/api/enrollments/initiate?studentId=${userId}&courseId=${courseId}`, { method: 'POST' });
    if (en?.enrollmentId) {
      if (en.course?.price > 0) {
        await new Promise(r => setTimeout(r, 600));
        await api(`/api/enrollments/${en.enrollmentId}/pay`, { method: 'POST' });
      }
      toast('Enrolled successfully.');
      goto('learning');
    } else {
      toast('Enrollment failed (demo).', false);
    }
  };

  window.oLearnStart = async (enrollmentId) => {
    await api(`/api/students/enrollments/${enrollmentId}/start`, { method: 'POST' });
    toast('Learning started.');
    goto('learning');
  };
  window.oLearnComplete = async (enrollmentId) => {
    await api(`/api/students/enrollments/${enrollmentId}/complete`, { method: 'POST' });
    toast('Course completed.');
    goto('learning');
  };

  window.oLearnSaveGrade = async (enrollmentId) => {
    const val = document.getElementById(`g-${enrollmentId}`)?.value || '';
    await api(`/api/admin/enrollments/${enrollmentId}/grade`, { method: 'POST', body: JSON.stringify({ grade: val }) });
    toast('Grade saved.');
  };

  window.oLearnPostAnnouncement = async () => {
    if (!hasPerm('ANNOUNCEMENT_PUBLISH')) return toast('You do not have permission to publish announcements.', false);
    const title = document.getElementById('annTitle').value.trim();
    const body = document.getElementById('annBody').value.trim();
    const audience = document.getElementById('annAudience').value;
    if (!title || !body) return toast('Title and body are required.', false);
    await api('/ui/announcements', { method: 'POST', body: JSON.stringify({ title, body, audience }) });
    toast('Announcement published.');
    goto('announcements');
  };

  window.oLearnSendMessage = async () => {
    const to = document.getElementById('msgTo').value.trim();
    const subject = document.getElementById('msgSubject').value.trim() || '(no subject)';
    const body = document.getElementById('msgBody').value.trim();
    if (!to || !body) return toast('To and message are required.', false);
    await api('/ui/messages', { method: 'POST', body: JSON.stringify({ from: session.name, to, subject, body }) });
    toast('Message sent.');
    goto('messages');
  };

  window.oLearnCreateSupport = async () => {
    const subject = document.getElementById('supSubject')?.value?.trim() || '';
    const body = document.getElementById('supBody')?.value?.trim() || '';
    if (!subject || !body) return toast('Subject and details are required.', false);
    if (!window.__olearnTickets) window.__olearnTickets = [];
    window.__olearnTickets.unshift({ subject, body, status: 'Open', createdAt: new Date().toLocaleString(), createdBy: session.name, role });
    saveState();
    toast('Request submitted.');
    goto('support');
  };

  window.oLearnCreateEvent = async () => {
    const title = document.getElementById('calTitle')?.value?.trim() || '';
    const at = document.getElementById('calAt')?.value?.trim() || '';
    const type = document.getElementById('calType')?.value || 'Event';
    if (!title || !at) return toast('Title and time are required.', false);
    await api('/ui/calendar', { method: 'POST', body: JSON.stringify({ title, at, type }) });
    toast('Event created.');
    goto('calendar');
  };

  window.oLearnCreateNote = async () => {
    const title = document.getElementById('noteTitle')?.value?.trim() || '';
    const body = document.getElementById('noteBody')?.value?.trim() || '';
    if (!title || !body) return toast('Title and note are required.', false);
    await api('/ui/notes', { method: 'POST', body: JSON.stringify({ title, body, userId }) });
    toast('Saved.');
    goto('notes');
  };

  window.oLearnCreateTodo = async () => {
    const title = document.getElementById('todoTitle')?.value?.trim() || '';
    const detail = document.getElementById('todoDetail')?.value?.trim() || '';
    if (!title) return toast('Title is required.', false);
    await api('/ui/todos', { method: 'POST', body: JSON.stringify({ title, detail, userId }) });
    toast('Added.');
    goto('todos');
  };

  window.oLearnToggleTodo = async (id, done) => {
    const arr = window.__olearnTodos || [];
    const idx = arr.findIndex(t => String(t.id) === String(id));
    if (idx >= 0) arr[idx].done = !!done;
    saveState();
  };

  window.oLearnSaveProfile = async () => {
    const body = {
      name: document.getElementById('pName')?.value?.trim() || session.name,
      email: document.getElementById('pEmail')?.value?.trim() || '',
      organization: document.getElementById('pOrg')?.value?.trim() || '',
      timezone: document.getElementById('pTz')?.value?.trim() || '',
    };
    await api('/ui/profile', { method: 'POST', body: JSON.stringify(body) });
    toast('Profile updated.');
  };

  window.oLearnOpenMaterials = async (courseId) => {
    if (role !== 'instructor') return toast('Materials upload is for instructors.', false);
    const courses = await api('/api/courses');
    const c = courses.find(x => x.courseId === courseId);
    setHeader({
      title: 'Materials',
      sub: `Upload and manage materials for: ${c?.courseName || ('Course #' + courseId)}`,
      qa1: { label: 'Back to courses', onClick: () => goto('courses') },
      qa2: { label: 'Upload', onClick: () => doUpload(courseId) },
    });
    const mats = await api(`/api/instructors/courses/${courseId}/materials`);
    page.innerHTML = `
      <div class="grid cols-2">
        <div class="card">
          <h3>Uploaded</h3>
          <p class="muted" style="margin:0 0 12px">Stored in DB if backend is running; otherwise mock.</p>
          ${mats.map(m => `<div style="display:flex;gap:10px;align-items:center;padding:10px 0;border-bottom:1px dashed var(--border)">
              <div>${MAT_ICON[m.fileType] || '📎'}</div>
              <div style="flex:1"><strong>${m.title}</strong><div class="muted" style="font-size:.88rem">${m.fileType}</div></div>
              <span class="badge info">OK</span>
            </div>`).join('') || `<div class="muted">No materials yet.</div>`}
        </div>
        <div class="card">
          <h3>Upload new</h3>
          <div class="field">
            <label>Title</label>
            <input id="matTitle" placeholder="e.g. Week 1 lecture" />
          </div>
          <div style="height:10px"></div>
          <div class="field">
            <label>Type</label>
            <select id="matType">
              <option value="VIDEO">Video</option>
              <option value="PDF">PDF</option>
              <option value="QUIZ">Quiz</option>
              <option value="ARTICLE">Article</option>
            </select>
          </div>
          <div style="height:12px"></div>
          <button class="btn primary" onclick="window.oLearnUploadMaterial(${courseId})">Upload</button>
        </div>
      </div>
    `;
  };

  async function doUpload(courseId) {
    if (role !== 'instructor') return;
    const title = document.getElementById('matTitle')?.value?.trim() || '';
    const fileType = document.getElementById('matType')?.value || 'PDF';
    if (!title) return toast('Title is required.', false);
    await api(`/api/instructors/courses/${courseId}/materials`, {
      method: 'POST',
      body: JSON.stringify({ title, fileType, fileUrl: `https://olearn.app/content/${courseId}` }),
    });
    toast('Material uploaded.');
    window.oLearnOpenMaterials(courseId);
  }
  window.oLearnUploadMaterial = (courseId) => doUpload(courseId);

  function openCreateCourse() {
    if (!hasPerm('COURSE_CREATE')) return toast('You do not have permission to create courses.', false);
    setHeader({
      title: 'Create course',
      sub: 'Add a new course to the catalog.',
      qa1: { label: 'Back', onClick: () => goto('courses') },
      qa2: { label: 'Create', onClick: () => window.oLearnCreateCourse() },
    });
    page.innerHTML = `
      <div class="card">
        <h3>Course details</h3>
        <div class="grid cols-2" style="margin-top:12px">
          <div class="field">
            <label>Name</label>
            <input id="cName" placeholder="e.g. Cloud Computing Basics" />
          </div>
          <div class="field">
            <label>Duration</label>
            <input id="cDur" placeholder="e.g. 20 Hours" />
          </div>
          <div class="field">
            <label>Price</label>
            <input id="cPrice" type="number" step="0.01" placeholder="e.g. 29.99" />
          </div>
          <div class="field">
            <label>Category</label>
            <select id="cCat">
              <option>Programming</option>
              <option>Data Science</option>
              <option>Design</option>
              <option>Business</option>
              <option>Mathematics</option>
            </select>
          </div>
        </div>
        <div style="height:12px"></div>
        <button class="btn primary" onclick="window.oLearnCreateCourse()">Create</button>
      </div>
    `;
  }
  window.oLearnCreateCourse = async () => {
    if (!hasPerm('COURSE_CREATE')) return toast('You do not have permission to create courses.', false);
    const name = document.getElementById('cName')?.value?.trim() || document.getElementById('cName')?.value;
    const duration = document.getElementById('cDur')?.value?.trim() || '';
    const price = parseFloat(document.getElementById('cPrice')?.value || '0') || 0;
    if (!name || !duration) return toast('Name and duration are required.', false);
    await api('/api/courses', { method: 'POST', body: JSON.stringify({ courseName: name, duration, price }) });
    toast('Course created.');
    goto('courses');
  };

  // ---- Router ----
  const ROUTES = {
    dashboard: showDashboard,
    courses: showCourses,
    course: showCourseDetail,
    learning: showLearning,
    assignments: showAssignments,
    quizzes: showQuizzes,
    grades: showGrades,
    messages: showMessages,
    calendar: showCalendar,
    announcements: showAnnouncements,
    notifications: showNotifications,
    bookmarks: showBookmarks,
    notes: showNotes,
    todos: showTodos,
    profile: showProfile,
    support: showSupport,
    users: showUsers,
    reports: showReports,
    audit: showAudit,
    settings: showSettings,
  };

  function normalizeRoute(r) {
    const id = (r || '').replace(/^#/, '') || 'dashboard';
    if (!ROUTES[id]) return 'dashboard';
    const allowed = NAV.find(x => x.id === id)?.roles?.includes(role) ?? true;
    return allowed ? id : 'dashboard';
  }

  async function goto(route) {
    const id = normalizeRoute(route);
    window.location.hash = id;
  }

  window.addEventListener('hashchange', () => renderRoute());

  async function renderRoute() {
    const id = normalizeRoute(window.location.hash);
    setActiveNav(id);
    await ROUTES[id]();
  }

  // global search is demo-only: jump to courses on enter
  document.getElementById('globalSearch').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      toast('Search is demo-only. Jumping to Courses.');
      goto('courses');
    }
  });

  window.oLearnGoto = goto;
  renderRoute();
})();

