const API_BASE = 'https://student-notes-backend.onrender.com';


async function fetchNotes() {
  const category = document.getElementById('filterCategory').value;
  const completed = document.getElementById('filterCompleted').value;
  const params = new URLSearchParams();
  if (category) params.set('category', category);
  if (completed) params.set('completed', completed);
  const res = await fetch(`${API_BASE}/notes?${params.toString()}`);
  return res.json();
}

async function loadNotes() {
  const notes = await fetchNotes();
  const container = document.getElementById('notesList');
  if (!notes.length) {
    container.innerHTML = '<div class="note">No notes yet</div>';
    return;
  }
  container.innerHTML = notes.map(note => {
    const cls = note.completed ? 'note completed' : 'note';
    const rem = note.reminderAt ? `<div><strong>Reminder:</strong> ${new Date(note.reminderAt).toLocaleString()}</div>` : '';
    return `
      <div class="${cls}">
        <h3>${escapeHtml(note.title)}</h3>
        <small>${escapeHtml(note.category)} • ${new Date(note.createdAt).toLocaleString()}</small>
        <p>${escapeHtml(note.content)}</p>
        ${rem}
        <div class="actions">
          <button class="action-btn" onclick="editNote(${note.id})">Edit</button>
          <button class="action-btn" onclick="deleteNote(${note.id})">Delete</button>
          <button class="action-btn primary" onclick="toggleComplete(${note.id}, ${note.completed})">${note.completed ? 'Mark Active' : 'Mark Done'}</button>
        </div>
      </div>
    `;
  }).join('');
}

function escapeHtml(unsafe) {
  if (!unsafe) return '';
  return unsafe.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('\"','&quot;').replaceAll("'","&#039;");
}

async function addNote() {
  const title = document.getElementById('title').value.trim();
  const category = document.getElementById('category').value.trim() || 'General';
  const content = document.getElementById('content').value.trim();
  const reminder = document.getElementById('reminder').value || null;
  if (!title) return alert('Title required');
  const body = { title, category, content, reminderAt: reminder };
  await fetch(`${API_BASE}/notes`, { method: 'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(body) });
  clearForm();
  loadNotes();
}

function clearForm() {
  document.getElementById('title').value='';
  document.getElementById('category').value='';
  document.getElementById('content').value='';
  document.getElementById('reminder').value='';
}

async function deleteNote(id) {
  if(!confirm('Delete this note?')) return;
  await fetch(`${API_BASE}/notes/${id}`, {method:'DELETE'});
  loadNotes();
}

async function toggleComplete(id, current) {
  await fetch(`${API_BASE}/notes/${id}`, {method:'PUT', headers:{'Content-Type':'application/json'}, body:JSON.stringify({completed:!current})});
  loadNotes();
}

async function editNote(id){
  const res = await fetch(`${API_BASE}/notes/${id}`);
  if(!res.ok) return alert('Failed to load note');
  const note = await res.json();
  const title = prompt('Edit title', note.title); if(title===null) return;
  const content = prompt('Edit content', note.content); if(content===null) return;
  const category = prompt('Edit category', note.category||'General'); if(category===null) return;
  await fetch(`${API_BASE}/notes/${id}`, {method:'PUT', headers:{'Content-Type':'application/json'}, body:JSON.stringify({title,content,category})});
  loadNotes();
}

document.getElementById('saveBtn').addEventListener('click', addNote);
document.getElementById('refresh').addEventListener('click', loadNotes);
document.getElementById('filterCategory').addEventListener('change', loadNotes);
document.getElementById('filterCompleted').addEventListener('change', loadNotes);

loadNotes();
