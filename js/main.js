// ══════════════════════════════════════════
// JOBHIVE — MAIN JAVASCRIPT
// ══════════════════════════════════════════

// ── SIDEBAR TOGGLE (mobile) ──
const menuToggle = document.getElementById('menuToggle');
const sidebar = document.getElementById('sidebar');
if (menuToggle && sidebar) {
  menuToggle.addEventListener('click', () => sidebar.classList.toggle('open'));
  document.addEventListener('click', (e) => {
    if (window.innerWidth <= 768 && sidebar.classList.contains('open') &&
        !sidebar.contains(e.target) && !menuToggle.contains(e.target)) {
      sidebar.classList.remove('open');
    }
  });
}

// ── ACTIVE SIDEBAR LINK ──
(function setActiveLink() {
  const currentPage = window.location.pathname.split('/').pop() || 'candidate-dashboard.html';
  document.querySelectorAll('.sidebar-link').forEach(link => {
    if (link.getAttribute('href') === currentPage) link.classList.add('active');
  });
})();

// ── MODAL HELPERS ──
function openModal(id) {
  const modal = document.getElementById(id);
  if (modal) modal.classList.add('show');
}
function closeModal(id) {
  const modal = document.getElementById(id);
  if (modal) modal.classList.remove('show');
}
document.querySelectorAll('[data-close-modal]').forEach(btn => {
  btn.addEventListener('click', () => closeModal(btn.dataset.closeModal));
});
document.querySelectorAll('.modal-overlay').forEach(overlay => {
  overlay.addEventListener('click', (e) => { if (e.target === overlay) overlay.classList.remove('show'); });
});
document.querySelectorAll('[data-open-modal]').forEach(btn => {
  btn.addEventListener('click', () => openModal(btn.dataset.openModal));
});

// ── AUTH ROLE SELECT (register page) ──
document.querySelectorAll('.role-select-card').forEach(card => {
  card.addEventListener('click', () => {
    const group = card.closest('.role-select-row');
    group.querySelectorAll('.role-select-card').forEach(c => c.classList.remove('selected'));
    card.classList.add('selected');
  });
});

// ── BOOKMARK TOGGLE ──
document.querySelectorAll('.bookmark-btn').forEach(btn => {
  btn.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    btn.classList.toggle('active');
  });
});

// ── FILTER CHECKBOXES → LIVE JOB FILTER (jobs.html) ──
const jobCards = document.querySelectorAll('[data-job-card]');
const filterInputs = document.querySelectorAll('[data-filter-type]');
function applyJobFilters() {
  const activeFilters = {};
  filterInputs.forEach(input => {
    if (input.checked) {
      const type = input.dataset.filterType;
      if (!activeFilters[type]) activeFilters[type] = [];
      activeFilters[type].push(input.value);
    }
  });
  jobCards.forEach(card => {
    let visible = true;
    Object.keys(activeFilters).forEach(type => {
      const cardVal = card.dataset[type];
      if (cardVal && !activeFilters[type].includes(cardVal)) visible = false;
    });
    card.style.display = visible ? '' : 'none';
  });
}
filterInputs.forEach(input => input.addEventListener('change', applyJobFilters));

// ── SALARY RANGE SLIDER ──
const salarySlider = document.getElementById('salaryRange');
const salaryDisplay = document.getElementById('salaryDisplay');
if (salarySlider && salaryDisplay) {
  salarySlider.addEventListener('input', () => {
    salaryDisplay.textContent = `R${Number(salarySlider.value).toLocaleString()} - R${Number(salarySlider.max).toLocaleString()}+`;
  });
}

// ── JOB SEARCH ──
const jobSearchInput = document.getElementById('jobSearchInput');
if (jobSearchInput) {
  jobSearchInput.addEventListener('input', () => {
    const query = jobSearchInput.value.toLowerCase();
    jobCards.forEach(card => {
      const title = (card.dataset.title || '').toLowerCase();
      card.style.display = title.includes(query) ? '' : 'none';
    });
  });
}

// ── GENERIC TABLE SEARCH + FILTER ──
function filterTable(searchId, filterId, rowSelector, nameAttr, filterAttr) {
  const searchInput = document.getElementById(searchId);
  const filterSelect = document.getElementById(filterId);
  const rows = document.querySelectorAll(rowSelector);
  function apply() {
    const query = searchInput ? searchInput.value.toLowerCase() : '';
    const filterVal = filterSelect ? filterSelect.value : 'all';
    rows.forEach(row => {
      const name = (row.dataset[nameAttr] || '').toLowerCase();
      const field = row.dataset[filterAttr] || '';
      const matchesSearch = name.includes(query);
      const matchesFilter = filterVal === 'all' || field === filterVal;
      row.style.display = (matchesSearch && matchesFilter) ? '' : 'none';
    });
  }
  if (searchInput) searchInput.addEventListener('input', apply);
  if (filterSelect) filterSelect.addEventListener('change', apply);
}
filterTable('applicantSearch', 'applicantFilter', '[data-applicant-row]', 'name', 'status');
filterTable('userSearch', 'userFilter', '[data-user-row]', 'name', 'role');
filterTable('companySearch', 'companyFilter', '[data-company-row]', 'name', 'status');
filterTable('jobModSearch', 'jobModFilter', '[data-jobmod-row]', 'name', 'status');

