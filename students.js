let currentStudentId = null;
let currentPage = 1;
const itemsPerPage = 10;
let filteredStudents = [];

document.addEventListener('DOMContentLoaded', () => {
    Auth.checkAuth();
    Components.initPage('students.html');
    loadStudents();
    loadClassDropdown();

    document.getElementById('searchStudent')?.addEventListener('input', (e) => {
        currentPage = 1;
        loadStudents(e.target.value);
    });
    document.getElementById('filterClass')?.addEventListener('change', () => {
        currentPage = 1;
        loadStudents(document.getElementById('searchStudent')?.value || '');
    });
    document.getElementById('filterStatus')?.addEventListener('change', () => {
        currentPage = 1;
        loadStudents(document.getElementById('searchStudent')?.value || '');
    });

    const params = new URLSearchParams(window.location.search);
    if (params.get('action') === 'register') openRegisterModal();

    document.getElementById('studentForm')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const regNumber = document.getElementById('regNumber').value.trim();
        if (!currentStudentId) {
            const exists = DataService.getStudents().some(s => s.regNumber === regNumber);
            if (exists) {
                document.getElementById('duplicateError')?.classList.remove('hidden');
                return;
            }
        }
        document.getElementById('duplicateError')?.classList.add('hidden');

        const studentData = {
            regNumber: regNumber,
            fullName: document.getElementById('fullName').value.trim(),
            email: document.getElementById('email').value.trim(),
            phone: document.getElementById('phone').value.trim(),
            gender: document.getElementById('gender').value,
            classId: parseInt(document.getElementById('enrolledClass').value),
            status: 'active'
        };
        if (currentStudentId) studentData.id = currentStudentId;

        DataService.saveStudent(studentData);
        closeStudentModal();
        loadStudents();
        loadClassDropdown();
        alert(currentStudentId ? 'Student updated!' : 'Student registered!');
    });
});

function loadStudents(searchTerm = '') {
    const students = DataService.getStudents();
    const classes = DataService.getClasses();
    const filterClass = document.getElementById('filterClass')?.value;
    const filterStatus = document.getElementById('filterStatus')?.value || 'active';
    const search = searchTerm.toLowerCase();

    filteredStudents = students.filter(s => {
        const matchesSearch = !search ||
            s.fullName.toLowerCase().includes(search) ||
            s.regNumber.toLowerCase().includes(search) ||
            s.email.toLowerCase().includes(search);
        const matchesClass = !filterClass || s.classId === parseInt(filterClass);
        const matchesStatus = filterStatus === 'all' || s.status === filterStatus;
        return matchesSearch && matchesClass && matchesStatus;
    });

    renderStudentsTable();
    renderPagination();
}

function renderStudentsTable() {
    const tableBody = document.getElementById('studentsTable');
    const emptyState = document.getElementById('emptyState');
    if (!tableBody) return;

    const start = (currentPage - 1) * itemsPerPage;
    const pageStudents = filteredStudents.slice(start, start + itemsPerPage);

    if (pageStudents.length === 0) {
        tableBody.innerHTML = '';
        emptyState?.classList.remove('hidden');
        return;
    }
    emptyState?.classList.add('hidden');

    const classes = DataService.getClasses();
    tableBody.innerHTML = pageStudents.map(s => {
        const cls = classes.find(c => c.id === s.classId);
        const initial = s.fullName.charAt(0).toUpperCase();
        return `
            <tr class="border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                <td class="p-4 font-mono text-sm text-gray-600 dark:text-gray-400">${s.regNumber}</td>
                <td class="p-4">
                    <div class="flex items-center gap-3">
                        <div class="w-9 h-9 bg-gradient-to-br from-teal-400 via-emerald-500 to-teal-600 rounded-full flex items-center justify-center text-white font-bold text-sm">${initial}</div>
                        <div>
                            <p class="font-medium text-gray-800 dark:text-white">${s.fullName}</p>
                            <p class="text-xs text-gray-500 dark:text-gray-400">${s.gender || ''}</p>
                        </div>
                    </div>
                </td>
                <td class="p-4">
                    <p class="text-sm text-gray-700 dark:text-gray-300">${s.email}</p>
                    <p class="text-xs text-gray-500 dark:text-gray-400">${s.phone}</p>
                </td>
                <td class="p-4"><span class="badge badge-teal">${cls ? cls.batch : 'N/A'}</span></td>
                <td class="p-4"><span class="badge ${s.status === 'active' ? 'badge-green' : 'badge-red'}">${s.status === 'active' ? 'Active' : 'Inactive'}</span></td>
                <td class="p-4">
                    <div class="flex gap-2">
                        <button onclick="viewStudent(${s.id})" class="w-8 h-8 rounded-lg bg-teal-50 dark:bg-teal-900/30 text-teal-600 dark:text-teal-400 flex items-center justify-center hover:bg-teal-100 dark:hover:bg-teal-900/50 transition-colors" title="View"><i class="fas fa-eye text-xs"></i></button>
                        <button onclick="editStudent(${s.id})" class="w-8 h-8 rounded-lg bg-green-50 dark:bg-green-900/30 text-green-600 dark:text-green-400 flex items-center justify-center hover:bg-green-100 dark:hover:bg-green-900/50 transition-colors" title="Edit"><i class="fas fa-edit text-xs"></i></button>
                        <button onclick="confirmDelete(${s.id})" class="w-8 h-8 rounded-lg bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 flex items-center justify-center hover:bg-red-100 dark:hover:bg-red-900/50 transition-colors" title="Delete"><i class="fas fa-trash text-xs"></i></button>
                    </div>
                </td>
            </tr>
        `;
    }).join('');
}

