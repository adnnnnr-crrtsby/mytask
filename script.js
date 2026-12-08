// ==========================================
// 1. INITIAL SAMPLE DATA (FOR ADMIN ONLY)
// ==========================================
const defaultAdminTasks = [
  { id: 'T001', course: 'IMS566', name: 'Individual Lab Exercise 1', due: '12 Dec 2026', status: 'Completed' },
  { id: 'T002', course: 'IMS560', name: 'Database ERD Diagram', due: '18 Dec 2026', status: 'In Progress' },
  { id: 'T003', course: 'MGT400', name: 'Article Review Essay', due: '22 Dec 2026', status: 'Not Started' },
  { id: 'T004', course: 'IMS566', name: 'Personal Portfolio Website', due: '28 Dec 2026', status: 'Completed' },
  { id: 'T005', course: 'ELC501', name: 'Reflective Journal Writing', due: '04 Jan 2027', status: 'Not Started' }
];

const defaultAdminProjects = [
  { id: 'P001', course: 'IMS566', name: 'Web System Group Project', members: 'Aina, Ali, Siti', due: '10 Jan 2027', status: 'In Progress' },
  { id: 'P002', course: 'IMS560', name: 'Library SQL System', members: 'Aina, Mei, Danial', due: '15 Jan 2027', status: 'Completed' },
  { id: 'P003', course: 'ENT530', name: 'Business Pitch Deck', members: 'Aina, Farah, Hafiz', due: '20 Jan 2027', status: 'Not Started' },
  { id: 'P004', course: 'IMS555', name: 'Information Audit Report', members: 'Aina, Zulaikha', due: '25 Jan 2027', status: 'Completed' },
  { id: 'P005', course: 'CTU554', name: 'Video Documentary', members: 'Aina, Amir, Nabila', due: '30 Jan 2027', status: 'In Progress' }
];

const defaultAdminExams = [
  { id: 'E001', course: 'IMS566', title: 'Midterm Test', date: '10 Jan 2027', studied: 4, total: 5 },
  { id: 'E002', course: 'IMS560', title: 'Database Final Exam', date: '02 Feb 2027', studied: 5, total: 8 },
  { id: 'E003', course: 'MGT400', title: 'Principles of Management Exam', date: '06 Feb 2027', studied: 3, total: 7 },
  { id: 'E004', course: 'IMS555', title: 'Information Audit Quiz 2', date: '18 Jan 2027', studied: 4, total: 4 }
];

// Preload sample data specifically for 'admin' account only
if (!localStorage.getItem('mytask_tasks_admin')) {
  localStorage.setItem('mytask_tasks_admin', JSON.stringify(defaultAdminTasks));
}
if (!localStorage.getItem('mytask_projects_admin')) {
  localStorage.setItem('mytask_projects_admin', JSON.stringify(defaultAdminProjects));
}
if (!localStorage.getItem('mytask_exams_admin')) {
  localStorage.setItem('mytask_exams_admin', JSON.stringify(defaultAdminExams));
}

// Helper functions to get storage keys per logged-in user
function getActiveUsername() {
  return localStorage.getItem('mytask_activeUsername') || 'admin';
}

function getTasksKey() {
  return `mytask_tasks_${getActiveUsername()}`;
}

function getProjectsKey() {
  return `mytask_projects_${getActiveUsername()}`;
}

function getExamsKey() {
  return `mytask_exams_${getActiveUsername()}`;
}

// ==========================================
// 2. REGISTER LOGIC (STARTS WITH EMPTY DATA)
// ==========================================
const registerForm = document.getElementById('registerForm');
if (registerForm) {
  registerForm.addEventListener('submit', function(event) {
    event.preventDefault();
    const fullName = document.getElementById('regFullName').value.trim();
    const username = document.getElementById('regUsername').value.trim().toLowerCase();
    const password = document.getElementById('regPassword').value;
    const confirmPassword = document.getElementById('regConfirmPassword').value;
    const errorEl = document.getElementById('regError');

    if (password !== confirmPassword) {
      errorEl.textContent = 'Passwords do not match.';
      return;
    }

    const users = JSON.parse(localStorage.getItem('mytask_users')) || [];
    if (username === 'admin' || users.some(u => u.username.toLowerCase() === username)) {
      errorEl.textContent = 'Username already taken. Choose another one.';
      return;
    }

    users.push({ fullName, username, password });
    localStorage.setItem('mytask_users', JSON.stringify(users));

    // Initialize empty lists for the new user
    localStorage.setItem(`mytask_tasks_${username}`, JSON.stringify([]));
    localStorage.setItem(`mytask_projects_${username}`, JSON.stringify([]));
    localStorage.setItem(`mytask_exams_${username}`, JSON.stringify([]));

    alert('Registration successful! Please log in with your new account.');
    window.location.href = 'index.html';
  });
}

