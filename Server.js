const express = require('express');
const fs = require('fs');
const bodyParser = require('body-parser');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(bodyParser.json());
app.use(express.static('public'));

const DB_FILE = './database.json';

function readDB() {
  return JSON.parse(fs.readFileSync(DB_FILE));
}

function writeDB(data) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
}

// Get all students
app.get('/students', (req, res) => {
  const db = readDB();
  res.json(db.students);
});

// Add new student
app.post('/students', (req, res) => {
  const db = readDB();
  const { name, id } = req.body;
  if (!name || !id) return res.status(400).json({ error: "Name and ID required" });
  db.students.push({ name, id });
  writeDB(db);
  res.json({ success: true });
});

// Record attendance
app.post('/attendance', (req, res) => {
  const db = readDB();
  const { studentId, date, status } = req.body;
  if (!studentId || !date || !status) return res.status(400).json({ error: "Incomplete data" });
  db.attendance.push({ studentId, date, status });
  writeDB(db);
  res.json({ success: true });
});

// Get attendance (all or by date)
app.get('/attendance', (req, res) => {
  const db = readDB();
  const { date } = req.query;
  let records = db.attendance.map(a => {
    const student = db.students.find(s => s.id === a.studentId);
    return { ...a, name: student ? student.name : "Unknown" };
  });
  if (date) records = records.filter(r => r.date === date);
  res.json(records);
});

app.listen(3000, () => console.log('Server running on http://localhost:3000'));