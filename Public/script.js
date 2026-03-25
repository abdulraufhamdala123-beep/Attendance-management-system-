const studentListDiv = document.getElementById('student-list');
const historyTableBody = document.querySelector('#history-table tbody');

async function loadStudents() {
  const res = await fetch('/students');
  const students = await res.json();
  studentListDiv.innerHTML = '';
  students.forEach(student => {
    const div = document.createElement('div');
    div.innerHTML = `
      <input type="checkbox" id="att-${student.id}" value="${student.id}">
      <label>${student.name} (${student.id})</label>
    `;
    studentListDiv.appendChild(div);
  });
  renderHistory();
}

async function addStudent() {
  const name = document.getElementById('student-name').value;
  const id = document.getElementById('student-id').value;
  if (!name || !id) return alert('Fill both fields');
  await fetch('/students', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, id })
  });
  document.getElementById('student-name').value = '';
  document.getElementById('student-id').value = '';
  loadStudents();
}

async function submitAttendance() {
  const date = document.getElementById('attendance-date').value;
  if (!date) return alert('Select a date');
  const checkboxes = document.querySelectorAll('#student-list input[type="checkbox"]');
  for (let cb of checkboxes) {
    await fetch('/attendance', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        studentId: cb.value,
        date,
        status: cb.checked ? 'Present' : 'Absent'
      })
    });
    cb.checked = false;
  }
  alert('Attendance recorded');
  renderHistory();
}

async function renderHistory() {
  const searchName = document.getElementById('search-name').value.toLowerCase();
  const filterDate = document.getElementById('filter-date').value;
  let url = '/attendance';
  if (filterDate) url += `?date=${filterDate}`;
  const res = await fetch(url);
  let records = await res.json();
  if (searchName) {
    records = records.filter(r => r.name.toLowerCase().includes(searchName));
  }
  historyTableBody.innerHTML = '';
  records.forEach(r => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${r.date}</td>
      <td>${r.studentId}</td>
      <td>${r.name}</td>
      <td>${r.status}</td>
    `;
    historyTableBody.appendChild(row);
  });
}

loadStudents();