// ==========================================
// 3. LOGIN & LOGOUT CONFIRMATION LOGIC
// ==========================================
const loginForm = document.getElementById('loginForm');
if (loginForm) {
  loginForm.addEventListener('submit', function(event) {
    event.preventDefault();
    const usernameInput = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value;
    const errorEl = document.getElementById('error');

    if (usernameInput.toLowerCase() === 'admin' && password === '12345') {
      localStorage.setItem('mytask_activeUsername', 'admin');
      localStorage.setItem('mytask_currentUser', 'Admin');
      window.location.href = 'dashboard.html';
      return;
    }

    const users = JSON.parse(localStorage.getItem('mytask_users')) || [];
    const foundUser = users.find(u => u.username.toLowerCase() === usernameInput.toLowerCase() && u.password === password);

    if (foundUser) {
      localStorage.setItem('mytask_activeUsername', foundUser.username.toLowerCase());
      localStorage.setItem('mytask_currentUser', foundUser.fullName);
      window.location.href = 'dashboard.html';
    } else {
      errorEl.textContent = 'Invalid username or password.';
    }
  });
}

const welcomeUser = document.getElementById('welcomeUser');
if (welcomeUser) {
  const currentUser = localStorage.getItem('mytask_currentUser') || 'Admin';
  welcomeUser.textContent = `Welcome, ${currentUser}!`;
}

const logoutBtn = document.getElementById('logoutBtn');
if (logoutBtn) {
  logoutBtn.addEventListener('click', function(event) {
    event.preventDefault();
    if (confirm('Are you sure you want to logout from MyTask?')) {
      localStorage.removeItem('mytask_currentUser');
      localStorage.removeItem('mytask_activeUsername');
      window.location.href = 'index.html';
    }
  });
}

function getSelectStyle(status) {
  if (status === 'Completed') return 'bg-success status-select';
  if (status === 'In Progress') return 'bg-warning status-select';
  return 'bg-danger status-select';
}

