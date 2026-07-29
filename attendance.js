let selectedClassId = null;
let currentDate = new Date().toISOString().split('T')[0];
let attendanceState = {};

document.addEventListener('DOMContentLoaded', () => {
    Auth.checkAuth();
    Components.initPage('attendance.html');
    loadAttendanceClasses();

    const dateInput = document.getElementById('attendanceDate');
    if (dateInput) {
        dateInput.value = currentDate;
        dateInput.addEventListener('change', function () {
            currentDate = this.value;
            updateSelectedDate();
        });
    }
});

function loadAttendanceClasses() {
    const classes = DataService.getClasses();
    const students = DataService.getStudents();
    const container = document.getElementById('attendanceClasses');
    const noClassEl = document.getElementById('noClassState');

    if (classes.length === 0) {
        container?.classList.add('hidden');
        noClassEl?.classList.remove('hidden');
        return;
    }
    container?.classList.remove('hidden');
    noClassEl?.classList.add('hidden');

    container.innerHTML = classes.map(c => {
        const enrolledCount = students.filter(s => s.classId === c.id && s.status === 'active').length;
        return `
            <div class="card p-6 hover:shadow-xl transition-all duration-300 cursor-pointer group" onclick="selectClass(${c.id})">
                <div class="flex items-start justify-between mb-4">
                    <div>
                        <h3 class="text-lg font-bold text-gray-800 dark:text-white group-hover:text-teal-600 dark:group-hover:text-teal-400 transition-colors">${c.className}</h3>
                        <p class="text-sm text-gray-500 dark:text-gray-400">${c.batch}</p>
                    </div>
                    <div class="flex flex-wrap gap-1">
                        ${c.days.map(d => `<span class="badge badge-teal text-xs">${d.substring(0, 3)}</span>`).join('')}
                    </div>
                </div>
                <div class="space-y-2 text-sm text-gray-600 dark:text-gray-400 mb-4">
                    <p><i class="far fa-clock mr-2 text-teal-500"></i>${c.startTime} - ${c.endTime}</p>
                    <p><i class="fas fa-map-marker-alt mr-2 text-teal-500"></i>${c.room}</p>
                    <p><i class="fas fa-users mr-2 text-teal-500"></i>${enrolledCount} students enrolled</p>
                </div>
                <button class="w-full btn-primary text-sm py-2.5 rounded-xl">
                    <i class="fas fa-clipboard-check mr-2"></i>Mark Attendance
                </button>
            </div>
        `;
    }).join('');
}

function selectClass(classId) {
    selectedClassId = classId;
    const cls = DataService.getClasses().find(c => c.id === classId);

    document.getElementById('classSelectionView')?.classList.add('hidden');
    document.getElementById('historyView')?.classList.add('hidden');
    document.getElementById('attendanceView')?.classList.remove('hidden');

    document.getElementById('selectedClassInfo').textContent = `${cls.className} - ${cls.batch}`;
    updateSelectedDate();

    attendanceState = {};
    const existing = DataService.getAttendanceByClass(classId);
    existing.forEach(rec => {
        if (rec.date === currentDate && rec.attendance) {
            rec.attendance.forEach(a => { attendanceState[a.studentId] = a.status; });
        }
    });

    loadStudentRoster();
}

function backToClassSelection() {
    selectedClassId = null;
    attendanceState = {};
    document.getElementById('attendanceView')?.classList.add('hidden');
    document.getElementById('historyView')?.classList.add('hidden');
    document.getElementById('classSelectionView')?.classList.remove('hidden');
    loadAttendanceClasses();
}

function updateSelectedDate() {
    const el = document.getElementById('selectedDate');
    if (el) {
        const d = new Date(currentDate + 'T12:00:00');
        el.textContent = d.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    }
}

function loadStudentRoster() {
    const students = DataService.getStudentsByClass(selectedClassId);
    const container = document.getElementById('studentRoster');
    const noStudents = document.getElementById('noStudentsState');

    if (students.length === 0) {
        container?.classList.add('hidden');
        noStudents?.classList.remove('hidden');
        updateSummary();
        return;
    }
    container?.classList.remove('hidden');
    noStudents?.classList.add('hidden');

    container.innerHTML = students.map(s => {
        const currentStatus = attendanceState[s.id] || '';
        return `
            <div class="flex items-center justify-between p-4 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors border-b border-gray-100 dark:border-gray-700 last:border-0" data-student-id="${s.id}">
                <div class="flex items-center gap-3">
                    <div class="w-10 h-10 bg-gradient-to-br from-teal-400 via-emerald-500 to-teal-600 rounded-full flex items-center justify-center text-white font-bold text-sm">${s.fullName.charAt(0)}</div>
                    <div>
                        <p class="font-semibold text-gray-800 dark:text-white text-sm">${s.fullName}</p>
                        <p class="text-xs text-gray-500 dark:text-gray-400">${s.regNumber}</p>
                    </div>
                </div>
                <div class="flex gap-2">
                    <button onclick="markAttendance(${s.id}, 'P')" class="att-toggle present ${currentStatus === 'P' ? 'active' : ''}">P</button>
                    <button onclick="markAttendance(${s.id}, 'A')" class="att-toggle absent ${currentStatus === 'A' ? 'active' : ''}">A</button>
                    <button onclick="markAttendance(${s.id}, 'L')" class="att-toggle leave ${currentStatus === 'L' ? 'active' : ''}">L</button>
                </div>
            </div>
        `;
    }).join('');
    updateSummary();
}

