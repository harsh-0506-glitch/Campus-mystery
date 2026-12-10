const CASE_DATA = {
  locations: [
    { id: 'office', name: 'Examination Office', icon: '▤', desc: 'Restricted records and access log', clue: 'Access-card register', type: 'record', time: '7:09 PM', detail: 'The office access register records card EX-04 entering the examination office at 7:09 PM. Card EX-04 is assigned to the office clerk, Priya Arora.', points: 8 },
    { id: 'security', name: 'Security Room', icon: '◉', desc: 'CCTV and campus entry records', clue: 'CCTV observation', type: 'witness', time: '7:12 PM', detail: 'The corridor camera shows a staff member entering the examination office at 7:12 PM carrying a blue document folder. The face is not visible, so this clue must be compared with other records.', points: 6 },
    { id: 'admin', name: 'Administration Desk', icon: '▧', desc: 'Staff register and outgoing mail', clue: 'Staff exit register', type: 'record', time: '7:26 PM', detail: 'The staff exit register records Priya Arora leaving campus at 7:26 PM. This conflicts with her interview statement that she left before 6:50 PM.', points: 8 },
    { id: 'lab', name: 'Computer Lab 3', icon: '⌘', desc: 'Workstation activity and login history', clue: 'Lab workstation log', type: 'digital', time: '7:00–7:18 PM', detail: 'The Lab 3 workstation assigned to Aman Verma remained active from 7:00 PM until 7:18 PM. The lab log supports his statement that he was working there during the relevant period.', points: 5 },
    { id: 'faculty', name: 'Faculty Block', icon: '▥', desc: 'Faculty timetable and witness note', clue: 'Faculty schedule', type: 'record', time: '6:45 PM', detail: 'The faculty schedule shows Prof. Meera Kapoor had a scheduled class ending at 6:45 PM. It does not establish who entered the examination office afterwards.', points: 4 },
    { id: 'canteen', name: 'Campus Canteen', icon: '▤', desc: 'Witness account from the evening shift', clue: 'Canteen witness note', type: 'witness', time: '7:05 PM', detail: 'A canteen worker remembers seeing Rohit Malhotra near the canteen at approximately 7:05 PM. The observation is useful but does not independently prove his full alibi.', points: 3 },
    { id: 'printer', name: 'Office Printer Station', icon: '▣', desc: 'Print queue and document activity', clue: 'Printer activity report', type: 'digital', time: '7:15 PM', detail: 'The office printer queue records a scan-to-email job at 7:15 PM using Priya Arora’s staff login. The destination is masked in this fictional case record.', points: 6 },
    { id: 'drawer', name: 'Records Cabinet', icon: '▤', desc: 'Physical trace and missing file cover', clue: 'Blue file cover', type: 'physical', time: '7:20 PM', detail: 'A blue file cover matching the CCTV description is found in the records cabinet. The examination paper itself is missing, but the cover carries the office inventory label.', points: 4 }
  ],
  suspects: [
    { id: 'rajiv', name: 'Dr. Rajiv Sharma', initials: 'RS', role: 'Examination Coordinator', tag: 'FACULTY', statement: 'I left the examination office around 6:30 PM and went home.', detail: 'Responsible for examination administration and authorized document handling. His statement should be checked against office access records.' },
    { id: 'meera', name: 'Prof. Meera Kapoor', initials: 'MK', role: 'Web Technology Professor', tag: 'FACULTY', statement: 'My class ended at 6:45 PM. I was preparing material in the Faculty Block afterwards.', detail: 'Had access to faculty areas but no assigned examination-office access card in the case records.' },
    { id: 'aman', name: 'Aman Verma', initials: 'AV', role: 'Lab Assistant', tag: 'STAFF', statement: 'I was in Lab 3 checking computers until after 7 PM.', detail: 'His workstation activity log supports his account during the key time window.' },
    { id: 'rohit', name: 'Rohit Malhotra', initials: 'RM', role: 'Student Representative', tag: 'STUDENT', statement: 'I left campus before 7 PM. I did not enter the examination office.', detail: 'A witness places him near the canteen at approximately 7:05 PM, but the evidence is not conclusive.' },
    { id: 'priya', name: 'Priya Arora', initials: 'PA', role: 'Office Clerk', tag: 'STAFF', statement: 'I finished my work and left campus before 6:50 PM. I did not use the office printer later.', detail: 'Her assigned card appears in the 7:09 PM access log, and her staff login appears in the 7:15 PM scan-to-email record.' },
    { id: 'vikram', name: 'Vikram Singh', initials: 'VS', role: 'Security Guard', tag: 'STAFF', statement: 'I was monitoring the main entrance during the relevant period.', detail: 'He maintains the security register. The CCTV provides an independent record of corridor activity.' }
  ],
  correct: { suspect: 'priya', motive: 'leak', proof: 'office' }
};

const STORAGE_KEY = 'campusMysteryCase001_v2';
let state = loadState();

function freshState() {
  return { clues: [], interviews: [], searched: [], notes: '', boardConnections: [], deductions: [], result: null };
}

function loadState() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    return {
      ...freshState(),
      ...parsed,
      boardConnections: Array.isArray(parsed.boardConnections) ? parsed.boardConnections : [],
      deductions: Array.isArray(parsed.deductions) ? parsed.deductions : []
    };
  } catch {
    return freshState();
  }
}

function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  renderStats();
}

function showToast(message, variant = 'success') {
  const el = document.getElementById('toast');
  const icons = {
    evidence: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="12" y1="18" x2="12" y2="12"></line><line x1="9" y1="15" x2="15" y2="15"></line></svg>',
    warning: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>',
    success: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>'
  };
  el.className = `toast is-${variant}`;
  el.innerHTML = `<span class="toast-icon" aria-hidden="true">${icons[variant] || icons.success}</span><span>${message}</span>`;
  el.classList.add('show');
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => el.classList.remove('show'), 3200);
}

const LOCATION_MAP_COORDS = {
  office: { left: '15%', top: '48%' },
  printer: { left: '29%', top: '28%' },
  drawer: { left: '41%', top: '49%' },
  lab: { left: '64%', top: '34%' },
  faculty: { left: '84%', top: '39%' },
  admin: { left: '16%', top: '83%' },
  security: { left: '48%', top: '83%' },
  canteen: { left: '77%', top: '83%' }
};

function isLocationLocked(id) {
  if (id === 'printer' || id === 'drawer') {
    return !state.searched.includes('office') && !state.clues.includes(id);
  }
  return false;
}

function getSectorCode(locId) {
  const idx = CASE_DATA.locations.findIndex(l => l.id === locId);
  return idx >= 0 ? `SEC-0${idx + 1}` : 'SEC-00';
}

function getEvidenceId(locId) {
  const idx = CASE_DATA.locations.findIndex(l => l.id === locId);
  return idx >= 0 ? `EV-0${idx + 1}` : 'EV-00';
}

function getCategoryLabel(type) {
  const labels = {
    record: 'Official Record',
    witness: 'Witness Account',
    digital: 'Digital Record',
    physical: 'Physical Trace'
  };
  return labels[type] || type.toUpperCase();
}

