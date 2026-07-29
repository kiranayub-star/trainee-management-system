let selectedClassId = null;
let currentFilterDay = '';
let currentFilterStatus = '';

document.addEventListener('DOMContentLoaded', () => {
    Auth.checkAuth();
    Components.initPage('classes.html');
    loadClasses();

    document.getElementById('searchClass')?.addEventListener('input', (e) => {
        loadClasses(e.target.value);
    });

    document.getElementById('filterStatus')?.addEventListener('change', (e) => {
        currentFilterStatus = e.target.value;
        loadClasses(document.getElementById('searchClass')?.value || '');
    });

    document.querySelectorAll('[data-day]').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('[data-day]').forEach(b => {
                b.classList.remove('bg-teal-500', 'text-white');
                b.classList.add('bg-gray-200', 'text-gray-700');
            });
            if (currentFilterDay === btn.dataset.day) {
                currentFilterDay = '';
                btn.classList.remove('bg-gray-200', 'text-gray-700');
                btn.classList.add('bg-teal-500', 'text-white');
            } else {
                currentFilterDay = btn.dataset.day;
                btn.classList.remove('bg-gray-200', 'text-gray-700');
                btn.classList.add('bg-teal-500', 'text-white');
            }
            loadClasses(document.getElementById('searchClass')?.value || '');
        });
    });
});

function loadClasses(searchTerm = '') {
    const classes = DataService.getClasses();
    const students = DataService.getStudents();
    const filterDay = currentFilterDay || document.getElementById('filterDay')?.value || '';
    const filterStatus = currentFilterStatus || document.getElementById('filterStatus')?.value || '';

    let filtered = classes.filter(c => {
        const enrolledCount = students.filter(s => s.classId === c.id && s.status === 'active').length;

        const matchesSearch = !searchTerm ||
            c.className.toLowerCase().includes(searchTerm.toLowerCase()) ||
            c.batch.toLowerCase().includes(searchTerm.toLowerCase()) ||
            c.room.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesDay = !filterDay || c.days.includes(filterDay);

        const matchesStatus = !filterStatus ||
            (filterStatus === 'active' && enrolledCount < c.capacity) ||
            (filterStatus === 'full' && enrolledCount >= c.capacity);

        return matchesSearch && matchesDay && matchesStatus;
    });

    const container = document.getElementById('classesGrid');
    const emptyEl = document.getElementById('emptyState');

    if (filtered.length > 0) {
        emptyEl?.classList.add('hidden');
        container.innerHTML = filtered.map(c => {
            const enrolledCount = students.filter(s => s.classId === c.id && s.status === 'active').length;
            const isFull = enrolledCount >= c.capacity;
            const percent = Math.round((enrolledCount / c.capacity) * 100);

            return `
                <div class="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition">
                    <div class="flex items-start justify-between mb-4">
                        <div>
                            <h3 class="text-xl font-bold text-gray-800">${c.className}</h3>
                            <p class="text-gray-600">${c.batch}</p>
                        </div>
                        ${isFull ? '<span class="bg-red-100 text-red-600 px-3 py-1 rounded-full text-sm font-medium">Full</span>' : '<span class="bg-green-100 text-green-600 px-3 py-1 rounded-full text-sm font-medium">Open</span>'}
                    </div>

                    <div class="flex flex-wrap gap-1 mb-3">
                        ${c.days.map(day => `<span class="bg-teal-100 text-teal-700 px-2 py-0.5 rounded-full text-xs font-medium">${day}</span>`).join('')}
                    </div>

                    <div class="space-y-2 text-sm text-gray-600 mb-4">
                        <p><i class="far fa-clock mr-2"></i>${c.startTime} - ${c.endTime}</p>
                        <p><i class="fas fa-map-marker-alt mr-2"></i>${c.room}</p>
                    </div>

                    <div class="mb-4">
                        <div class="flex justify-between text-sm mb-1">
                            <span class="text-gray-600">Enrollment</span>
                            <span class="font-medium">${enrolledCount}/${c.capacity}</span>
                        </div>
                        <div class="w-full bg-gray-200 rounded-full h-2">
                            <div class="h-2 rounded-full ${isFull ? 'bg-red-500' : percent > 70 ? 'bg-yellow-500' : 'bg-teal-500'}" style="width: ${percent}%"></div>
                        </div>
                    </div>

                    <div class="flex space-x-2">
                        <a href="attendance.html?class=${c.id}" class="flex-1 bg-teal-500 hover:bg-teal-600 text-white text-center py-2 rounded-lg transition text-sm font-medium">
                            <i class="fas fa-clipboard-check mr-1"></i>Mark Attendance
                        </a>
                        <button onclick="viewClassDetails(${c.id})" class="px-4 py-2 border border-teal-500 text-teal-500 rounded-lg hover:bg-teal-50 transition text-sm">
                            <i class="fas fa-eye"></i> View Details
                        </button>
                    </div>
                </div>
            `;
        }).join('');
    } else {
        emptyEl?.classList.remove('hidden');
        container.innerHTML = '';
    }
}

