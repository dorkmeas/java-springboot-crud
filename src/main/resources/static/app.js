const API = '/api/students';
const form = document.querySelector('#studentForm');
const modal = document.querySelector('#studentModal');
const tableBody = document.querySelector('#studentTableBody');
const searchInput = document.querySelector('#searchInput');
const formError = document.querySelector('#formError');
const saveButton = document.querySelector('#saveButton');
const toast = document.querySelector('#toast');
let students = [];
let editingId = null;
let toastTimer;

async function apiRequest(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) }
  });
  if (response.status === 204) return null;
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const fieldMessages = data.fields ? Object.values(data.fields).join(' ') : '';
    throw new Error(fieldMessages || data.message || 'Something went wrong. Please try again.');
  }
  return data;
}

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char]);
}

function initials(name) {
  return String(name || '?').trim().split(/\s+/).slice(0, 2).map(part => part[0]?.toUpperCase() || '').join('');
}

function renderStudents() {
  const query = searchInput.value.trim().toLowerCase();
  const filtered = students.filter(student =>
    [student.studentCode, student.fullName, student.email, student.major, student.gender]
      .some(value => String(value).toLowerCase().includes(query))
  );
  document.querySelector('#totalStudents').textContent = students.length;
  document.querySelector('#maleStudents').textContent = students.filter(s => s.gender.toLowerCase() === 'male').length;
  document.querySelector('#femaleStudents').textContent = students.filter(s => s.gender.toLowerCase() === 'female').length;
  document.querySelector('#navCount').textContent = students.length;
  document.querySelector('#resultCount').textContent = `${filtered.length} ${filtered.length === 1 ? 'student' : 'students'}`;

  if (!filtered.length) {
    tableBody.innerHTML = `<tr><td colspan="7" class="table-message">${query ? 'No students match your search.' : 'No students yet. Add your first student to get started.'}</td></tr>`;
    return;
  }

  tableBody.innerHTML = filtered.map(student => `
    <tr>
      <td><div class="student-cell"><span class="student-avatar">${escapeHtml(initials(student.fullName))}</span><div><div class="student-name">${escapeHtml(student.fullName)}</div><div class="student-email">${escapeHtml(student.email)}</div></div></div></td>
      <td><span class="code-pill">${escapeHtml(student.studentCode)}</span></td>
      <td>${escapeHtml(student.major)}</td>
      <td>Year ${escapeHtml(student.yearLevel)}</td>
      <td><span class="gender-pill ${student.gender.toLowerCase() === 'female' ? 'female' : ''}">${escapeHtml(student.gender)}</span></td>
      <td>${escapeHtml(student.email)}</td>
      <td><div class="action-group"><button class="action-button" type="button" data-action="edit" data-id="${student.id}" aria-label="Edit ${escapeHtml(student.fullName)}" title="Edit">✎</button><button class="action-button delete" type="button" data-action="delete" data-id="${student.id}" aria-label="Delete ${escapeHtml(student.fullName)}" title="Delete">⌫</button></div></td>
    </tr>`).join('');
}

async function loadStudents() {
  tableBody.innerHTML = '<tr><td colspan="7" class="table-message">Loading students...</td></tr>';
  try {
    students = await apiRequest(API);
    renderStudents();
  } catch (error) {
    tableBody.innerHTML = `<tr><td colspan="7" class="table-message">${escapeHtml(error.message)}</td></tr>`;
    showToast('Could not load students. Check your database connection.');
  }
}

function openModal(student = null) {
  editingId = student?.id ?? null;
  form.reset();
  formError.textContent = '';
  document.querySelector('#modalTitle').textContent = student ? 'Edit student' : 'Add student';
  saveButton.textContent = student ? 'Update student' : 'Save student';
  if (student) {
    for (const [key, value] of Object.entries(student)) {
      if (form.elements[key]) form.elements[key].value = value;
    }
  }
  modal.hidden = false;
  document.body.style.overflow = 'hidden';
  form.elements.studentCode.focus();
}

function closeModal() {
  modal.hidden = true;
  document.body.style.overflow = '';
  editingId = null;
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2800);
}

document.querySelector('#addStudentButton').addEventListener('click', () => openModal());
document.querySelector('#closeModalButton').addEventListener('click', closeModal);
document.querySelector('#cancelModalButton').addEventListener('click', closeModal);
modal.addEventListener('click', event => { if (event.target === modal) closeModal(); });
document.addEventListener('keydown', event => { if (event.key === 'Escape' && !modal.hidden) closeModal(); });
searchInput.addEventListener('input', renderStudents);

form.addEventListener('submit', async event => {
  event.preventDefault();
  if (!form.reportValidity()) return;
  const isEditing = editingId !== null;
  const currentId = editingId;
  const data = Object.fromEntries(new FormData(form).entries());
  data.yearLevel = Number(data.yearLevel);
  saveButton.disabled = true;
  saveButton.textContent = editingId ? 'Updating...' : 'Saving...';
  formError.textContent = '';
  try {
    await apiRequest(isEditing ? `${API}/${currentId}` : API, {
      method: isEditing ? 'PUT' : 'POST',
      body: JSON.stringify(data)
    });
    closeModal();
    await loadStudents();
    showToast(isEditing ? 'Student updated successfully.' : 'Student added successfully.');
  } catch (error) {
    formError.textContent = error.message;
  } finally {
    saveButton.disabled = false;
    saveButton.textContent = isEditing ? 'Update student' : 'Save student';
  }
});

tableBody.addEventListener('click', async event => {
  const button = event.target.closest('button[data-action]');
  if (!button) return;
  const student = students.find(item => item.id === Number(button.dataset.id));
  if (!student) return;
  if (button.dataset.action === 'edit') {
    openModal(student);
    return;
  }
  if (button.dataset.action === 'delete' && confirm(`Delete ${student.fullName}? This action cannot be undone.`)) {
    button.disabled = true;
    try {
      await apiRequest(`${API}/${student.id}`, { method: 'DELETE' });
      await loadStudents();
      showToast('Student deleted successfully.');
    } catch (error) {
      showToast(error.message);
      button.disabled = false;
    }
  }
});

loadStudents();