function getLocationIconSvg(id) {
  const icons = {
    office: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"></rect><path d="M7 8h10"></path><path d="M7 12h6"></path><path d="M7 16h4"></path></svg>',
    security: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"></path><circle cx="12" cy="12" r="3"></circle></svg>',
    admin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"></path><rect x="8" y="2" width="8" height="4" rx="1"></rect><path d="M9 12h6"></path><path d="M9 16h4"></path></svg>',
    lab: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3" width="20" height="14" rx="2"></rect><path d="M8 21h8"></path><path d="M12 17v4"></path></svg>',
    faculty: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>',
    canteen: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8h1a4 4 0 0 1 0 8h-1"></path><path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z"></path><line x1="6" y1="1" x2="6" y2="4"></line><line x1="10" y1="1" x2="10" y2="4"></line><line x1="14" y1="1" x2="14" y2="4"></line></svg>',
    printer: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 6 2 18 2 18 9"></polyline><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path><rect x="6" y="14" width="12" height="8"></rect></svg>',
    drawer: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path></svg>'
  };
  return icons[id] || icons.office;
}

function getRelatedCluesForSuspect(suspect) {
  const lastName = suspect.name.split(' ').slice(-1)[0].toLowerCase();
  const fullName = suspect.name.toLowerCase();
  return state.clues
    .map(id => CASE_DATA.locations.find(l => l.id === id))
    .filter(Boolean)
    .filter(loc => {
      const text = `${loc.detail} ${loc.clue}`.toLowerCase();
      if (text.includes(fullName) || text.includes(lastName)) return true;
      if (suspect.id === 'rajiv' && loc.id === 'office') return true;
      if (suspect.id === 'vikram' && (loc.id === 'security' || loc.id === 'admin')) return true;
      return false;
    });
}

function go(view) {
  document.querySelectorAll('.view').forEach(v => v.classList.toggle('active', v.id === view));
  document.querySelectorAll('.nav-link').forEach(b => b.classList.toggle('active', b.dataset.view === view));
  const nav = document.getElementById('mainNav');
  const toggle = document.getElementById('menuToggle');
  nav.classList.remove('open');
  if (toggle) toggle.setAttribute('aria-expanded', 'false');
  window.scrollTo({ top: 0, behavior: 'smooth' });
  if (view === 'home') renderHomeState();
  if (view === 'investigation') renderLocations();
  if (view === 'suspects') renderSuspects();
  if (view === 'evidence') renderEvidence();
  if (view === 'board') {
    renderTimeline();
    renderCaseBoard();
  }
  if (view === 'final') renderFinalOptions();
}

// Ensure navigation ID and event listeners are bound cleanly.
document.querySelector('.main-nav').id = 'mainNav';
document.querySelectorAll('[data-view]').forEach(b => b.addEventListener('click', () => go(b.dataset.view)));
document.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', e => {
  if (b.tagName === 'A') e.preventDefault();
  go(b.dataset.go);
}));
document.getElementById('beginBtn').addEventListener('click', () => go('investigation'));
document.getElementById('howBtn').addEventListener('click', () => openDialog(
  'How to Investigate',
  `<p>A campus case is solved by gathering verified evidence, interviewing every person of interest, and checking whether any alibi conflicts with independent logs.</p>
   <p><b>1. Search Locations:</b> Inspect all 8 campus sectors in the Investigation workspace to secure official records, digital logs, witness notes, and physical traces.</p>
   <p><b>2. Interview Suspects:</b> Open all 6 suspect dossiers and compare their claimed departure times with your collected evidence.</p>
   <p><b>3. Analyze &amp; Deduce:</b> Review the Case Board timeline and submit your final deduction report for scoring (up to 100 points).</p>`,
  [{ label: 'Start Investigation', primary: true, action: () => go('investigation') }],
  'INVESTIGATIVE BRIEFING'
));

document.getElementById('menuToggle').addEventListener('click', () => {
  const nav = document.getElementById('mainNav');
  const open = nav.classList.toggle('open');
  document.getElementById('menuToggle').setAttribute('aria-expanded', String(open));
});

const dialogEl = document.getElementById('detailDialog');
document.getElementById('dialogClose').addEventListener('click', () => dialogEl.close());
dialogEl.addEventListener('click', e => {
  if (e.target === dialogEl) dialogEl.close();
});

document.getElementById('evidenceFilter').addEventListener('change', renderEvidence);
const evidenceSearchInput = document.getElementById('evidenceSearch');
if (evidenceSearchInput) {
  evidenceSearchInput.addEventListener('input', renderEvidence);
}

const notesArea = document.getElementById('notesArea');
notesArea.value = state.notes;
const noteCharsEl = document.getElementById('noteChars');
if (noteCharsEl) noteCharsEl.textContent = `${state.notes.length} chars`;

notesArea.addEventListener('input', e => {
  state.notes = e.target.value;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  document.getElementById('noteStatus').textContent = 'Saved just now';
  if (noteCharsEl) noteCharsEl.textContent = `${state.notes.length} chars`;
});

const explanationEl = document.getElementById('explanation');
const explanationCounterEl = document.getElementById('explanationCounter');
if (explanationEl && explanationCounterEl) {
  explanationEl.addEventListener('input', () => {
    const len = explanationEl.value.trim().length;
    explanationCounterEl.textContent = len >= 60
      ? `${len} chars · Full reasoning length met`
      : `${len} / 60 chars recommended`;
  });
}

document.getElementById('resetBtn').addEventListener('click', () => {
  if (confirm('Reset all collected clues, interviews, notes and results?')) {
    state = freshState();
    boardSelection = [];
    save();
    notesArea.value = '';
    if (noteCharsEl) noteCharsEl.textContent = '0 chars';
    document.getElementById('finalForm').reset();
    const dedForm = document.getElementById('deductionForm');
    if (dedForm) dedForm.reset();
    if (explanationCounterEl) explanationCounterEl.textContent = '0 / 60 chars recommended';
    document.getElementById('resultPanel').hidden = true;
    renderLocations();
    renderSuspects();
    renderEvidence();
    renderTimeline();
    renderCaseBoard();
    go('home');
    showToast('Demo progress has been reset.');
  }
});

function openDialog(title, body, actions = [], eyebrow = 'CASE DETAIL') {
  document.getElementById('dialogEyebrow').textContent = eyebrow;
  document.getElementById('dialogTitle').textContent = title;
  document.getElementById('dialogBody').innerHTML = body;
  const holder = document.getElementById('dialogActions');
  holder.innerHTML = '';
  actions.forEach(a => {
    const b = document.createElement('button');
    b.className = 'btn ' + (a.primary ? 'btn-primary' : 'btn-secondary');
    b.type = 'button';
    b.textContent = a.label;
    b.addEventListener('click', () => {
      dialogEl.close();
      a.action();
    });
    holder.appendChild(b);
  });
  dialogEl.showModal();
}

