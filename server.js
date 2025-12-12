const express = require('express');
const fs = require('fs');
const path = require('path');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, 'data.json');

if (!fs.existsSync(DATA_FILE)) {
  fs.writeFileSync(DATA_FILE, JSON.stringify([]));
}

function readData() {
  try {
    const raw = fs.readFileSync(DATA_FILE, 'utf8');
    return JSON.parse(raw || '[]');
  } catch (err) {
    console.error('Error reading data file:', err);
    return [];
  }
}

function writeData(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

function generateId() {
  return Date.now() + Math.floor(Math.random() * 1000);
}

app.get('/', (req, res) => res.send('Student Notes API is running'));

app.get('/notes', (req, res) => {
  const notes = readData();
  const { category, completed } = req.query;
  let out = notes;
  if (category) out = out.filter(n => n.category === category);
  if (completed !== undefined) {
    const c = completed === 'true';
    out = out.filter(n => Boolean(n.completed) === c);
  }
  res.json(out);
});

app.get('/notes/:id', (req, res) => {
  const id = Number(req.params.id);
  const notes = readData();
  const note = notes.find(n => n.id === id);
  if (!note) return res.status(404).json({ error: 'Not found' });
  res.json(note);
});

app.post('/notes', (req, res) => {
  const { title, content, category, reminderAt, completed } = req.body;
  if (!title) return res.status(400).json({ error: 'Title required' });

  const notes = readData();
  const newNote = {
    id: generateId(),
    title,
    content: content || '',
    category: category || 'General',
    reminderAt: reminderAt || null,
    completed: !!completed,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  notes.push(newNote);
  writeData(notes);
  res.status(201).json(newNote);
});

app.put('/notes/:id', (req, res) => {
  const id = Number(req.params.id);
  const notes = readData();
  const idx = notes.findIndex(n => n.id === id);
  if (idx === -1) return res.status(404).json({ error: 'Not found' });

  const existing = notes[idx];
  const updated = {
    ...existing,
    ...req.body,
    id: existing.id,
    updatedAt: new Date().toISOString()
  };
  notes[idx] = updated;
  writeData(notes);
  res.json(updated);
});

app.delete('/notes/:id', (req, res) => {
  const id = Number(req.params.id);
  const notes = readData();
  const filtered = notes.filter(n => n.id !== id);
  if (filtered.length === notes.length) return res.status(404).json({ error: 'Not found' });
  writeData(filtered);
  res.json({ deleted: id });
});

app.get('/health', (req, res) => res.json({ status: 'ok' }));

app.listen(PORT, () => console.log(`Server listening on port ${PORT}`));