// ==========================================
// 4. INDIVIDUAL TASKS PAGE LOGIC (CRUD)
// ==========================================
const tasksTableBody = document.getElementById('tasksTableBody');
function renderTasks() {
  if (!tasksTableBody) return;
  const tasks = JSON.parse(localStorage.getItem(getTasksKey())) || [];
  tasksTableBody.innerHTML = '';

  if (tasks.length === 0) {
    tasksTableBody.innerHTML = `
      <tr>
        <td colspan="6" class="text-center text-secondary py-4">
          No individual tasks yet. Add your first assignment above!
        </td>
      </tr>
    `;
    return;
  }

  tasks.forEach((task, index) => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td class="fw-semibold">${task.id}</td>
      <td><span class="badge bg-secondary">${task.course}</span></td>
      <td>${task.name}</td>
      <td>${task.due}</td>
      <td>
        <select class="form-select form-select-sm ${getSelectStyle(task.status)}" style="min-width: 135px;" onchange="updateTaskStatus(${index}, this.value)">
          <option value="Not Started" ${task.status === 'Not Started' ? 'selected' : ''}>Not Started</option>
          <option value="In Progress" ${task.status === 'In Progress' ? 'selected' : ''}>In Progress</option>
          <option value="Completed" ${task.status === 'Completed' ? 'selected' : ''}>Completed</option>
        </select>
      </td>
      <td class="text-center">
        <button type="button" class="btn btn-sm btn-outline-secondary" title="Edit or Delete" onclick="openEditTaskModal(${index})">
          <i class="bi bi-pencil-square"></i>
        </button>
      </td>
    `;
    tasksTableBody.appendChild(row);
  });
}

window.updateTaskStatus = function(index, newStatus) {
  const tasks = JSON.parse(localStorage.getItem(getTasksKey())) || [];
  tasks[index].status = newStatus;
  localStorage.setItem(getTasksKey(), JSON.stringify(tasks));
  renderTasks();
};

window.openEditTaskModal = function(index) {
  const tasks = JSON.parse(localStorage.getItem(getTasksKey())) || [];
  const task = tasks[index];
  if (!task) return;

  document.getElementById('editTaskIndex').value = index;
  document.getElementById('editTaskCourse').value = task.course;
  document.getElementById('editTaskName').value = task.name;
  document.getElementById('editTaskDue').value = task.due;
  document.getElementById('editTaskStatus').value = task.status;

  new bootstrap.Modal(document.getElementById('editTaskModal')).show();
};

const editTaskForm = document.getElementById('editTaskForm');
if (editTaskForm) {
  editTaskForm.addEventListener('submit', function(event) {
    event.preventDefault();
    const index = Number(document.getElementById('editTaskIndex').value);
    const tasks = JSON.parse(localStorage.getItem(getTasksKey())) || [];

    tasks[index].course = document.getElementById('editTaskCourse').value.trim().toUpperCase();
    tasks[index].name = document.getElementById('editTaskName').value.trim();
    tasks[index].due = document.getElementById('editTaskDue').value.trim();
    tasks[index].status = document.getElementById('editTaskStatus').value;

    localStorage.setItem(getTasksKey(), JSON.stringify(tasks));
    bootstrap.Modal.getInstance(document.getElementById('editTaskModal')).hide();
    renderTasks();
  });
}

const deleteTaskBtn = document.getElementById('deleteTaskBtn');
if (deleteTaskBtn) {
  deleteTaskBtn.addEventListener('click', function() {
    if (!confirm('Are you sure you want to delete this task?')) return;
    const index = Number(document.getElementById('editTaskIndex').value);
    const tasks = JSON.parse(localStorage.getItem(getTasksKey())) || [];

    tasks.splice(index, 1);
    tasks.forEach((t, i) => t.id = 'T' + String(i + 1).padStart(3, '0'));

    localStorage.setItem(getTasksKey(), JSON.stringify(tasks));
    bootstrap.Modal.getInstance(document.getElementById('editTaskModal')).hide();
    renderTasks();
  });
}

const addTaskForm = document.getElementById('addTaskForm');
if (addTaskForm) {
  addTaskForm.addEventListener('submit', function(event) {
    event.preventDefault();
    const tasks = JSON.parse(localStorage.getItem(getTasksKey())) || [];
    const newId = 'T' + String(tasks.length + 1).padStart(3, '0');

    tasks.push({
      id: newId,
      course: document.getElementById('taskCourse').value.trim().toUpperCase(),
      name: document.getElementById('taskName').value.trim(),
      due: document.getElementById('taskDue').value.trim(),
      status: document.getElementById('taskStatus').value
    });

    localStorage.setItem(getTasksKey(), JSON.stringify(tasks));
    addTaskForm.reset();
    renderTasks();
  });
}
renderTasks();

// ==========================================
// 5. GROUP PROJECTS PAGE LOGIC (CRUD)
// ==========================================
const projectsTableBody = document.getElementById('projectsTableBody');
function renderProjects() {
  if (!projectsTableBody) return;
  const projects = JSON.parse(localStorage.getItem(getProjectsKey())) || [];
  projectsTableBody.innerHTML = '';

  if (projects.length === 0) {
    projectsTableBody.innerHTML = `
      <tr>
        <td colspan="7" class="text-center text-secondary py-4">
          No group projects yet. Add your first group project above!
        </td>
      </tr>
    `;
    return;
  }

  projects.forEach((prj, index) => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td class="fw-semibold">${prj.id}</td>
      <td><span class="badge bg-secondary">${prj.course}</span></td>
      <td>${prj.name}</td>
      <td><i class="bi bi-people me-1 text-brown"></i>${prj.members}</td>
      <td>${prj.due}</td>
      <td>
        <select class="form-select form-select-sm ${getSelectStyle(prj.status)}" style="min-width: 135px;" onchange="updateProjectStatus(${index}, this.value)">
          <option value="Not Started" ${prj.status === 'Not Started' ? 'selected' : ''}>Not Started</option>
          <option value="In Progress" ${prj.status === 'In Progress' ? 'selected' : ''}>In Progress</option>
          <option value="Completed" ${prj.status === 'Completed' ? 'selected' : ''}>Completed</option>
        </select>
      </td>
      <td class="text-center">
        <button type="button" class="btn btn-sm btn-outline-secondary" title="Edit or Delete" onclick="openEditProjectModal(${index})">
          <i class="bi bi-pencil-square"></i>
        </button>
      </td>
    `;
    projectsTableBody.appendChild(row);
  });
}