function renderStats() {
  const score = state.clues.reduce((sum, id) => sum + (CASE_DATA.locations.find(l => l.id === id)?.points || 0), 0) + state.interviews.length * 2;
  const totalActions = CASE_DATA.locations.length + CASE_DATA.suspects.length;
  const completedActions = state.clues.length + state.interviews.length;
  const pct = Math.round((completedActions / totalActions) * 100);
  const fieldPct = Math.round((state.clues.length / CASE_DATA.locations.length) * 100);

  document.getElementById('scoreValue').textContent = score;
  document.getElementById('clueValue').innerHTML = `${state.clues.length} <i>/ 8</i>`;
  document.getElementById('interviewValue').innerHTML = `${state.interviews.length} <i>/ 6</i>`;
  document.getElementById('locationCount').textContent = `${state.searched.length} / 8 searched`;

  const allCollected = state.clues.length === 8;
  document.getElementById('progressText').textContent = allCollected ? 'All evidence secured' : 'Investigation in progress';
  document.getElementById('suspectInterviewCount').textContent = `${state.interviews.length} / 6 INTERVIEWED`;
  document.getElementById('evidenceCountLabel').textContent = `${state.clues.length} CLUES SECURED`;

  // Home dashboard & progress indicators
  const homePctEl = document.getElementById('homeProgressPct');
  const homeBarEl = document.getElementById('homeProgressBar');
  const homeBarWrap = document.getElementById('homeProgressBarWrap');
  const homeEvEl = document.getElementById('homeEvidenceStat');
  const homeSusEl = document.getElementById('homeSuspectStat');
  const homeStatusEl = document.getElementById('homeStatusStat');
  const homeDossierEl = document.getElementById('homeDossierStatus');

  if (homePctEl) homePctEl.textContent = `${pct}% COMPLETE`;
  if (homeBarEl) homeBarEl.style.width = `${pct}%`;
  if (homeBarWrap) homeBarWrap.setAttribute('aria-valuenow', String(pct));
  if (homeEvEl) homeEvEl.textContent = `${state.clues.length} / 8`;
  if (homeSusEl) homeSusEl.textContent = `${state.interviews.length} / 6`;

  const statusText = state.result ? 'REPORT FILED' : (pct === 100 ? 'READY' : 'OPEN');
  if (homeStatusEl) homeStatusEl.textContent = statusText;
  if (homeDossierEl) homeDossierEl.textContent = state.result ? 'SUBMITTED' : 'ACTIVE';

  const invPctEl = document.getElementById('invProgressPct');
  const invBarEl = document.getElementById('invProgressBar');
  const caseStatusBadge = document.getElementById('caseStatusBadge');
  if (invPctEl) invPctEl.textContent = `${fieldPct}%`;
  if (invBarEl) invBarEl.style.width = `${fieldPct}%`;
  if (caseStatusBadge) caseStatusBadge.textContent = state.result ? 'CLOSED' : 'OPEN';

  const readinessEl = document.getElementById('readinessBadge');
  const finalPillEl = document.getElementById('finalStatusPill');
  if (readinessEl) readinessEl.textContent = `${state.clues.length} / 8 clues · ${state.interviews.length} / 6 interviews`;
  if (finalPillEl) finalPillEl.textContent = state.result ? `LAST SCORE: ${state.result.total} / 100` : 'READY FOR FILING';

  renderHomeState();
}

function renderHomeState() {
  const hasProgress = state.clues.length > 0 || state.interviews.length > 0 || state.notes.trim().length > 0 || state.result !== null;
  const badgeEl = document.getElementById('homeModeBadge');
  const modeTextEl = document.getElementById('homeModeText');
  const hintEl = document.getElementById('homeResumeHint');
  const beginTitleEl = document.getElementById('beginBtnTitle');
  const beginSubEl = document.getElementById('beginBtnSub');

  if (badgeEl && modeTextEl && hintEl && beginTitleEl && beginSubEl) {
    badgeEl.classList.remove('is-new', 'is-resumed', 'is-closed');
    if (state.result) {
      badgeEl.classList.add('is-closed');
      modeTextEl.textContent = `CASE REPORT FILED · SCORE ${state.result.total}/100`;
      hintEl.textContent = `Report submitted (${state.clues.length}/8 clues, ${state.interviews.length}/6 interviews). Revisit the workspace or review your Evidence Files anytime.`;
      beginTitleEl.textContent = 'Revisit Investigation';
      beginSubEl.textContent = `Review Case #001 · ${state.clues.length}/8 Clues Secured`;
    } else if (hasProgress) {
      badgeEl.classList.add('is-resumed');
      modeTextEl.textContent = 'RESUMED INVESTIGATION · IN PROGRESS';
      const remainingLocs = CASE_DATA.locations.length - state.searched.length;
      const remainingSubs = CASE_DATA.suspects.length - state.interviews.length;
      hintEl.textContent = remainingLocs === 0 && remainingSubs === 0
        ? 'All clues and interviews secured. Head to Case Board or Final Report to file your deduction.'
        : `Welcome back, Investigator. ${remainingLocs} campus sector${remainingLocs === 1 ? '' : 's'} and ${remainingSubs} suspect interview${remainingSubs === 1 ? '' : 's'} remaining.`;
      beginTitleEl.textContent = 'Resume Investigation';
      beginSubEl.textContent = `Continue · ${state.clues.length}/8 Clues · ${state.interviews.length}/6 Interviews`;
    } else {
      badgeEl.classList.add('is-new');
      modeTextEl.textContent = 'NEW CASE ASSIGNMENT · UNOPENED';
      hintEl.textContent = 'New investigation ready: start at the Examination Office or sweep campus sectors to secure your first lead.';
      beginTitleEl.textContent = 'Begin Investigation';
      beginSubEl.textContent = 'Open Case #001 Field Workspace';
    }
  }

  renderHomeActivity();
}

function renderHomeActivity() {
  const holder = document.getElementById('homeRecentActivity');
  if (!holder) return;

  const entries = [];
  if (state.result) {
    entries.push({
      kind: 'report',
      badge: 'REPORT',
      title: `Final Report Filed (${state.result.total}/100 pts)`,
      meta: 'Official deduction submitted · Click to view report',
      onClick: () => go('final')
    });
  }

  state.clues.slice().reverse().forEach(id => {
    const loc = CASE_DATA.locations.find(l => l.id === id);
    if (loc) {
      entries.push({
        kind: 'clue',
        badge: getEvidenceId(loc.id),
        title: loc.clue,
        meta: `${loc.name} · ${loc.time} · +${loc.points} pts`,
        onClick: () => inspectLocation(loc.id)
      });
    }
  });

  state.interviews.slice().reverse().forEach(id => {
    const s = CASE_DATA.suspects.find(x => x.id === id);
    if (s) {
      entries.push({
        kind: 'interview',
        badge: 'INTERVIEW',
        title: s.name,
        meta: `${s.role} · Statement reviewed`,
        onClick: () => interviewSuspect(s.id)
      });
    }
  });

  const latest = entries.slice(0, 4);
  if (!latest.length) {
    holder.innerHTML = '<div class="empty-state">Investigation room initialized.<br>Inspect a campus location or interview a suspect to log your first discovery.</div>';
    return;
  }

  holder.innerHTML = '';
  latest.forEach(item => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `activity-item is-${item.kind}`;
    btn.innerHTML = `
      <div class="activity-item-main">
        <b>${item.title}</b>
        <span>${item.meta}</span>
      </div>
      <span class="activity-badge">${item.badge}</span>
    `;
    btn.addEventListener('click', item.onClick);
    holder.appendChild(btn);
  });
}