// ── APPLICANT ACTIONS (Employer view) ──
document.querySelectorAll('[data-shortlist]').forEach(btn => {
  btn.addEventListener('click', function () {
    const badge = this.closest('tr').querySelector('[data-applicant-status]');
    badge.textContent = 'Shortlisted';
    badge.className = 'badge-pill info';
  });
});
document.querySelectorAll('[data-reject-applicant]').forEach(btn => {
  btn.addEventListener('click', function () {
    const badge = this.closest('tr').querySelector('[data-applicant-status]');
    badge.textContent = 'Rejected';
    badge.className = 'badge-pill danger';
  });
});
document.querySelectorAll('[data-hire-applicant]').forEach(btn => {
  btn.addEventListener('click', function () {
    const badge = this.closest('tr').querySelector('[data-applicant-status]');
    badge.textContent = 'Hired';
    badge.className = 'badge-pill success';
  });
});

// ── INTERVIEW TIME SLOT SELECT ──
document.querySelectorAll('.time-slot:not(.disabled)').forEach(slot => {
  slot.addEventListener('click', () => {
    const group = slot.closest('.time-slot-grid');
    group.querySelectorAll('.time-slot').forEach(s => s.classList.remove('selected'));
    slot.classList.add('selected');
  });
});
const scheduleForm = document.getElementById('scheduleInterviewForm');
if (scheduleForm) {
  scheduleForm.addEventListener('submit', (e) => {
    e.preventDefault();
    closeModal('scheduleModal');
    openModal('interviewScheduledModal');
  });
}

// ── ADMIN: APPROVE / REJECT JOBS ──
document.querySelectorAll('[data-approve-job]').forEach(btn => {
  btn.addEventListener('click', function () {
    const row = this.closest('tr');
    row.querySelector('[data-job-status]').outerHTML = '<span class="badge-pill success">Approved</span>';
    row.querySelector('.jobmod-actions').style.display = 'none';
  });
});
document.querySelectorAll('[data-reject-job]').forEach(btn => {
  btn.addEventListener('click', function () {
    const row = this.closest('tr');
    row.querySelector('[data-job-status]').outerHTML = '<span class="badge-pill danger">Rejected</span>';
    row.querySelector('.jobmod-actions').style.display = 'none';
  });
});

// ── ADMIN: SUSPEND USER / COMPANY ──
document.querySelectorAll('[data-suspend]').forEach(btn => {
  btn.addEventListener('click', function () {
    const row = this.closest('tr');
    const badge = row.querySelector('[data-status-badge]');
    const isSuspended = badge.textContent.trim() === 'Suspended';
    if (isSuspended) {
      badge.textContent = 'Active'; badge.className = 'badge-pill success'; this.textContent = 'Suspend';
    } else {
      badge.textContent = 'Suspended'; badge.className = 'badge-pill danger'; this.textContent = 'Reactivate';
    }
  });
});

// ── CONVERSATION SWITCHING (Messages) ──
document.querySelectorAll('.conv-item').forEach(item => {
  item.addEventListener('click', () => {
    document.querySelectorAll('.conv-item').forEach(i => { i.classList.remove('active'); i.classList.remove('unread'); });
    item.classList.add('active');
    const name = item.dataset.convName;
    const chatHeaderName = document.getElementById('chatHeaderName');
    if (chatHeaderName && name) chatHeaderName.textContent = name;
  });
});

// ── SEND MESSAGE ──
const chatForm = document.getElementById('chatForm');
if (chatForm) {
  chatForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const input = document.getElementById('chatInput');
    const chatBody = document.getElementById('chatBody');
    if (input.value.trim() && chatBody) {
      const bubble = document.createElement('div');
      bubble.className = 'chat-bubble sent';
      bubble.innerHTML = `${input.value} <span class="chat-bubble-time">Just now</span>`;
      chatBody.appendChild(bubble);
      chatBody.scrollTop = chatBody.scrollHeight;
      input.value = '';
    }
  });
}

// ── RESUME UPLOAD (Profile) ──
const resumeInput = document.getElementById('resumeInput');
const resumeUploadBox = document.getElementById('resumeUploadBox');
if (resumeInput) {
  resumeInput.addEventListener('change', () => {
    if (resumeInput.files.length && resumeUploadBox) {
      const fileName = resumeInput.files[0].name;
      resumeUploadBox.innerHTML = `
        <div class="uploaded-resume">
          <div class="uploaded-resume-icon"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/></svg></div>
          <div style="flex:1;"><b style="display:block; font-size:0.9rem;">${fileName}</b><span style="font-size:0.78rem; color:var(--text-muted);">Uploaded just now</span></div>
          <button type="button" class="btn btn-outline btn-sm" style="width:auto;">Replace</button>
        </div>`;
    }
  });
}