window.updateProjectStatus = function(index, newStatus) {
  const projects = JSON.parse(localStorage.getItem(getProjectsKey())) || [];
  projects[index].status = newStatus;
  localStorage.setItem(getProjectsKey(), JSON.stringify(projects));
  renderProjects();
};

window.openEditProjectModal = function(index) {
  const projects = JSON.parse(localStorage.getItem(getProjectsKey())) || [];
  const prj = projects[index];
  if (!prj) return;

  document.getElementById('editProjectIndex').value = index;
  document.getElementById('editProjectCourse').value = prj.course;
  document.getElementById('editProjectName').value = prj.name;
  document.getElementById('editProjectMembers').value = prj.members;
  document.getElementById('editProjectDue').value = prj.due;
  document.getElementById('editProjectStatus').value = prj.status;

  new bootstrap.Modal(document.getElementById('editProjectModal')).show();
};

const editProjectForm = document.getElementById('editProjectForm');
if (editProjectForm) {
  editProjectForm.addEventListener('submit', function(event) {
    event.preventDefault();
    const index = Number(document.getElementById('editProjectIndex').value);
    const projects = JSON.parse(localStorage.getItem(getProjectsKey())) || [];

    projects[index].course = document.getElementById('editProjectCourse').value.trim().toUpperCase();
    projects[index].name = document.getElementById('editProjectName').value.trim();
    projects[index].members = document.getElementById('editProjectMembers').value.trim();
    projects[index].due = document.getElementById('editProjectDue').value.trim();
    projects[index].status = document.getElementById('editProjectStatus').value;

    localStorage.setItem(getProjectsKey(), JSON.stringify(projects));
    bootstrap.Modal.getInstance(document.getElementById('editProjectModal')).hide();
    renderProjects();
  });
}

const deleteProjectBtn = document.getElementById('deleteProjectBtn');
if (deleteProjectBtn) {
  deleteProjectBtn.addEventListener('click', function() {
    if (!confirm('Are you sure you want to delete this group project?')) return;
    const index = Number(document.getElementById('editProjectIndex').value);
    const projects = JSON.parse(localStorage.getItem(getProjectsKey())) || [];

    projects.splice(index, 1);
    projects.forEach((p, i) => p.id = 'P' + String(i + 1).padStart(3, '0'));

    localStorage.setItem(getProjectsKey(), JSON.stringify(projects));
    bootstrap.Modal.getInstance(document.getElementById('editProjectModal')).hide();
    renderProjects();
  });
}

const addProjectForm = document.getElementById('addProjectForm');
if (addProjectForm) {
  addProjectForm.addEventListener('submit', function(event) {
    event.preventDefault();
    const projects = JSON.parse(localStorage.getItem(getProjectsKey())) || [];
    const newId = 'P' + String(projects.length + 1).padStart(3, '0');

    projects.push({
      id: newId,
      course: document.getElementById('projectCourse').value.trim().toUpperCase(),
      name: document.getElementById('projectName').value.trim(),
      members: document.getElementById('projectMembers').value.trim(),
      due: document.getElementById('projectDue').value.trim(),
      status: document.getElementById('projectStatus').value
    });

    localStorage.setItem(getProjectsKey(), JSON.stringify(projects));
    addProjectForm.reset();
    renderProjects();
  });
}
renderProjects();