function renderCampusMap(justFoundId = null) {
  const holder = document.getElementById('campusMapNodes');
  if (!holder) return;
  holder.innerHTML = '';

  CASE_DATA.locations.forEach(loc => {
    const searched = state.searched.includes(loc.id);
    const locked = isLocationLocked(loc.id);
    const coords = LOCATION_MAP_COORDS[loc.id] || { left: '50%', top: '50%' };
    const cluesFound = state.clues.includes(loc.id) ? 1 : 0;

    const node = document.createElement('button');
    node.type = 'button';
    node.className = 'map-node'
      + (searched ? ' searched' : '')
      + (locked ? ' locked' : '')
      + (justFoundId === loc.id ? ' just-discovered' : '');
    node.style.left = coords.left;
    node.style.top = coords.top;
    node.setAttribute('aria-label', `${loc.name} — ${locked ? 'Locked' : searched ? 'Investigated, 1 of 1 clue found' : 'Unlocked, 0 of 1 clues found'}`);
    node.innerHTML = `
      <div class="map-node-top">
        <span>${getSectorCode(loc.id)}</span>
        <span>${locked ? 'LOCKED' : searched ? '✓ 1/1 CLUE' : 'UNLOCKED · 0/1'}</span>
      </div>
      <div class="map-node-name">${loc.name}</div>
      <div class="map-node-meta">${locked ? 'Needs Exam Office' : searched ? loc.clue : `${cluesFound} / 1 clues found`}</div>
    `;
    node.addEventListener('click', () => inspectLocation(loc.id));
    holder.appendChild(node);
  });
}

function renderLocations(justFoundId = null) {
  const holder = document.getElementById('locationGrid');
  holder.innerHTML = '';
  CASE_DATA.locations.forEach(loc => {
    const searched = state.searched.includes(loc.id);
    const locked = isLocationLocked(loc.id);
    const cluesFound = state.clues.includes(loc.id) ? 1 : 0;

    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'location-card'
      + (searched ? ' searched' : '')
      + (locked ? ' locked' : '')
      + (justFoundId === loc.id ? ' just-discovered' : '');

    const stateLabel = locked
      ? '🔒 LOCKED'
      : searched
        ? '✓ INVESTIGATED'
        : 'UNLOCKED · UNEXPLORED';

    const iconHtml = locked
      ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>'
      : getLocationIconSvg(loc.id);

    b.innerHTML = `
      <div class="location-card-top">
        <div class="location-icon" aria-hidden="true">${iconHtml}</div>
        <span class="location-state-badge">${stateLabel}</span>
      </div>
      <div>
        <h3>${loc.name}</h3>
        <p>${locked ? 'Restricted Examination Wing sector. Inspect Examination Office to unlock.' : loc.desc}</p>
      </div>
      <div class="location-clue-preview">
        <span class="location-clue-count">${cluesFound} / 1 ${cluesFound === 1 ? 'clue' : 'clues'} found</span>
        <span>${locked ? 'Restricted' : searched ? `${getEvidenceId(loc.id)} · ${loc.time}` : 'Inspect ↗'}</span>
      </div>
    `;
    b.addEventListener('click', () => inspectLocation(loc.id));
    holder.appendChild(b);
  });
  renderCampusMap(justFoundId);
  renderLatest();
}

function inspectLocation(id) {
  const loc = CASE_DATA.locations.find(l => l.id === id);
  if (!loc) return;
  const evId = getEvidenceId(loc.id);
  const secId = getSectorCode(loc.id);
  const catLabel = getCategoryLabel(loc.type);

  if (isLocationLocked(id)) {
    openDialog(
      loc.name,
      `<div class="dialog-meta-bar">
         <span class="dialog-pill">${secId}</span>
         <span class="dialog-pill">Status: LOCKED</span>
         <span class="dialog-pill">0 / 1 Clues Found</span>
       </div>
       <p>${loc.desc}</p>
       <div class="lock-notice">
         <strong>RESTRICTED EXAMINATION WING ACCESS</strong>
         <p style="margin:0">This sector is inside the restricted Examination Wing. Inspect the <b>Examination Office</b> first to verify wing access logs and unlock this area.</p>
       </div>`,
      [
        { label: 'Inspect Examination Office', primary: true, action: () => inspectLocation('office') },
        { label: 'Close', primary: false, action: () => {} }
      ],
      'LOCATION DETAIL · RESTRICTED'
    );
    showToast(`${loc.name} is locked. Inspect Examination Office first.`, 'warning');
    return;
  }

  if (state.clues.includes(id)) {
    openDialog(
      loc.name,
      `<div class="dialog-meta-bar">
         <span class="dialog-pill">${secId}</span>
         <span class="dialog-pill accent">${evId}</span>
         <span class="dialog-pill success">Status: Investigated</span>
         <span class="dialog-pill success">1 / 1 Clue Found</span>
       </div>
       <p>${loc.desc}</p>
       <div class="discovery-reveal">
         <div class="discovery-reveal-head">
           <span class="evidence-type">${catLabel} · ${loc.time}</span>
           <span class="dialog-pill success">Secured (+${loc.points} pts)</span>
         </div>
         <h3>${loc.clue}</h3>
         <p>${loc.detail}</p>
       </div>`,
      [
        { label: 'View Evidence Files', primary: false, action: () => go('evidence') },
        { label: 'Close', primary: true, action: () => {} }
      ],
      'LOCATION DETAIL · INVESTIGATED'
    );
    return;
  }

  const wasOfficeLocked = isLocationLocked('printer');
  state.searched = [...new Set([...state.searched, id])];
  state.clues.push(id);
  save();
  renderLocations(id);
  renderEvidence();
  renderTimeline();
  renderCaseBoard();

  const unlockedWing = id === 'office' && wasOfficeLocked;
  const unlockNoteHtml = unlockedWing
    ? '<div class="unlock-banner">✓ WING CLEARANCE GRANTED: Office Printer Station &amp; Records Cabinet are now unlocked.</div>'
    : '';

  openDialog(
    loc.name,
    `<div class="dialog-meta-bar">
       <span class="dialog-pill">${secId}</span>
       <span class="dialog-pill accent">${evId}</span>
       <span class="dialog-pill success">Clue Discovered!</span>
       <span class="dialog-pill success">1 / 1 Clue Found</span>
     </div>
     <p>${loc.desc}</p>
     <div class="discovery-reveal is-new">
       <div class="discovery-reveal-head">
         <span class="evidence-type">${catLabel} · ${loc.time}</span>
         <span class="dialog-pill accent">+${loc.points} Points</span>
       </div>
       <h3>${loc.clue}</h3>
       <p>${loc.detail}</p>
     </div>
     ${unlockNoteHtml}`,
    [
      { label: 'Open Evidence Files', primary: false, action: () => go('evidence') },
      { label: 'Continue Investigation', primary: true, action: () => {} }
    ],
    'LOCATION DETAIL · NEW DISCOVERY'
  );

  showToast(`New evidence added (${evId}): ${loc.clue} (+${loc.points} pts)`, 'evidence');
}

function renderLatest() {
  const holder = document.getElementById('latestEvidence');
  const recent = state.clues.slice(-3).reverse().map(id => CASE_DATA.locations.find(l => l.id === id)).filter(Boolean);
  if (!recent.length) {
    holder.innerHTML = '<div class="empty-state">No new discoveries yet.<br>Start by searching a campus location.</div>';
    return;
  }
  holder.innerHTML = '';
  recent.forEach(l => {
    const item = document.createElement('button');
    item.type = 'button';
    item.className = 'latest-item';
    item.innerHTML = `<b>${l.clue}</b><span>${getEvidenceId(l.id)} · ${getCategoryLabel(l.type).toUpperCase()} · ${l.time}</span>`;
    item.addEventListener('click', () => inspectLocation(l.id));
    holder.appendChild(item);
  });
}