// ── APPLY TO JOB (job-detail.html) ──
const applyForm = document.getElementById('applyForm');
if (applyForm) {
  applyForm.addEventListener('submit', (e) => {
    e.preventDefault();
    closeModal('applyModal');
    openModal('applySuccessModal');
  });
}

// ── POST JOB FORM SUBMIT ──
const postJobForm = document.getElementById('postJobForm');
if (postJobForm) {
  postJobForm.addEventListener('submit', (e) => {
    e.preventDefault();
    openModal('jobPostedModal');
  });
}

// ══════════════════════════════════════════
// CHART.JS CONFIGS (Admin analytics)
// ══════════════════════════════════════════
const chartColors = {
  purple: '#6C5CE7', teal: '#00CEC9', pink: '#FD79A8', orange: '#FFA53D',
  grid: '#E7E7F5', text: '#6E7191'
};
if (typeof Chart !== 'undefined') {
  Chart.defaults.font.family = "'Inter', sans-serif";
  Chart.defaults.color = chartColors.text;

  const jobPostingsCtx = document.getElementById('jobPostingsChart');
  if (jobPostingsCtx) {
    new Chart(jobPostingsCtx, {
      type: 'line',
      data: {
        labels: ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug'],
        datasets: [{
          label: 'Jobs Posted',
          data: [180, 220, 195, 260, 310, 290, 340, 380],
          borderColor: chartColors.purple, backgroundColor: 'rgba(108,92,231,0.08)',
          fill: true, tension: 0.4, borderWidth: 3, pointRadius: 0, pointHoverRadius: 5,
        }, {
          label: 'Applications',
          data: [1200, 1450, 1300, 1800, 2100, 1950, 2400, 2650],
          borderColor: chartColors.teal, backgroundColor: 'rgba(0,206,201,0.06)',
          fill: true, tension: 0.4, borderWidth: 3, pointRadius: 0, pointHoverRadius: 5,
        }]
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { position: 'top', align: 'end', labels: { usePointStyle: true, boxWidth: 8, padding: 20 } } },
        scales: { y: { grid: { color: chartColors.grid } }, x: { grid: { display: false } } }
      }
    });
  }

  const userGrowthCtx = document.getElementById('userGrowthChart');
  if (userGrowthCtx) {
    new Chart(userGrowthCtx, {
      type: 'bar',
      data: {
        labels: ['Mar','Apr','May','Jun','Jul','Aug'],
        datasets: [
          { label: 'Candidates', data: [3200, 3800, 4400, 5100, 5900, 6800], backgroundColor: chartColors.purple, borderRadius: 8, maxBarThickness: 30 },
          { label: 'Employers', data: [420, 480, 560, 630, 710, 790], backgroundColor: chartColors.pink, borderRadius: 8, maxBarThickness: 30 }
        ]
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { position: 'top', align: 'end', labels: { usePointStyle: true, boxWidth: 8, padding: 16 } } },
        scales: { y: { grid: { color: chartColors.grid } }, x: { grid: { display: false }, stacked: false } }
      }
    });
  }

  const categoryDoughnutCtx = document.getElementById('categoryDoughnut');
  if (categoryDoughnutCtx) {
    new Chart(categoryDoughnutCtx, {
      type: 'doughnut',
      data: {
        labels: ['Tech', 'Design', 'Marketing', 'Sales', 'Finance', 'Other'],
        datasets: [{
          data: [38, 16, 14, 12, 10, 10],
          backgroundColor: [chartColors.purple, chartColors.teal, chartColors.pink, chartColors.orange, '#4C8DFF', '#C9CED8'],
          borderWidth: 0,
        }]
      },
      options: {
        responsive: true, maintainAspectRatio: false, cutout: '68%',
        plugins: { legend: { position: 'bottom', labels: { usePointStyle: true, boxWidth: 8, padding: 14, font: { size: 11 } } } }
      }
    });
  }

  const appStatusCtx = document.getElementById('appStatusChart');
  if (appStatusCtx) {
    new Chart(appStatusCtx, {
      type: 'doughnut',
      data: {
        labels: ['Applied', 'Shortlisted', 'Interview', 'Hired', 'Rejected'],
        datasets: [{
          data: [45, 20, 12, 8, 15],
          backgroundColor: [chartColors.purple, chartColors.teal, '#4C8DFF', '#00C48C', '#FF5A6E'],
          borderWidth: 0,
        }]
      },
      options: {
        responsive: true, maintainAspectRatio: false, cutout: '65%',
        plugins: { legend: { position: 'bottom', labels: { usePointStyle: true, boxWidth: 8, padding: 14, font: { size: 11 } } } }
      }
    });
  }
}