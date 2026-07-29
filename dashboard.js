document.addEventListener('DOMContentLoaded', () => {
    Auth.checkAuth();
    Components.initPage('dashboard.html');

    const dateEl = document.getElementById('currentDate');
    if (dateEl) {
        const now = new Date();
        dateEl.textContent = now.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    }

    const trainerNameEl = document.getElementById('trainerName');
    if (trainerNameEl) trainerNameEl.textContent = Auth.getTrainerName();

    loadDashboardData();
});

function loadDashboardData() {
    const classes = DataService.getClasses();
    const students = DataService.getStudents();
    const attendance = DataService.getAttendance();

    const activeStudents = students.filter(s => s.status === 'active').length;
    Components.animateCounter(document.getElementById('totalStudents'), activeStudents);
    Components.animateCounter(document.getElementById('totalClasses'), classes.length);

    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const today = dayNames[new Date().getDay()];
    const todayClasses = classes.filter(c => c.days && c.days.includes(today));
    Components.animateCounter(document.getElementById('todayClasses'), todayClasses.length);

    let totalPresent = 0, totalCount = 0;
    attendance.forEach(record => {
        if (record.attendance) {
            record.attendance.forEach(att => {
                totalCount++;
                if (att.status === 'P') totalPresent++;
            });
        }
    });
    const avgAttendance = totalCount > 0 ? Math.round((totalPresent / totalCount) * 100) : 0;
    const avgEl = document.getElementById('avgAttendance');
    if (avgEl) avgEl.textContent = avgAttendance + '%';

    const todayScheduleEl = document.getElementById('todaySchedule');
    if (todayScheduleEl) {
        if (todayClasses.length > 0) {
            todayScheduleEl.innerHTML = todayClasses.map(c => `
                <div class="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl hover:bg-teal-50 dark:hover:bg-gray-700 transition-colors">
                    <div class="flex items-center gap-3">
                        <div class="w-10 h-10 bg-teal-100 dark:bg-teal-900/40 rounded-xl flex items-center justify-center">
                            <i class="fas fa-chalkboard text-teal-600 dark:text-teal-400 text-sm"></i>
                        </div>
                        <div>
                            <p class="font-semibold text-gray-800 dark:text-white text-sm">${c.className}</p>
                            <p class="text-xs text-gray-500 dark:text-gray-400">${c.batch} &bull; ${c.room}</p>
                        </div>
                    </div>
                    <div class="text-right">
                        <p class="text-sm font-medium text-teal-600 dark:text-teal-400">${c.startTime} - ${c.endTime}</p>
                        <p class="text-xs text-gray-500 dark:text-gray-400">${c.days.join(', ')}</p>
                    </div>
                </div>
            `).join('');
        } else {
            todayScheduleEl.innerHTML = '<p class="text-gray-400 dark:text-gray-500 text-sm text-center py-8">No classes scheduled for today</p>';
        }
    }

    const recentEl = document.getElementById('recentAttendance');
    if (recentEl) {
        const recentRecords = attendance.slice(-3).reverse();
        if (recentRecords.length > 0) {
            recentEl.innerHTML = recentRecords.map(record => {
                const cls = classes.find(c => c.id === record.classId);
                const present = record.attendance ? record.attendance.filter(a => a.status === 'P').length : 0;
                const total = record.attendance ? record.attendance.length : 0;
                const pct = total > 0 ? Math.round((present / total) * 100) : 0;
                return `
                    <div class="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
                        <div>
                            <p class="font-semibold text-gray-800 dark:text-white text-sm">${cls ? cls.className : 'Unknown Class'}</p>
                            <p class="text-xs text-gray-500 dark:text-gray-400">${new Date(record.date).toLocaleDateString()}</p>
                        </div>
                        <div class="text-right">
                            <p class="text-sm font-medium text-green-600 dark:text-green-400">${present}/${total} Present</p>
                            <div class="w-20 h-1.5 bg-gray-200 dark:bg-gray-600 rounded-full mt-1">
                                <div class="h-1.5 rounded-full bg-gradient-to-r from-teal-500 via-teal-400 to-emerald-500" style="width: ${pct}%"></div>
                            </div>
                        </div>
                    </div>
                `;
            }).join('');
        } else {
            recentEl.innerHTML = '<p class="text-gray-400 dark:text-gray-500 text-sm text-center py-8">No attendance records yet</p>';
        }
    }
}