function renderSuspects() {
  const holder = document.getElementById('suspectGrid');
  holder.innerHTML = '';
  CASE_DATA.suspects.forEach((s, index) => {
    const interviewed = state.interviews.includes(s.id);
    const card = document.createElement('article');
    card.className = 'suspect-card' + (interviewed ? ' interviewed' : '');
    card.innerHTML = `
      <div class="suspect-top">
        <div class="avatar">${s.initials}</div>
        <div class="suspect-badges">
          <span class="suspect-id">SUB-0${index + 1}</span>
          <span class="suspect-tag">${s.tag}</span>
        </div>
      </div>
      <h3>${s.name}</h3>
      <div class="suspect-role">${s.role}</div>
      <p>${s.detail}</p>
      <div class="suspect-status-row">
        <span>INTERVIEW STATUS</span>
        ${interviewed
          ? '<span class="interviewed-label">✓ STATEMENT RECORDED</span>'
          : '<span class="pending-label">PENDING INTERVIEW</span>'}
      </div>
      <button class="btn ${interviewed ? 'btn-secondary' : 'btn-primary'} interview-btn" type="button">
        ${interviewed ? 'Review Profile &amp; Statement' : 'Open Suspect Interview'} ↗
      </button>
    `;
    card.querySelector('button').addEventListener('click', () => interviewSuspect(s.id));
    holder.appendChild(card);
  });
}

function interviewSuspect(id) {
  const s = CASE_DATA.suspects.find(x => x.id === id);
  if (!s) return;
  const subIndex = CASE_DATA.suspects.findIndex(x => x.id === id) + 1;
  const first = !state.interviews.includes(id);
  if (first) {
    state.interviews.push(id);
    save();
    renderSuspects();
    renderCaseBoard();
    showToast(`Statement recorded: ${s.name}`);
  }

  const relatedClues = getRelatedCluesForSuspect(s);
  const relatedHtml = relatedClues.length
    ? relatedClues.map(c => `<div class="dialog-pill accent">${getEvidenceId(c.id)} · ${c.clue} (${c.time})</div>`).join(' ')
    : '<p style="margin:0;font-size:12.5px;">No discovered evidence in your file currently references this individual directly.</p>';

  openDialog(
    s.name,
    `<div class="dialog-meta-bar">
       <span class="dialog-pill accent">SUB-0${subIndex}</span>
       <span class="dialog-pill">${s.tag}</span>
       <span class="dialog-pill">${s.role}</span>
       <span class="dialog-pill success">${first ? 'Newly Recorded' : 'Reviewed'}</span>
     </div>
     <p class="dialog-quote">“${s.statement}”</p>
     <p><b>Case Profile Notes:</b> ${s.detail}</p>
     <div class="dialog-related">
       <h4>RELEVANT DISCOVERED CLUES</h4>
       <div class="dialog-meta-bar" style="margin-bottom:0">${relatedHtml}</div>
     </div>`,
    [{ label: 'Close Dossier', primary: true, action: () => {} }],
    'SUSPECT INTERVIEW DOSSIER'
  );
}

function renderEvidence() {
  const holder = document.getElementById('evidenceGrid');
  const filter = document.getElementById('evidenceFilter').value;
  const query = (document.getElementById('evidenceSearch')?.value || '').trim().toLowerCase();

  const items = state.clues
    .map(id => CASE_DATA.locations.find(l => l.id === id))
    .filter(Boolean)
    .filter(l => filter === 'all' || l.type === filter)
    .filter(l => {
      if (!query) return true;
      return `${l.clue} ${l.detail} ${l.name} ${getEvidenceId(l.id)}`.toLowerCase().includes(query);
    });

  holder.innerHTML = items.length
    ? items.map(l => `
      <article class="evidence-card type-${l.type}">
        <div class="evidence-card-header">
          <span class="evidence-id">${getEvidenceId(l.id)}</span>
          <span class="evidence-type">${getCategoryLabel(l.type)}</span>
        </div>
        <h3>${l.clue}</h3>
        <p>${l.detail}</p>
        <div class="evidence-meta">
          <span>LOCATION: ${l.name.toUpperCase()}</span>
          <span>TIME: ${l.time}</span>
          <span class="evidence-pts">+${l.points} PTS · SECURED</span>
        </div>
      </article>
    `).join('')
    : '<div class="empty-state">No evidence matches this filter or search. Search more campus locations or adjust your filters.</div>';
  renderLatest();
}

let boardSelection = [];

function getBoardItemLabel(type, id) {
  if (type === 'clue') {
    const loc = CASE_DATA.locations.find(l => l.id === id);
    return loc ? `${getEvidenceId(loc.id)} ${loc.clue}` : id;
  }
  const s = CASE_DATA.suspects.find(x => x.id === id);
  return s ? s.name : id;
}

function getRelationLabel(rel) {
  const map = {
    contradicts: 'Contradicts Alibi',
    supports: 'Supports Alibi',
    links: 'Links Access / Location',
    corroborates: 'Corroborates Evidence'
  };
  return map[rel] || rel;
}

function evaluateBoardConnection(conn) {
  const pair = [
    { type: conn.fromType, id: conn.fromId },
    { type: conn.toType, id: conn.toId }
  ];
  const clueRef = pair.find(p => p.type === 'clue');
  const suspectRef = pair.find(p => p.type === 'suspect');

  if (clueRef && suspectRef) {
    const loc = CASE_DATA.locations.find(l => l.id === clueRef.id);
    const suspect = CASE_DATA.suspects.find(s => s.id === suspectRef.id);
    if (!loc || !suspect) return { status: 'neutral', text: 'Unable to match case records.' };
    if (!state.interviews.includes(suspect.id)) {
      return {
        status: 'mismatch',
        text: `Interview ${suspect.name} in the Suspects tab first to cross-check this evidence against their statement.`
      };
    }

    if (suspect.id === 'priya' && (loc.id === 'office' || loc.id === 'admin' || loc.id === 'printer')) {
      if (conn.relation === 'contradicts' || conn.relation === 'links') {
        return {
          status: 'verified',
          text: `Verified conflict: ${getEvidenceId(loc.id)} (${loc.time}) directly contradicts Priya Arora’s claim that she left before 6:50 PM and did not use the printer.`
        };
      }
      return {
        status: 'mismatch',
        text: `Check records carefully: ${getEvidenceId(loc.id)} (${loc.time}) contradicts Priya Arora’s statement rather than supporting it.`
      };
    }

    if (suspect.id === 'aman' && loc.id === 'lab') {
      if (conn.relation === 'supports' || conn.relation === 'corroborates') {
        return {
          status: 'verified',
          text: 'Verified match: The Lab 3 workstation log (7:00–7:18 PM) corroborates Aman Verma’s alibi.'
        };
      }
      return {
        status: 'mismatch',
        text: 'Check records carefully: The Lab 3 workstation log actually supports Aman Verma’s statement.'
      };
    }

    if (suspect.id === 'meera' && loc.id === 'faculty') {
      return {
        status: 'verified',
        text: 'Confirmed context: The faculty schedule verifies Prof. Meera Kapoor’s class ended at 6:45 PM, though it does not cover activity afterwards.'
      };
    }

    if (suspect.id === 'rohit' && loc.id === 'canteen') {
      return {
        status: 'verified',
        text: 'Partial note: Witness observation places Rohit Malhotra near the canteen around 7:05 PM, though his full alibi remains unverified.'
      };
    }

    if (loc.id === 'security' || loc.id === 'drawer') {
      return {
        status: 'neutral',
        text: `Corroborative clue: ${loc.clue} (${loc.time}) tracks the blue folder entering the Examination Office, without identifying a face directly.`
      };
    }

    return {
      status: 'neutral',
      text: `No direct link found in ${getEvidenceId(loc.id)} for ${suspect.name}. Re-read the clue record to verify.`
    };
  }

  // Clue-to-clue comparison
  const clueIds = pair.map(p => p.id);
  if (clueIds.includes('security') && clueIds.includes('drawer')) {
    return {
      status: 'verified',
      text: 'Physical link confirmed: The blue file cover in the Records Cabinet matches the folder carried on the 7:12 PM CCTV feed.'
    };
  }
  if (clueIds.every(id => ['office', 'printer', 'admin'].includes(id))) {
    return {
      status: 'verified',
      text: 'Strong timeline chain: Both official records implicate card EX-04 / Priya Arora between 7:09 PM and 7:26 PM.'
    };
  }
  return {
    status: 'neutral',
    text: 'Recorded link saved. Compare timestamps on the chronological timeline below to test how these items connect.'
  };
}

