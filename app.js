const form = document.getElementById('todoForm');
const liste = document.getElementById('liste');
const input = document.getElementById('item');
const taskCounter = document.getElementById('taskCounter');
const progressBar = document.getElementById('progressBar');
const emptyState = document.getElementById('emptyState');
const filterBtns = document.querySelectorAll('.filter-btn');
const clearDoneBtn = document.getElementById('clearDoneBtn');
const themeBtn = document.getElementById('themeBtn');
const modeBtn = document.getElementById('modeBtn');

let toutesLesTaches = JSON.parse(localStorage.getItem('todos')) || [];
let currentFilter = 'all';

// Palettes pour le thème adaptatif
const themes = [
    { a1: '#6366f1', a2: '#8b5cf6', glow: 'rgba(99, 102, 241, 0.45)' },
    { a1: '#06b6d4', a2: '#3b82f6', glow: 'rgba(6, 182, 212, 0.45)' },
    { a1: '#10b981', a2: '#059669', glow: 'rgba(16, 185, 129, 0.45)' },
    { a1: '#f59e0b', a2: '#ef4444', glow: 'rgba(245, 158, 11, 0.45)' },
    { a1: '#ec4899', a2: '#a855f7', glow: 'rgba(236, 72, 153, 0.45)' }
];
let themeIndex = 0;

themeBtn.addEventListener('click', () => {
    themeIndex = (themeIndex + 1) % themes.length;
    const t = themes[themeIndex];
    const root = document.documentElement.style;
    root.setProperty('--accent-1', t.a1);
    root.setProperty('--accent-2', t.a2);
    root.setProperty('--accent-glow', t.glow);
});

modeBtn.addEventListener('click', () => {
    document.body.classList.toggle('light-mode');
    const isLight = document.body.classList.contains('light-mode');
    modeBtn.textContent = isLight ? '☀️' : '🌙';
});

function saveTodos() {
    localStorage.setItem('todos', JSON.stringify(toutesLesTaches));
}

function updateStats(bump = false) {
    const total = toutesLesTaches.length;
    const done = toutesLesTaches.filter(t => t.done).length;
    const pct = total === 0 ? 0 : Math.round((done / total) * 100);

    taskCounter.textContent = `${total} tâche${total > 1 ? 's' : ''} (${done} faite${done > 1 ? 's' : ''})`;
    progressBar.style.width = `${pct}%`;

    if (bump) {
        taskCounter.classList.add('bump');
        setTimeout(() => taskCounter.classList.remove('bump'), 250);
    }
}

function renderList() {
    liste.innerHTML = '';

    const filtered = toutesLesTaches.filter(t => {
        if (currentFilter === 'active') return !t.done;
        if (currentFilter === 'done') return t.done;
        return true;
    });

    emptyState.style.display = filtered.length === 0 ? 'block' : 'none';

    filtered.forEach(todo => {
        afficherListe(todo);
    });

    updateStats();
}

form.addEventListener('submit', event => {
    event.preventDefault();
    const text = input.value.trim();
    if (text !== '') {
        rajouterTache(text);
        input.value = '';
    }
});

function rajouterTache(text) {
    const todo = {
        text,
        id: Date.now(),
        done: false
    };
    toutesLesTaches.unshift(todo);
    saveTodos();
    renderList();
    updateStats(true);
}

function afficherListe(todo) {
    const item = document.createElement('li');
    item.setAttribute('data-key', todo.id);
    if (todo.done) item.classList.add('finDeTache');

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = todo.done;
    checkbox.addEventListener('change', () => tacheFaite(todo.id, item));

    const txt = document.createElement('span');
    txt.innerText = todo.text;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.setAttribute('aria-label', 'Supprimer la tâche');
    btn.innerHTML = `
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
        </svg>
    `;
    btn.addEventListener('click', () => supprimerTache(todo.id, item));

    item.appendChild(checkbox);
    item.appendChild(txt);
    item.appendChild(btn);
    liste.appendChild(item);
}

function tacheFaite(id, item) {
    const todo = toutesLesTaches.find(t => t.id === id);
    if (!todo) return;
    todo.done = !todo.done;
    item.classList.toggle('finDeTache');
    saveTodos();
    updateStats(true);
    if (currentFilter !== 'all') {
        setTimeout(renderList, 250);
    }
}

function supprimerTache(id, item) {
    item.classList.add('removing');
    setTimeout(() => {
        toutesLesTaches = toutesLesTaches.filter(t => t.id !== id);
        saveTodos();
        renderList();
        updateStats(true);
    }, 330);
}

filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentFilter = btn.dataset.filter;
        renderList();
    });
});

clearDoneBtn.addEventListener('click', () => {
    toutesLesTaches = toutesLesTaches.filter(t => !t.done);
    saveTodos();
    renderList();
    updateStats(true);
});

renderList();