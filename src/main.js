import './style.css';

const STORAGE_KEY = 'notepad-notes';

let notes = [];
let currentId = null;
let saveTimer = null;

// --- DOM refs ---
const noteList = document.getElementById('note-list');
const btnNew = document.getElementById('btn-new');
const editorEmpty = document.getElementById('editor-empty');
const editorActive = document.getElementById('editor-active');
const editor = document.getElementById('editor');
const noteTime = document.getElementById('note-time');

// --- Load from localStorage ---
function loadNotes() {
  const raw = localStorage.getItem(STORAGE_KEY);
  notes = raw ? JSON.parse(raw) : [];
}

function saveNotes() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
}

function getTitle(content) {
  const firstLine = content.trim().split('\n')[0];
  return firstLine || '无标题';
}

function formatDate(ts) {
  const d = new Date(ts);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

// --- Render sidebar ---
function renderSidebar() {
  if (notes.length === 0) {
    noteList.innerHTML = '<div class="note-empty">暂无笔记</div>';
    return;
  }
  noteList.innerHTML = notes
    .sort((a, b) => b.updatedAt - a.updatedAt)
    .map((n) => {
      const activeClass = n.id === currentId ? ' active' : '';
      return `
        <div class="note-item${activeClass}" data-id="${n.id}">
          <div class="note-info">
            <div class="note-title">${escapeHtml(n.title)}</div>
            ${n.noteTime ? `<div class="note-time-label">${n.noteTime.replace('T', ' ')}</div>` : ''}
            <div class="note-date">${formatDate(n.updatedAt)}</div>
          </div>
          <button class="btn-delete" data-id="${n.id}" title="删除">×</button>
        </div>
      `;
    })
    .join('');
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

// --- Show editor ---
function showEditor(noteId) {
  currentId = noteId;
  const note = notes.find((n) => n.id === noteId);
  if (!note) return;
  editor.value = note.content;
  noteTime.value = note.noteTime || '';
  editorEmpty.style.display = 'none';
  editorActive.style.display = '';
  editor.focus();
  renderSidebar();
}

function showEmpty() {
  currentId = null;
  editor.value = '';
  editorEmpty.style.display = '';
  editorActive.style.display = 'none';
  renderSidebar();
}

// --- Auto-save ---
function scheduleSave() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    if (currentId === null) return;
    const note = notes.find((n) => n.id === currentId);
    if (!note) return;
    const content = editor.value;
    note.content = content;
    note.title = getTitle(content);
    note.updatedAt = Date.now();
    note.noteTime = noteTime.value;
    saveNotes();
    renderSidebar();
  }, 400);
}

// --- New note ---
function createNote() {
  const now = Date.now();
  const note = {
    id: now,
    title: '无标题',
    content: '',
    noteTime: '',
    createdAt: now,
    updatedAt: now,
  };
  notes.push(note);
  saveNotes();
  showEditor(note.id);
}

// --- Delete note ---
function deleteNote(noteId) {
  notes = notes.filter((n) => n.id !== noteId);
  saveNotes();
  if (currentId === noteId) {
    showEmpty();
  } else {
    renderSidebar();
  }
}

// --- Event handlers ---
btnNew.addEventListener('click', createNote);

editor.addEventListener('input', scheduleSave);
noteTime.addEventListener('change', scheduleSave);

noteList.addEventListener('click', (e) => {
  const item = e.target.closest('.note-item');
  if (!item) return;

  const noteId = Number(item.dataset.id);
  const delBtn = e.target.closest('.btn-delete');

  if (delBtn) {
    e.stopPropagation();
    if (confirm('确定删除这篇笔记？')) {
      deleteNote(noteId);
    }
    return;
  }

  // Select the note
  if (currentId === noteId) return;
  showEditor(noteId);
});

// --- Keyboard shortcuts ---
document.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key === 'n') {
    e.preventDefault();
    createNote();
  }
});

// --- Init ---
loadNotes();
renderSidebar();
if (notes.length === 0) {
  showEmpty();
} else {
  showEditor(notes.sort((a, b) => b.updatedAt - a.updatedAt)[0].id);
}