function toggleBoardSelection(type, id) {
  const existingIdx = boardSelection.findIndex(item => item.type === type && item.id === id);
  if (existingIdx >= 0) {
    boardSelection.splice(existingIdx, 1);
  } else {
    if (boardSelection.length >= 2) {
      boardSelection = [{ type, id, label: getBoardItemLabel(type, id) }];
    } else {
      boardSelection.push({ type, id, label: getBoardItemLabel(type, id) });
    }
  }
  renderCaseBoard();
}

function renderBoardComposer() {
  const statusEl = document.getElementById('composerStatus');
  const actionsEl = document.getElementById('composerActions');
  if (!statusEl || !actionsEl) return;

  if (boardSelection.length === 0) {
    statusEl.innerHTML = '<span class="composer-step-badge">STEP 1</span><span>Select any <b>two cards</b> below (evidence or suspect) to pin a relationship string between them.</span>';
    actionsEl.hidden = true;
  } else if (boardSelection.length === 1) {
    statusEl.innerHTML = `<span class="composer-step-badge">STEP 2</span><span>Selected <b>${boardSelection[0].label}</b> — now click a second card to connect.</span>`;
    actionsEl.hidden = false;
    document.getElementById('connRelation').hidden = true;
    document.getElementById('connNoteInput').hidden = true;
    document.getElementById('saveConnBtn').hidden = true;
  } else {
    statusEl.innerHTML = `<span class="composer-step-badge">READY TO PIN</span><span>Connect <b>${boardSelection[0].label}</b> ↔ <b>${boardSelection[1].label}</b></span>`;
    actionsEl.hidden = false;
    document.getElementById('connRelation').hidden = false;
    document.getElementById('connNoteInput').hidden = false;
    document.getElementById('saveConnBtn').hidden = false;
  }
}

function drawBoardWires() {
  const svg = document.getElementById('boardWiresSvg');
  const canvas = document.getElementById('pinboardCanvas');
  if (!svg || !canvas) return;
  svg.innerHTML = '';

  const canvasRect = canvas.getBoundingClientRect();
  if (!canvasRect.width || !canvasRect.height) return;

  const colors = {
    contradicts: '#D16D6A',
    supports: '#62B58F',
    links: '#D6B56D',
    corroborates: '#6b9bd2'
  };

  state.boardConnections.forEach(conn => {
    const elA = canvas.querySelector(`[data-board-key="${conn.fromType}:${conn.fromId}"]`);
    const elB = canvas.querySelector(`[data-board-key="${conn.toType}:${conn.toId}"]`);
    if (!elA || !elB) return;

    const rA = elA.getBoundingClientRect();
    const rB = elB.getBoundingClientRect();
    const sameCol = Math.abs(rA.left - rB.left) < 40;

    let x1, y1, x2, y2, cx1, cy1, cx2, cy2;
    if (sameCol) {
      const isLeftCol = (rA.left - canvasRect.left) < canvasRect.width / 2;
      x1 = isLeftCol ? rA.left - canvasRect.left + 8 : rA.right - canvasRect.left - 8;
      x2 = isLeftCol ? rB.left - canvasRect.left + 8 : rB.right - canvasRect.left - 8;
      y1 = rA.top - canvasRect.top + rA.height / 2;
      y2 = rB.top - canvasRect.top + rB.height / 2;
      const offset = isLeftCol ? -26 : 26;
      cx1 = x1 + offset;
      cy1 = y1;
      cx2 = x2 + offset;
      cy2 = y2;
    } else {
      const aIsLeft = rA.left < rB.left;
      const leftRect = aIsLeft ? rA : rB;
      const rightRect = aIsLeft ? rB : rA;
      x1 = leftRect.right - canvasRect.left;
      y1 = leftRect.top - canvasRect.top + leftRect.height / 2;
      x2 = rightRect.left - canvasRect.left;
      y2 = rightRect.top - canvasRect.top + rightRect.height / 2;
      const dx = Math.max(40, (x2 - x1) * 0.48);
      cx1 = x1 + dx;
      cy1 = y1;
      cx2 = x2 - dx;
      cy2 = y2;
    }

    const stroke = colors[conn.relation] || '#D6B56D';
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', `M ${x1} ${y1} C ${cx1} ${cy1}, ${cx2} ${cy2}, ${x2} ${y2}`);
    path.setAttribute('fill', 'none');
    path.setAttribute('stroke', stroke);
    path.setAttribute('stroke-width', '2');
    path.setAttribute('stroke-opacity', '0.78');
    if (conn.relation === 'contradicts') path.setAttribute('stroke-dasharray', '6 4');
    svg.appendChild(path);

    [[x1, y1], [x2, y2]].forEach(([px, py]) => {
      const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      dot.setAttribute('cx', String(px));
      dot.setAttribute('cy', String(py));
      dot.setAttribute('r', '4');
      dot.setAttribute('fill', stroke);
      svg.appendChild(dot);
    });
  });
}

function renderTimeline() {
  const holder = document.getElementById('timeline');
  const items = state.clues
    .map(id => CASE_DATA.locations.find(l => l.id === id))
    .filter(Boolean)
    .sort((a, b) => timeValue(a.time) - timeValue(b.time));

  holder.innerHTML = items.length
    ? items.map(l => {
        const pinned = state.boardConnections.filter(c =>
          (c.fromType === 'clue' && c.fromId === l.id) || (c.toType === 'clue' && c.toId === l.id)
        );
        const tagsHtml = pinned.length
          ? `<div class="timeline-links">${pinned.map(c => {
              const other = c.fromType === 'clue' && c.fromId === l.id
                ? getBoardItemLabel(c.toType, c.toId)
                : getBoardItemLabel(c.fromType, c.fromId);
              return `<span class="timeline-link-tag">${getRelationLabel(c.relation)}: ${other}</span>`;
            }).join('')}</div>`
          : '';
        return `
          <div class="timeline-item">
            <div class="timeline-head">
              <time>${l.time}</time>
              <span class="timeline-loc">${getEvidenceId(l.id)} · ${l.name}</span>
            </div>
            <b>${l.clue}</b>
            <p>${l.detail}</p>
            ${tagsHtml}
          </div>
        `;
      }).join('')
    : '<div class="empty-state">Collect evidence to reconstruct the chronological timeline.</div>';
}

