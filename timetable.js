let editingClassId = null;
const classColors = ['#0d9488', '#10b981', '#0f766e', '#059669', '#2dd4bf', '#34d399', '#042f2e', '#84cc16'];

document.addEventListener('DOMContentLoaded', () => {
    Auth.checkAuth();
    Components.initPage('timetable.html');
    loadTimetable();
    loadTimetableGrid();
    checkForEdit();

    document.getElementById('startTime')?.addEventListener('change', calculateDuration);
    document.getElementById('endTime')?.addEventListener('change', calculateDuration);

    document.getElementById('addClassForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const selectedDays = Array.from(document.querySelectorAll('.day-chip.selected')).map(c => c.dataset.day);
        if (selectedDays.length !== 2) { alert('Select exactly 2 days.'); return; }

        const classData = {
            className: document.getElementById('className').value.trim(),
            batch: document.getElementById('batchName').value.trim(),
            days: selectedDays,
            startTime: document.getElementById('startTime').value,
            endTime: document.getElementById('endTime').value,
            room: document.getElementById('room').value.trim(),
            capacity: parseInt(document.getElementById('capacity').value),
            trainerName: document.getElementById('trainerName')?.value || 'Current Trainer',
            enrolled: 0,
            status: 'active'
        };

        if (timeToMinutes(classData.endTime) <= timeToMinutes(classData.startTime)) {
            alert('End time must be after start time.'); return;
        }

        const conflict = hasTimeConflict(classData, DataService.getClasses());
        if (conflict) {
            alert(`Time conflict with "${conflict.className}" on ${conflict.days.join(', ')} (${conflict.startTime}-${conflict.endTime}).`);
            return;
        }

        if (editingClassId) {
            classData.id = editingClassId;
            DataService.updateClass(classData);
            alert('Class updated!');
        } else {
            DataService.saveClass(classData);
            alert('Class added!');
        }
        closeAddClassModal();
        loadTimetable();
        loadTimetableGrid();
    });
});

function checkForEdit() {
    const params = new URLSearchParams(window.location.search);
    const editId = params.get('edit');
    if (editId) editClass(parseInt(editId));
}

function loadTimetable() {
    const classes = DataService.getClasses();
    const students = DataService.getStudents();
    const tbody = document.getElementById('classList');
    if (!tbody) return;

    if (classes.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" class="p-8 text-center text-gray-500 dark:text-gray-400">No classes yet. Click "Add New Class" to get started.</td></tr>';
        return;
    }

    tbody.innerHTML = classes.map((c, idx) => {
        const enrolledCount = students.filter(s => s.classId === c.id && s.status === 'active').length;
        const isFull = enrolledCount >= c.capacity;
        return `
            <tr class="border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors ${idx % 2 === 0 ? '' : 'bg-gray-50/50 dark:bg-gray-800/50'}">
                <td class="p-3 font-medium text-gray-800 dark:text-white">${c.className}</td>
                <td class="p-3 text-sm"><span class="badge badge-teal">${c.batch}</span></td>
                <td class="p-3 text-sm text-gray-600 dark:text-gray-400">${c.days.join(', ')}</td>
                <td class="p-3 text-sm text-gray-600 dark:text-gray-400">${c.startTime} - ${c.endTime}</td>
                <td class="p-3 text-sm text-gray-600 dark:text-gray-400">${c.room}</td>
                <td class="p-3 text-sm">${c.capacity}</td>
                <td class="p-3 text-sm">
                    <span class="${isFull ? 'badge badge-red' : 'badge badge-green'}">${enrolledCount}/${c.capacity}</span>
                </td>
                <td class="p-3">
                    <div class="flex gap-2">
                        <button onclick="editClass(${c.id})" class="w-8 h-8 rounded-lg bg-teal-50 dark:bg-teal-900/30 text-teal-600 dark:text-teal-400 flex items-center justify-center hover:bg-teal-100 transition-colors"><i class="fas fa-edit text-xs"></i></button>
                        <button onclick="deleteClass(${c.id})" class="w-8 h-8 rounded-lg bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 flex items-center justify-center hover:bg-red-100 transition-colors"><i class="fas fa-trash text-xs"></i></button>
                    </div>
                </td>
            </tr>
        `;
    }).join('');
}