function viewClassDetails(id) {
    selectedClassId = id;
    const classes = DataService.getClasses();
    const students = DataService.getStudents();
    const cls = classes.find(c => c.id === id);

    if (!cls) return;

    const enrolledStudents = students.filter(s => s.classId === id && s.status === 'active');
    const enrolledCount = enrolledStudents.length;

    document.getElementById('detailClassName').textContent = cls.className;
    document.getElementById('detailBatch').textContent = cls.batch;
    document.getElementById('detailDays').innerHTML = cls.days.map(day => `<span class="bg-teal-100 text-teal-700 px-3 py-1 rounded-full text-sm font-medium">${day}</span>`).join(' ');
    document.getElementById('detailTime').textContent = `${cls.startTime} - ${cls.endTime}`;
    document.getElementById('detailRoom').textContent = cls.room;
    document.getElementById('detailEnrolled').textContent = enrolledCount;
    document.getElementById('detailCapacity').textContent = cls.capacity;
    document.getElementById('detailTrainer').textContent = cls.trainerName || 'Current Trainer';

    const studentsList = document.getElementById('detailStudents');
    if (enrolledStudents.length > 0) {
        studentsList.innerHTML = enrolledStudents.map(s => {
            const stats = DataService.getStudentAttendanceStats(s.id);
            return `
                <div class="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                    <div class="flex items-center gap-3">
                        <div class="w-8 h-8 bg-gradient-to-br from-teal-400 via-emerald-500 to-teal-600 rounded-full flex items-center justify-center text-white font-bold text-xs">${s.fullName.charAt(0)}</div>
                        <div>
                            <p class="font-medium text-sm text-gray-800 dark:text-white">${s.fullName}</p>
                            <p class="text-xs text-gray-500 dark:text-gray-400">${s.regNumber}</p>
                        </div>
                    </div>
                    <div class="text-right text-xs">
                        <span class="text-green-600">${stats.present}P</span> /
                        <span class="text-red-600">${stats.absent}A</span> /
                        <span class="text-orange-600">${stats.leave}L</span>
                        <span class="ml-2 font-medium ${stats.percentage >= 75 ? 'text-green-600' : 'text-red-600'}">${stats.percentage}%</span>
                    </div>
                </div>
            `;
        }).join('');
    } else {
        studentsList.innerHTML = '<p class="text-sm text-gray-500 dark:text-gray-400 text-center py-4">No students enrolled</p>';
    }

    let totalPresent = 0, totalAbsent = 0, totalLeave = 0;
    enrolledStudents.forEach(s => {
        const stats = DataService.getStudentAttendanceStats(s.id);
        totalPresent += stats.present;
        totalAbsent += stats.absent;
        totalLeave += stats.leave;
    });
    const totalRecords = totalPresent + totalAbsent + totalLeave;
    const overallPercentage = totalRecords > 0 ? Math.round((totalPresent / totalRecords) * 100) : 0;

    document.getElementById('detailAttendance').innerHTML = `
        <div class="grid grid-cols-4 gap-3 text-center">
            <div class="bg-green-50 rounded-lg p-3">
                <p class="text-2xl font-bold text-green-600">${totalPresent}</p>
                <p class="text-xs text-gray-600">Present</p>
            </div>
            <div class="bg-red-50 rounded-lg p-3">
                <p class="text-2xl font-bold text-red-600">${totalAbsent}</p>
                <p class="text-xs text-gray-600">Absent</p>
            </div>
            <div class="bg-yellow-50 rounded-lg p-3">
                <p class="text-2xl font-bold text-yellow-600">${totalLeave}</p>
                <p class="text-xs text-gray-600">Leave</p>
            </div>
            <div class="bg-teal-50 rounded-lg p-3">
                <p class="text-2xl font-bold text-teal-600">${overallPercentage}%</p>
                <p class="text-xs text-gray-600">Attendance</p>
            </div>
        </div>
    `;

    Components.showModal('classDetailsModal');
}

function editClassFromDetails() {
    Components.hideModal('classDetailsModal');
    window.location.href = `timetable.html?edit=${selectedClassId}`;
}

function closeClassDetailsModal() {
    Components.hideModal('classDetailsModal');
}

function deleteClassFromDetails() {
    Components.confirmDialog(
        'Delete Class',
        'Are you sure you want to delete this class? All enrolled students will be marked as inactive. This action cannot be undone.',
        () => {
            DataService.deleteClass(selectedClassId);
            Components.hideModal('classDetailsModal');
            selectedClassId = null;
            loadClasses(document.getElementById('searchClass')?.value || '');
        }
    );
}