function renderDeductions() {
  const selectEl = document.getElementById('deductionSuspect');
  if (selectEl && selectEl.options.length === 1) {
    CASE_DATA.suspects.forEach(s => {
      const opt = document.createElement('option');
      opt.value = s.id;
      opt.textContent = s.name;
      selectEl.appendChild(opt);
    });
  }

  const listEl = document.getElementById('deductionsList');
  if (!listEl) return;

  if (!state.deductions.length) {
    listEl.innerHTML = '<div class="empty-state" style="padding:18px 12px">No deductions logged yet. Record your analytical notes above.</div>';
    return;
  }

  listEl.innerHTML = '';
  state.deductions.slice().reverse().forEach(d => {
    const suspect = CASE_DATA.suspects.find(s => s.id === d.suspectId);
    const label = suspect ? suspect.name : 'General Case Theory';
    const item = document.createElement('div');
    item.className = 'deduction-item';
    item.innerHTML = `
      <div class="deduction-item-head">
        <span>${label.toUpperCase()} · ${d.createdAt}</span>
        <button class="conn-btn-sm is-danger" type="button" aria-label="Delete deduction">Remove</button>
      </div>
      <p>${d.text}</p>
    `;
    item.querySelector('button').addEventListener('click', () => {
      state.deductions = state.deductions.filter(x => x.id !== d.id);
      save();
      renderDeductions();
      showToast('Deduction removed.');
    });
    listEl.appendChild(item);
  });
}

function renderCaseBoard() {
  const boardEl = document.getElementById('connectionBoard');
  const linkCountEl = document.getElementById('boardLinkCount');
  const notesPreviewEl = document.getElementById('boardNotesPreview');
  const evCol = document.getElementById('boardEvidenceCol');
  const susCol = document.getElementById('boardSuspectCol');
  const evCountEl = document.getElementById('boardEvidenceCount');
  const susCountEl = document.getElementById('boardSuspectCount');

  if (notesPreviewEl) {
    notesPreviewEl.textContent = state.notes.trim()
      ? state.notes
      : 'No private notes recorded yet. Add observations in Evidence Files.';
  }

  if (evCountEl) evCountEl.textContent = `${state.clues.length} / ${CASE_DATA.locations.length}`;
  if (susCountEl) susCountEl.textContent = `${state.interviews.length} / ${CASE_DATA.suspects.length} INTERVIEWED`;

  // Render Evidence Column
  if (evCol) {
    const discovered = state.clues.map(id => CASE_DATA.locations.find(l => l.id === id)).filter(Boolean);
    if (!discovered.length) {
      evCol.innerHTML = '<div class="empty-state">No evidence collected yet.<br>Inspect campus locations first to pin evidence cards here.</div>';
    } else {
      evCol.innerHTML = '';
      discovered.forEach(loc => {
        const selected = boardSelection.some(s => s.type === 'clue' && s.id === loc.id);
        const linkCount = state.boardConnections.filter(c =>
          (c.fromType === 'clue' && c.fromId === loc.id) || (c.toType === 'clue' && c.toId === loc.id)
        ).length;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'pin-card' + (selected ? ' is-selected' : '') + (linkCount > 0 ? ' is-linked' : '');
        btn.dataset.boardKey = `clue:${loc.id}`;
        btn.innerHTML = `
          <div class="pin-card-head">
            <span class="pin-card-code">${getEvidenceId(loc.id)} · ${getCategoryLabel(loc.type).toUpperCase()}</span>
            <span class="pin-card-links-pill">${linkCount} link${linkCount === 1 ? '' : 's'}</span>
          </div>
          <h3>${loc.clue}</h3>
          <p>${loc.detail}</p>
          <span class="pin-card-meta">${loc.name} · ${loc.time}</span>
        `;
        btn.addEventListener('click', () => toggleBoardSelection('clue', loc.id));
        evCol.appendChild(btn);
      });
    }
  }

  // Render Suspect Column
  if (susCol) {
    susCol.innerHTML = '';
    CASE_DATA.suspects.forEach((s, idx) => {
      const interviewed = state.interviews.includes(s.id);
      const selected = boardSelection.some(x => x.type === 'suspect' && x.id === s.id);
      const linkCount = state.boardConnections.filter(c =>
        (c.fromType === 'suspect' && c.fromId === s.id) || (c.toType === 'suspect' && c.toId === s.id)
      ).length;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pin-card' + (selected ? ' is-selected' : '') + (linkCount > 0 ? ' is-linked' : '');
      btn.dataset.boardKey = `suspect:${s.id}`;
      btn.innerHTML = `
        <div class="pin-card-head">
          <span class="pin-card-code">SUB-0${idx + 1} · ${interviewed ? 'INTERVIEWED' : 'PENDING'}</span>
          <span class="pin-card-links-pill">${linkCount} link${linkCount === 1 ? '' : 's'}</span>
        </div>
        <h3>${s.name}</h3>
        <p>${interviewed ? `“${s.statement}”` : 'Statement not yet recorded — open Suspects to interview.'}</p>
        <span class="pin-card-meta">${s.role}</span>
      `;
      btn.addEventListener('click', () => toggleBoardSelection('suspect', s.id));
      susCol.appendChild(btn);
    });
  }

  renderBoardComposer();
  renderDeductions();

  if (linkCountEl) {
    linkCountEl.textContent = `${state.boardConnections.length} PINNED CONNECTION${state.boardConnections.length === 1 ? '' : 'S'}`;
  }

  // Render Recorded Connections Ledger
  if (boardEl) {
    if (!state.boardConnections.length) {
      boardEl.innerHTML = '<div class="empty-state" style="grid-column:1/-1">No pinned connections yet. Select any two cards on the pinboard above to record and verify a connection.</div>';
    } else {
      boardEl.innerHTML = '';
      state.boardConnections.slice().reverse().forEach(conn => {
        const labelA = getBoardItemLabel(conn.fromType, conn.fromId);
        const labelB = getBoardItemLabel(conn.toType, conn.toId);
        const card = document.createElement('article');
        card.className = `conn-card rel-${conn.relation}`;
        const checkHtml = conn.checkedResult
          ? `<div class="conn-check-result is-${conn.checkedResult.status}">${conn.checkedResult.text}</div>`
          : '';
        card.innerHTML = `
          <div class="conn-card-top">
            <span class="conn-rel-badge">${getRelationLabel(conn.relation)}</span>
            <span class="small-count">${conn.createdAt}</span>
          </div>
          <div class="conn-pair">${labelA} ↔ ${labelB}</div>
          ${conn.note ? `<p class="conn-note">Note: ${conn.note}</p>` : ''}
          ${checkHtml}
          <div class="conn-actions">
            <button class="conn-btn-sm verify-conn-btn" type="button">Cross-check records</button>
            <button class="conn-btn-sm is-danger remove-conn-btn" type="button">Remove</button>
          </div>
        `;
        card.querySelector('.verify-conn-btn').addEventListener('click', () => {
          conn.checkedResult = evaluateBoardConnection(conn);
          save();
          renderCaseBoard();
          showToast('Connection cross-checked against case records.');
        });
        card.querySelector('.remove-conn-btn').addEventListener('click', () => {
          state.boardConnections = state.boardConnections.filter(c => c.id !== conn.id);
          save();
          renderCaseBoard();
          renderTimeline();
          showToast('Connection removed from board.');
        });
        boardEl.appendChild(card);
      });
    }
  }

  requestAnimationFrame(drawBoardWires);
}