// ==========================================
// 6. EXAMS & TEST STUDY PROGRESS LOGIC (CRUD)
// ==========================================
const examsTableBody = document.getElementById('examsTableBody');
function renderExams() {
  if (!examsTableBody) return;
  const exams = JSON.parse(localStorage.getItem(getExamsKey())) || [];
  examsTableBody.innerHTML = '';

  if (exams.length === 0) {
    examsTableBody.innerHTML = `
      <tr>
        <td colspan="6" class="text-center text-secondary py-4">
          No tests or exams added yet. Add your exam subjects above to track study chapters!
        </td>
      </tr>
    `;
    return;
  }

  exams.forEach((exam, index) => {
    const studied = Math.min(Number(exam.studied), Number(exam.total));
    const total = Math.max(Number(exam.total), 1);
    const percent = Math.round((studied / total) * 100);
    const barColor = percent === 100 ? 'bg-success' : (percent >= 50 ? 'bg-warning' : 'bg-danger');

    const row = document.createElement('tr');
    row.innerHTML = `
      <td class="fw-semibold">${exam.id}</td>
      <td><span class="badge bg-secondary">${exam.course}</span></td>
      <td>${exam.title}</td>
      <td>${exam.date}</td>
      <td>
        <div class="d-flex justify-content-between align-items-center small mb-1">
          <span class="fw-semibold">${studied}/${total} Chapters (${percent}%)</span>
          ${studied < total ? `<button type="button" class="btn btn-sm btn-outline-success py-0 px-2" title="Add 1 completed chapter" onclick="incrementExamChapter(${index})">+1 Ch</button>` : `<span class="text-success fw-bold small"><i class="bi bi-check-circle-fill"></i> Ready</span>`}
        </div>
        <div class="progress" style="height: 8px;">
          <div class="progress-bar ${barColor}" role="progressbar" style="width: ${percent}%;" aria-valuenow="${percent}" aria-valuemin="0" aria-valuemax="100"></div>
        </div>
      </td>
      <td class="text-center">
        <button type="button" class="btn btn-sm btn-outline-secondary" title="Edit or Delete" onclick="openEditExamModal(${index})">
          <i class="bi bi-pencil-square"></i>
        </button>
      </td>
    `;
    examsTableBody.appendChild(row);
  });
}

window.incrementExamChapter = function(index) {
  const exams = JSON.parse(localStorage.getItem(getExamsKey())) || [];
  if (exams[index].studied < exams[index].total) {
    exams[index].studied = Number(exams[index].studied) + 1;
    localStorage.setItem(getExamsKey(), JSON.stringify(exams));
    renderExams();
  }
};

window.openEditExamModal = function(index) {
  const exams = JSON.parse(localStorage.getItem(getExamsKey())) || [];
  const exam = exams[index];
  if (!exam) return;

  document.getElementById('editExamIndex').value = index;
  document.getElementById('editExamCourse').value = exam.course;
  document.getElementById('editExamTitle').value = exam.title;
  document.getElementById('editExamDate').value = exam.date;
  document.getElementById('editExamStudied').value = exam.studied;
  document.getElementById('editExamTotal').value = exam.total;

  new bootstrap.Modal(document.getElementById('editExamModal')).show();
};

const editExamForm = document.getElementById('editExamForm');
if (editExamForm) {
  editExamForm.addEventListener('submit', function(event) {
    event.preventDefault();
    const index = Number(document.getElementById('editExamIndex').value);
    const exams = JSON.parse(localStorage.getItem(getExamsKey())) || [];

    const total = Math.max(Number(document.getElementById('editExamTotal').value), 1);
    const studied = Math.min(Math.max(Number(document.getElementById('editExamStudied').value), 0), total);

    exams[index].course = document.getElementById('editExamCourse').value.trim().toUpperCase();
    exams[index].title = document.getElementById('editExamTitle').value.trim();
    exams[index].date = document.getElementById('editExamDate').value.trim();
    exams[index].studied = studied;
    exams[index].total = total;

    localStorage.setItem(getExamsKey(), JSON.stringify(exams));
    bootstrap.Modal.getInstance(document.getElementById('editExamModal')).hide();
    renderExams();
  });
}

const deleteExamBtn = document.getElementById('deleteExamBtn');
if (deleteExamBtn) {
  deleteExamBtn.addEventListener('click', function() {
    if (!confirm('Are you sure you want to delete this exam record?')) return;
    const index = Number(document.getElementById('editExamIndex').value);
    const exams = JSON.parse(localStorage.getItem(getExamsKey())) || [];

    exams.splice(index, 1);
    exams.forEach((e, i) => e.id = 'E' + String(i + 1).padStart(3, '0'));

    localStorage.setItem(getExamsKey(), JSON.stringify(exams));
    bootstrap.Modal.getInstance(document.getElementById('editExamModal')).hide();
    renderExams();
  });
}

const addExamForm = document.getElementById('addExamForm');
if (addExamForm) {
  addExamForm.addEventListener('submit', function(event) {
    event.preventDefault();
    const exams = JSON.parse(localStorage.getItem(getExamsKey())) || [];
    const newId = 'E' + String(exams.length + 1).padStart(3, '0');

    const total = Math.max(Number(document.getElementById('examTotal').value), 1);
    const studied = Math.min(Math.max(Number(document.getElementById('examStudied').value), 0), total);

    exams.push({
      id: newId,
      course: document.getElementById('examCourse').value.trim().toUpperCase(),
      title: document.getElementById('examTitle').value.trim(),
      date: document.getElementById('examDate').value.trim(),
      studied: studied,
      total: total
    });

    localStorage.setItem(getExamsKey(), JSON.stringify(exams));
    addExamForm.reset();
    renderExams();
  });
}
renderExams();