function loadTimetableGrid() {
    const classes = DataService.getClasses();
    const tbody = document.getElementById('timetableGrid');
    if (!tbody) return;
    tbody.innerHTML = '';

    const startHour = 8, endHour = 18;
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

    for (let hour = startHour; hour < endHour; hour++) {
        const tr = document.createElement('tr');
        const timeLabel = `${String(hour).padStart(2, '0')}:00-${String(hour + 1).padStart(2, '0')}:00`;
        tr.innerHTML = `<td class="p-1 text-[10px] sm:text-xs font-medium text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700">${timeLabel}</td>`;

        days.forEach(day => {
            const td = document.createElement('td');
            td.className = 'border border-gray-200 dark:border-gray-700 p-1 align-top';

            classes.forEach((cls, index) => {
                if (!cls.days.includes(day)) return;
                const clsStart = parseInt(cls.startTime.split(':')[0], 10);
                const clsEnd = parseInt(cls.endTime.split(':')[0], 10);
                if (hour === clsStart) {
                    const color = classColors[index % classColors.length];
                    const span = clsEnd - clsStart;
                    const block = document.createElement('div');
                    block.className = 'timetable-cell rounded-lg text-white mb-1 cursor-pointer';
                    block.style.backgroundColor = color;
                    block.style.minHeight = (span * 48 - 8) + 'px';
                    block.innerHTML = `<div class="text-xs font-bold">${cls.className}</div><div class="text-[10px] opacity-80">${cls.batch}</div><div class="text-[10px] opacity-70">${cls.startTime}-${cls.endTime}</div>`;
                    block.onclick = () => editClass(cls.id);
                    td.appendChild(block);
                }
            });
            tr.appendChild(td);
        });
        tbody.appendChild(tr);
    }
}

function openAddClassModal() {
    editingClassId = null;
    document.getElementById('addClassForm')?.reset();
    document.getElementById('modalTitle').textContent = 'Add New Class';
    document.getElementById('durationDisplay').textContent = '';
    document.querySelectorAll('.day-chip').forEach(c => c.classList.remove('selected'));
    Components.showModal('addClassModal');
}

function closeAddClassModal() {
    Components.hideModal('addClassModal');
    editingClassId = null;
}

function toggleDay(chip) {
    if (chip.classList.contains('selected')) {
        chip.classList.remove('selected');
    } else {
        if (document.querySelectorAll('.day-chip.selected').length >= 2) {
            alert('Select exactly 2 days per class.');
            return;
        }
        chip.classList.add('selected');
    }
}

function calculateDuration() {
    const start = document.getElementById('startTime')?.value;
    const end = document.getElementById('endTime')?.value;
    const display = document.getElementById('durationDisplay');
    if (!start || !end || !display) return;

    const diff = (parseInt(end.split(':')[0]) * 60 + parseInt(end.split(':')[1])) - (parseInt(start.split(':')[0]) * 60 + parseInt(start.split(':')[1]));
    if (diff > 0) {
        display.textContent = `${diff / 60} hour(s)`;
        display.className = 'text-sm text-teal-600 dark:text-teal-400 mt-2';
    } else {
        display.textContent = 'End time must be after start time.';
        display.className = 'text-sm text-red-500 mt-2';
    }
}

function timeToMinutes(t) { const p = t.split(':'); return parseInt(p[0]) * 60 + parseInt(p[1]); }

function hasTimeConflict(newClass, existing) {
    const newStart = timeToMinutes(newClass.startTime);
    const newEnd = timeToMinutes(newClass.endTime);
    for (const cls of existing) {
        if (newClass.id && cls.id === newClass.id) continue;
        if (!newClass.days.some(d => cls.days.includes(d))) continue;
        if (newStart < timeToMinutes(cls.endTime) && newEnd > timeToMinutes(cls.startTime)) return cls;
    }
    return null;
}

function editClass(id) {
    const cls = DataService.getClasses().find(c => c.id === id);
    if (!cls) return;
    editingClassId = id;

    document.getElementById('modalTitle').textContent = 'Edit Class';
    document.getElementById('className').value = cls.className;
    document.getElementById('batchName').value = cls.batch;
    document.getElementById('startTime').value = cls.startTime;
    document.getElementById('endTime').value = cls.endTime;
    document.getElementById('room').value = cls.room;
    document.getElementById('capacity').value = cls.capacity;

    document.querySelectorAll('.day-chip').forEach(c => c.classList.remove('selected'));
    document.querySelectorAll('.day-chip').forEach(c => {
        if (cls.days.includes(c.dataset.day)) c.classList.add('selected');
    });

    calculateDuration();
    Components.showModal('addClassModal');
}

function deleteClass(id) {
    Components.confirmDialog('Delete Class', 'Are you sure? All enrolled students will be deactivated.', () => {
        DataService.deleteClass(id);
        loadTimetable();
        loadTimetableGrid();
    });
}