function markAttendance(studentId, status) {
    attendanceState[studentId] = status;
    const row = document.querySelector(`[data-student-id="${studentId}"]`);
    if (row) {
        row.querySelectorAll('.att-toggle').forEach(btn => btn.classList.remove('active'));
        const targetBtn = row.querySelector(`.att-toggle.${status === 'P' ? 'present' : status === 'A' ? 'absent' : 'leave'}`);
        if (targetBtn) targetBtn.classList.add('active');
    }
    updateSummary();
}

function markAll(status) {
    const students = DataService.getStudentsByClass(selectedClassId);
    students.forEach(s => markAttendance(s.id, status));
}

function updateSummary() {
    let present = 0, absent = 0, leave = 0;
    Object.values(attendanceState).forEach(status => {
        if (status === 'P') present++;
        else if (status === 'A') absent++;
        else if (status === 'L') leave++;
    });
    const total = present + absent + leave;
    const percentage = total > 0 ? Math.round((present / (present + absent)) * 100) : 0;

    const countEl = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
    countEl('countPresent', present);
    countEl('countAbsent', absent);
    countEl('countLeave', leave);
    countEl('attendancePercentage', percentage + '%');
}

function saveAttendance() {
    const rows = document.querySelectorAll('[data-student-id]');
    if (rows.length === 0) { alert('No students to mark attendance for!'); return; }

    const attendance = Array.from(rows).map(row => ({
        studentId: parseInt(row.dataset.studentId),
        status: attendanceState[parseInt(row.dataset.studentId)] || 'A'
    }));

    DataService.saveAttendance({ classId: selectedClassId, date: currentDate, attendance });
    alert('Attendance saved successfully!');
    backToClassSelection();
}

function showHistoryView() {
    document.getElementById('attendanceView')?.classList.add('hidden');
    document.getElementById('classSelectionView')?.classList.add('hidden');
    document.getElementById('historyView')?.classList.remove('hidden');
    loadAttendanceHistory();
}

function showMarkView() {
    document.getElementById('historyView')?.classList.add('hidden');
    if (selectedClassId) {
        document.getElementById('classSelectionView')?.classList.add('hidden');
        document.getElementById('attendanceView')?.classList.remove('hidden');
    } else {
        document.getElementById('classSelectionView')?.classList.remove('hidden');
        document.getElementById('attendanceView')?.classList.add('hidden');
    }
}

function loadAttendanceHistory() {
    const startDate = document.getElementById('historyStartDate')?.value;
    const endDate = document.getElementById('historyEndDate')?.value;
    if (!startDate || !endDate) return;

    const records = DataService.getAttendanceByDateRange(selectedClassId, startDate, endDate);
    const tbody = document.getElementById('historyTableBody');
    if (!tbody) return;

    if (records.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="p-8 text-center text-gray-500 dark:text-gray-400">No attendance records found for this date range.</td></tr>';
        return;
    }

    const students = DataService.getStudents();
    tbody.innerHTML = records.map((record, idx) => {
        const attList = record.attendance || [];
        const p = attList.filter(a => a.status === 'P').length;
        const ab = attList.filter(a => a.status === 'A').length;
        const l = attList.filter(a => a.status === 'L').length;
        const total = attList.length;
        const pct = total > 0 ? Math.round((p / total) * 100) : 0;

        const detailRows = attList.map(a => {
            const st = students.find(s => s.id === a.studentId);
            const name = st ? st.fullName : 'Unknown';
            const label = a.status === 'P' ? 'Present' : a.status === 'A' ? 'Absent' : 'Leave';
            return `<span class="inline-block mr-2 mb-1 text-xs"><strong>${name}:</strong> <span class="${a.status === 'P' ? 'text-green-600' : a.status === 'A' ? 'text-red-600' : 'text-orange-600'}">${label}</span></span>`;
        }).join('');

        return `
            <tr class="border-b border-gray-100 dark:border-gray-700">
                <td class="p-3 text-sm">${new Date(record.date).toLocaleDateString()}</td>
                <td class="p-3 text-sm text-center"><span class="text-green-600 font-medium">${p}</span></td>
                <td class="p-3 text-sm text-center"><span class="text-red-600 font-medium">${ab}</span></td>
                <td class="p-3 text-sm text-center"><span class="text-orange-600 font-medium">${l}</span></td>
                <td class="p-3 text-sm text-center font-medium">${pct}%</td>
                <td class="p-3 text-sm">
                    <button onclick="document.getElementById('histDetail_${idx}').classList.toggle('hidden')" class="text-teal-600 hover:text-teal-700 text-xs font-medium">Details</button>
                </td>
            </tr>
            <tr id="histDetail_${idx}" class="hidden bg-gray-50 dark:bg-gray-800">
                <td colspan="6" class="p-3">${detailRows}</td>
            </tr>
        `;
    }).join('');
}