const saveConnBtn = document.getElementById('saveConnBtn');
if (saveConnBtn) {
  saveConnBtn.addEventListener('click', () => {
    if (boardSelection.length !== 2) return;
    const relation = document.getElementById('connRelation').value;
    const noteEl = document.getElementById('connNoteInput');
    const note = noteEl.value.trim();
    const [a, b] = boardSelection;
    const duplicate = state.boardConnections.some(c =>
      ((c.fromType === a.type && c.fromId === a.id && c.toType === b.type && c.toId === b.id) ||
       (c.fromType === b.type && c.fromId === b.id && c.toType === a.type && c.toId === a.id)) &&
      c.relation === relation
    );
    if (duplicate) {
      showToast('That exact connection is already pinned on the board.', 'warning');
      return;
    }

    const conn = {
      id: `conn_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      fromType: a.type,
      fromId: a.id,
      toType: b.type,
      toId: b.id,
      relation,
      note,
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    state.boardConnections.push(conn);
    boardSelection = [];
    noteEl.value = '';
    save();
    renderCaseBoard();
    renderTimeline();
    showToast(`Pinned connection: ${getBoardItemLabel(conn.fromType, conn.fromId)} ↔ ${getBoardItemLabel(conn.toType, conn.toId)}`, 'evidence');
  });
}

const cancelConnBtn = document.getElementById('cancelConnBtn');
if (cancelConnBtn) {
  cancelConnBtn.addEventListener('click', () => {
    boardSelection = [];
    renderCaseBoard();
  });
}

const deductionForm = document.getElementById('deductionForm');
if (deductionForm) {
  deductionForm.addEventListener('submit', e => {
    e.preventDefault();
    const suspectId = document.getElementById('deductionSuspect').value;
    const inputEl = document.getElementById('deductionInput');
    const text = inputEl.value.trim();
    if (text.length < 8) {
      showToast('Write at least 8 characters for your deduction.', 'warning');
      return;
    }
    state.deductions.push({
      id: `ded_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      suspectId,
      text,
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    });
    inputEl.value = '';
    save();
    renderDeductions();
    showToast('Deduction logged on Case Board.');
  });
}

window.addEventListener('resize', () => {
  if (document.getElementById('board')?.classList.contains('active')) {
    drawBoardWires();
  }
});

function timeValue(t) {
  const m = t.match(/(\d+):(\d+)/);
  return m ? Number(m[1]) * 60 + Number(m[2]) : 0;
}

function renderFinalOptions() {
  const s = document.getElementById('suspectAnswer');
  if (s.options.length === 1) {
    CASE_DATA.suspects.forEach(p => {
      const o = document.createElement('option');
      o.value = p.id;
      o.textContent = `${p.name} (${p.role})`;
      s.appendChild(o);
    });
  }
  const e = document.getElementById('proofAnswer');
  if (e.options.length === 1) {
    CASE_DATA.locations.forEach(l => {
      const o = document.createElement('option');
      o.value = l.id;
      o.textContent = `${getEvidenceId(l.id)} — ${l.clue} (${l.name})`;
      e.appendChild(o);
    });
  }
}

function renderResultPanel(scoring) {
  const { total, evidencePts, interviewPts, suspectPts, motivePts, proofPts, reasoningPts } = scoring;
  const rank = total >= 90
    ? 'Master Investigator'
    : total >= 75
      ? 'Expert Investigator'
      : total >= 60
        ? 'Skilled Detective'
        : total >= 40
          ? 'Junior Investigator'
          : 'Case Requires More Work';
  const correct = suspectPts + motivePts + proofPts === 40;
  const panel = document.getElementById('resultPanel');
  panel.hidden = false;
  panel.innerHTML = `
    <div class="eyebrow" style="justify-content:center">INVESTIGATION COMPLETE</div>
    <div class="result-score">${total}<span style="font:18px var(--mono);color:var(--muted)"> / 100</span></div>
    <div class="result-verdict-badge ${correct ? 'verified' : 'partial'}">
      ${correct ? '✓ DEDUCTION VERIFIED' : '✕ DISCREPANCY IN DEDUCTION'}
    </div>
    <h2>${rank}</h2>
    <p>${correct
      ? 'Your central conclusion matches the verified case evidence.'
      : 'Your conclusion does not fully match the verified case records. Review the evidence and try again.'}
      The case solution is Priya Arora: the access-card register, staff exit register and printer activity record establish the strongest evidence chain.</p>
    <div class="result-breakdown">
      <div class="breakdown-item"><span>EVIDENCE</span><b>${evidencePts} / 40</b></div>
      <div class="breakdown-item"><span>INTERVIEWS</span><b>${interviewPts} / 15</b></div>
      <div class="breakdown-item"><span>SUSPECT</span><b>${suspectPts} / 20</b></div>
      <div class="breakdown-item"><span>MOTIVE</span><b>${motivePts} / 10</b></div>
      <div class="breakdown-item"><span>PROOF</span><b>${proofPts} / 10</b></div>
      <div class="breakdown-item"><span>REASONING</span><b>${reasoningPts} / 5</b></div>
    </div>
    <button class="btn btn-secondary" id="reviewBtn" type="button">Review Evidence File ↗</button>
  `;
  document.getElementById('reviewBtn').addEventListener('click', () => go('evidence'));
}

document.getElementById('finalForm').addEventListener('submit', e => {
  e.preventDefault();
  const suspect = document.getElementById('suspectAnswer').value;
  const motive = document.getElementById('motiveAnswer').value;
  const proof = document.getElementById('proofAnswer').value;
  const explanation = document.getElementById('explanation').value.trim();

  if (!suspect || !motive || !proof || explanation.length < 20) {
    showToast('Complete every field and write at least 20 characters.');
    return;
  }

  const evidencePts = Math.min(40, state.clues.reduce((sum, id) => sum + (CASE_DATA.locations.find(l => l.id === id)?.points || 0), 0));
  const interviewPts = Math.round(state.interviews.length / 6 * 15);
  const suspectPts = suspect === CASE_DATA.correct.suspect ? 20 : 0;
  const motivePts = motive === CASE_DATA.correct.motive ? 10 : 0;
  const proofPts = proof === CASE_DATA.correct.proof ? 10 : 0;
  const reasoningPts = explanation.length >= 60 ? 5 : 3;
  const total = Math.min(100, evidencePts + interviewPts + suspectPts + motivePts + proofPts + reasoningPts);

  state.result = { total, suspect, motive, proof, evidencePts, interviewPts, suspectPts, motivePts, proofPts, reasoningPts };
  save();

  renderResultPanel(state.result);
  const panel = document.getElementById('resultPanel');
  panel.scrollIntoView({ behavior: 'smooth', block: 'center' });
  showToast('Final report submitted. Score calculated.');
});

// Initial render
renderStats();
renderLocations();
renderSuspects();
renderEvidence();
renderTimeline();
renderCaseBoard();
renderFinalOptions();

if (state.result && typeof state.result.evidencePts === 'number') {
  document.getElementById('suspectAnswer').value = state.result.suspect || '';
  document.getElementById('motiveAnswer').value = state.result.motive || '';
  document.getElementById('proofAnswer').value = state.result.proof || '';
  renderResultPanel(state.result);
}