// ==========================================
// 7. SEARCH FILTER (SHARED ACROSS ALL TABLES)
// ==========================================
const search = document.getElementById('search');
if (search) {
  search.addEventListener('input', function() {
    const query = search.value.toLowerCase();
    document.querySelectorAll('tbody tr').forEach(row => {
      if (row.children.length === 1) return; // Skip empty state row
      const selectEl = row.querySelector('select');
      const selectedStatus = selectEl ? selectEl.value.toLowerCase() : '';
      const rowText = row.textContent.toLowerCase() + ' ' + selectedStatus;
      row.hidden = !rowText.includes(query);
    });
  });
}

// ==========================================
// 8. DYNAMIC DASHBOARD CHARTS (BAR + DOUGHNUT)
// ==========================================
const canvas = document.getElementById('taskChart');
if (canvas) {
  const tasks = JSON.parse(localStorage.getItem(getTasksKey())) || [];
  const projects = JSON.parse(localStorage.getItem(getProjectsKey())) || [];
  const allItems = [...tasks, ...projects];

  const totalTasksEl = document.getElementById('totalTasksCount');
  const totalProjectsEl = document.getElementById('totalProjectsCount');
  const completedRatioEl = document.getElementById('completedRatioCount');

  const notStartedCount = allItems.filter(item => item.status === 'Not Started').length;
  const inProgressCount = allItems.filter(item => item.status === 'In Progress').length;
  const completedCount = allItems.filter(item => item.status === 'Completed').length;
  const totalAll = allItems.length;

  if (totalTasksEl) totalTasksEl.textContent = tasks.length;
  if (totalProjectsEl) totalProjectsEl.textContent = projects.length;
  if (completedRatioEl) completedRatioEl.textContent = `${completedCount}/${totalAll}`;

  const chartSummaryText = document.getElementById('chartSummaryText');
  if (chartSummaryText) {
    chartSummaryText.textContent = `Not Started: ${notStartedCount} · In Progress: ${inProgressCount} · Completed: ${completedCount} (Total: ${totalAll} items)`;
  }

  if (typeof Chart !== 'undefined') {
    new Chart(canvas, {
      type: 'bar',
      data: {
        labels: ['Not Started', 'In Progress', 'Completed'],
        datasets: [{
          label: 'Number of Tasks & Projects',
          data: [notStartedCount, inProgressCount, completedCount],
          backgroundColor: ['#dc3545', '#ffc107', '#198754'],
          borderRadius: 8
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          y: {
            beginAtZero: true,
            ticks: { stepSize: 1 }
          }
        }
      }
    });
  }
}

// Exam Study Progress Doughnut Chart
const examCanvas = document.getElementById('examDoughnutChart');
if (examCanvas) {
  const exams = JSON.parse(localStorage.getItem(getExamsKey())) || [];
  const totalStudied = exams.reduce((sum, e) => sum + Number(e.studied), 0);
  const totalChapters = exams.reduce((sum, e) => sum + Number(e.total), 0);
  const remainingChapters = Math.max(totalChapters - totalStudied, 0);
  const percentStudied = totalChapters > 0 ? Math.round((totalStudied / totalChapters) * 100) : 0;

  const examChartSummaryText = document.getElementById('examChartSummaryText');
  if (examChartSummaryText) {
    examChartSummaryText.textContent = `Studied: ${totalStudied} / ${totalChapters} Chapters (${percentStudied}%)`;
  }

  if (typeof Chart !== 'undefined') {
    new Chart(examCanvas, {
      type: 'doughnut',
      data: {
        labels: ['Chapters Studied', 'Remaining Chapters'],
        datasets: [{
          data: totalChapters > 0 ? [totalStudied, remainingChapters] : [0, 1],
          backgroundColor: ['#6F4E37', '#E8DFD5'],
          borderColor: '#FFFDF9',
          borderWidth: 3
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '65%',
        plugins: {
          legend: {
            position: 'bottom'
          }
        }
      }
    });
  }
}