function renderPagination() {
    const container = document.getElementById('paginationContainer');
    if (!container) return;
    const totalPages = Math.ceil(filteredStudents.length / itemsPerPage);
    if (totalPages <= 1) { container.innerHTML = ''; return; }

    let html = `<button class="pagination-btn" onclick="goToPage(${currentPage - 1})" ${currentPage === 1 ? 'disabled' : ''}><i class="fas fa-chevron-left text-xs"></i></button>`;
    for (let i = 1; i <= totalPages; i++) {
        html += `<button class="pagination-btn ${i === currentPage ? 'active' : ''}" onclick="goToPage(${i})">${i}</button>`;
    }
    html += `<button class="pagination-btn" onclick="goToPage(${currentPage + 1})" ${currentPage === totalPages ? 'disabled' : ''}><i class="fas fa-chevron-right text-xs"></i></button>`;
    container.innerHTML = html;
}

function goToPage(page) {
    const totalPages = Math.ceil(filteredStudents.length / itemsPerPage);
    if (page < 1 || page > totalPages) return;
    currentPage = page;
    renderStudentsTable();
    renderPagination();
}

function loadClassDropdown() {
    const classes = DataService.getClasses();
    const enrolled = document.getElementById('enrolledClass');
    const filter = document.getElementById('filterClass');
    if (enrolled) {
        enrolled.innerHTML = '<option value="">Select a class</option>' + classes.map(c => `<option value="${c.id}">${c.className} - ${c.batch}</option>`).join('');
    }
    if (filter) {
        filter.innerHTML = '<option value="">All Classes</option>' + classes.map(c => `<option value="${c.id}">${c.className} - ${c.batch}</option>`).join('');
    }
}

function openRegisterModal() {
    currentStudentId = null;
    document.getElementById('modalTitle').textContent = 'Register Student';
    document.getElementById('studentForm')?.reset();
    document.getElementById('duplicateError')?.classList.add('hidden');
    loadClassDropdown();
    Components.showModal('studentModal');
}

function closeStudentModal() { Components.hideModal('studentModal'); }

function viewStudent(id) {
    const student = DataService.getStudents().find(s => s.id === id);
    if (!student) return;
    currentStudentId = id;
    const cls = DataService.getClasses().find(c => c.id === student.classId);
    const stats = DataService.getStudentAttendanceStats(id);

    document.getElementById('detailInitial').textContent = student.fullName.charAt(0);
    document.getElementById('detailName').textContent = student.fullName;
    document.getElementById('detailId').textContent = student.regNumber;
    document.getElementById('detailStatus').textContent = student.status === 'active' ? 'Active' : 'Inactive';
    document.getElementById('detailStatus').className = `inline-block mt-1 px-3 py-1 rounded-full text-sm ${student.status === 'active' ? 'badge-green' : 'badge-red'}`;
    document.getElementById('detailEmail').textContent = student.email;
    document.getElementById('detailPhone').textContent = student.phone;
    document.getElementById('detailGender').textContent = student.gender || 'Not specified';
    document.getElementById('detailClass').textContent = cls ? `${cls.className} (${cls.batch})` : 'N/A';
    document.getElementById('detailPresent').textContent = stats.present;
    document.getElementById('detailAbsent').textContent = stats.absent;
    document.getElementById('detailLeave').textContent = stats.leave;

    Components.showModal('detailsModal');
}

function closeDetailsModal() { Components.hideModal('detailsModal'); }
function editFromDetails() { closeDetailsModal(); editStudent(currentStudentId); }

function editStudent(id) {
    const student = DataService.getStudents().find(s => s.id === id);
    if (!student) return;
    currentStudentId = id;
    document.getElementById('modalTitle').textContent = 'Edit Student';
    loadClassDropdown();
    document.getElementById('regNumber').value = student.regNumber;
    document.getElementById('fullName').value = student.fullName;
    document.getElementById('email').value = student.email;
    document.getElementById('phone').value = student.phone;
    document.getElementById('gender').value = student.gender || '';
    document.getElementById('enrolledClass').value = student.classId;
    Components.showModal('studentModal');
}

function confirmDelete(id) {
    Components.confirmDialog('Deactivate Student', 'Are you sure you want to deactivate this student? They will be marked as inactive.', () => {
        DataService.softDeleteStudent(id);
        loadStudents();
    });
}

function softDeleteStudent() {
    if (currentStudentId) {
        DataService.softDeleteStudent(currentStudentId);
        closeDetailsModal();
        loadStudents();
    }
}
