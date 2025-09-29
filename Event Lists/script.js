(function() {
  const LS_KEY = 'eventlitez_events';
  let events = load();

  const form = document.getElementById('createEvent');
  const eventsContainer = document.getElementById('eventsContainer');
  const countChip = document.getElementById('countChip');
  const searchInput = document.getElementById('search');
  const filter = document.getElementById('filter');
  const sortSel = document.getElementById('sort');
  const clearFormBtn = document.getElementById('clearForm');
  const clearAllBtn = document.getElementById('clearAll');
  const toggleThemeBtn = document.getElementById('toggleThemeBtn');
  const exportBtn = document.getElementById('exportBtn');

  const modalBackdrop = document.getElementById('modalBackdrop');
  const editForm = document.getElementById('editForm');
  const closeModalBtn = document.getElementById('closeModal');

  const uid = () => Math.random().toString(36).slice(2, 9);
  const todayISO = () => new Date().toISOString().split('T')[0];

  if (!events.length) {
    events = [
      { id: uid(), title: 'Sample Event', date: todayISO(), time: '10:00', location: 'Online', desc: 'Welcome to EventLitez!' }
    ];
    save();
  }

  render();

  form.addEventListener('submit', e => {
    e.preventDefault();
    const data = new FormData(form);
    const ev = {
      id: uid(),
      title: data.get('title'),
      date: data.get('date'),
      time: data.get('time'),
      location: data.get('location'),
      desc: data.get('desc')
    };
    events.push(ev);
    save();
    render();
    form.reset();
  });

  clearFormBtn.addEventListener('click', () => form.reset());

  clearAllBtn.addEventListener('click', () => {
    if (confirm('Delete all events?')) {
      events = [];
      save();
      render();
    }
  });

  [searchInput, filter, sortSel].forEach(el => el.addEventListener('input', render));

  exportBtn.addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(events, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'events.json';
    a.click();
    URL.revokeObjectURL(url);
  });

  toggleThemeBtn.addEventListener('click', () => {
    const t = document.documentElement.getAttribute('data-theme');
    document.documentElement.setAttribute('data-theme', t === 'dark' ? '' : 'dark');
  });

  editForm.addEventListener('submit', e => {
    e.preventDefault();
    const id = document.getElementById('editId').value;
    const idx = events.findIndex(ev => ev.id === id);
    if (idx > -1) {
      events[idx] = {
        id,
        title: document.getElementById('editTitle').value,
        date: document.getElementById('editDate').value,
        time: document.getElementById('editTime').value,
        location: document.getElementById('editLocation').value,
        desc: document.getElementById('editDesc').value
      };
      save();
      render();
      closeEditModal();
    }
  });

  closeModalBtn.addEventListener('click', closeEditModal);

  function render() {
    const q = searchInput.value.toLowerCase();
    let list = events.filter(ev => ev.title.toLowerCase().includes(q) || (ev.location || '').toLowerCase().includes(q));
    if (filter.value === 'upcoming') list = list.filter(ev => new Date(ev.date) >= new Date());
    if (filter.value === 'past') list = list.filter(ev => new Date(ev.date) < new Date());

    list.sort((a, b) => (sortSel.value === 'date_asc' ? new Date(a.date) - new Date(b.date) : new Date(b.date) - new Date(a.date)));

    countChip.textContent = `${events.length} events`;
    if (!list.length) {
      eventsContainer.innerHTML = `<p style="color:var(--muted);text-align:center">No events found</p>`;
      return;
    }
    const grid = document.createElement('div');
    grid.className = 'eventsGrid';
    list.forEach(ev => {
      const card = document.createElement('div');
      card.className = 'card';
      card.innerHTML = `
        <h3>${ev.title}</h3>
        <div class="meta">${ev.date} ${ev.time || ''} — ${ev.location || ''}</div>
        <div class="desc">${ev.desc || ''}</div>
        <div class="row" style="margin-top:8px; gap:6px">
          <button class="btn ghost small" onclick="openEdit('${ev.id}')">Edit</button>
          <button class="btn danger small" onclick="deleteEvent('${ev.id}')">Delete</button>
        </div>`;
      grid.appendChild(card);
    });
    eventsContainer.innerHTML = '';
    eventsContainer.appendChild(grid);
  }

  function openEdit(id) {
    const ev = events.find(e => e.id === id);
    if (!ev) return;
    document.getElementById('editId').value = ev.id;
    document.getElementById('editTitle').value = ev.title;
    document.getElementById('editDate').value = ev.date;
    document.getElementById('editTime').value = ev.time;
    document.getElementById('editLocation').value = ev.location;
    document.getElementById('editDesc').value = ev.desc;
    modalBackdrop.classList.add('show');
  }
  window.openEdit = openEdit;

  function closeEditModal() {
    modalBackdrop.classList.remove('show');
  }

  function deleteEvent(id) {
    if (confirm('Delete this event?')) {
      events = events.filter(e => e.id !== id);
      save();
      render();
    }
  }
  window.deleteEvent = deleteEvent;

  function save() { localStorage.setItem(LS_KEY, JSON.stringify(events)); }
  function load() { return JSON.parse(localStorage.getItem(LS_KEY) || '[]'); }
})();


// Ripple effect for buttons
document.querySelectorAll('.btn').forEach(btn => {
  btn.addEventListener('click', function(e) {
    const rect = this.getBoundingClientRect();
    this.style.setProperty('--x', `${e.clientX - rect.left - 50}px`);
    this.style.setProperty('--y', `${e.clientY - rect.top - 50}px`);
  });
});

// Example validation: shake empty required inputs
document.querySelector("form").addEventListener("submit", e => {
  const inputs = e.target.querySelectorAll("[required]");
  let valid = true;
  inputs.forEach(input => {
    if (!input.value.trim()) {
      input.classList.add("invalid");
      setTimeout(() => input.classList.remove("invalid"), 300);
      valid = false;
    }
  });
  if (!valid) e.preventDefault();
});
