const DataService = {
    initDemoData() {
        if (!localStorage.getItem('classes')) {
            const demoClasses = [
                {
                    id: 1,
                    className: 'Web Development Fundamentals',
                    batch: 'Batch A',
                    days: ['Monday', 'Wednesday'],
                    startTime: '09:00',
                    endTime: '11:00',
                    room: 'Room 101',
                    capacity: 30,
                    enrolled: 25,
                    trainerName: 'Current Trainer',
                    status: 'active'
                },
                {
                    id: 2,
                    className: 'Advanced JavaScript',
                    batch: 'Batch B',
                    days: ['Tuesday', 'Thursday'],
                    startTime: '14:00',
                    endTime: '16:00',
                    room: 'Lab 203',
                    capacity: 25,
                    enrolled: 25,
                    trainerName: 'Current Trainer',
                    status: 'full'
                },
                {
                    id: 3,
                    className: 'Database Management',
                    batch: 'Batch C',
                    days: ['Friday', 'Saturday'],
                    startTime: '10:00',
                    endTime: '12:00',
                    room: 'Room 305',
                    capacity: 35,
                    enrolled: 18,
                    trainerName: 'Current Trainer',
                    status: 'active'
                }
            ];
            localStorage.setItem('classes', JSON.stringify(demoClasses));
        }

        if (!localStorage.getItem('students')) {
            const demoStudents = [
                { id: 1, regNumber: 'STU-2024-001', fullName: 'Ahmed Khan', email: 'ahmed@example.com', phone: '0300-1234567', gender: 'Male', classId: 1, status: 'active' },
                { id: 2, regNumber: 'STU-2024-002', fullName: 'Fatima Ali', email: 'fatima@example.com', phone: '0300-2345678', gender: 'Female', classId: 1, status: 'active' },
                { id: 3, regNumber: 'STU-2024-003', fullName: 'Hassan Raza', email: 'hassan@example.com', phone: '0300-3456789', gender: 'Male', classId: 1, status: 'active' },
                { id: 4, regNumber: 'STU-2024-004', fullName: 'Zainab Hassan', email: 'zainab@example.com', phone: '0300-4567890', gender: 'Female', classId: 2, status: 'active' },
                { id: 5, regNumber: 'STU-2024-005', fullName: 'Usman Ghani', email: 'usman@example.com', phone: '0300-5678901', gender: 'Male', classId: 2, status: 'active' },
                { id: 6, regNumber: 'STU-2024-006', fullName: 'Ayesha Siddiqui', email: 'ayesha@example.com', phone: '0300-6789012', gender: 'Female', classId: 3, status: 'active' },
                { id: 7, regNumber: 'STU-2024-007', fullName: 'Bilal Ahmed', email: 'bilal@example.com', phone: '0300-7890123', gender: 'Male', classId: 3, status: 'inactive' }
            ];
            localStorage.setItem('students', JSON.stringify(demoStudents));
        }

        if (!localStorage.getItem('attendance')) {
            localStorage.setItem('attendance', JSON.stringify([]));
        }
    },

    getClasses() {
        return JSON.parse(localStorage.getItem('classes') || '[]');
    },

    saveClass(classData) {
        const classes = this.getClasses();
        if (classData.id) {
            const index = classes.findIndex(c => c.id === classData.id);
            if (index !== -1) {
                classes[index] = classData;
            } else {
                classes.push(classData);
            }
        } else {
            classData.id = Date.now();
            classes.push(classData);
        }
        localStorage.setItem('classes', JSON.stringify(classes));
        return classData;
    },

    updateClass(classData) {
        const classes = this.getClasses();
        const index = classes.findIndex(c => c.id === classData.id);
        if (index !== -1) {
            classes[index] = { ...classes[index], ...classData };
            localStorage.setItem('classes', JSON.stringify(classes));
            return classes[index];
        }
        return null;
    },

    deleteClass(id) {
        const classes = this.getClasses().filter(c => c.id !== id);
        localStorage.setItem('classes', JSON.stringify(classes));
        const students = this.getStudents().map(s => {
            if (s.classId === id) s.status = 'inactive';
            return s;
        });
        localStorage.setItem('students', JSON.stringify(students));
    },

    getStudents() {
        return JSON.parse(localStorage.getItem('students') || '[]');
    },

    saveStudent(studentData) {
        const students = this.getStudents();
        if (studentData.id) {
            const index = students.findIndex(s => s.id === studentData.id);
            students[index] = studentData;
        } else {
            studentData.id = Date.now();
            students.push(studentData);
        }
        localStorage.setItem('students', JSON.stringify(students));
        return studentData;
    },

    softDeleteStudent(id) {
        const students = this.getStudents().map(s => {
            if (s.id === id) s.status = 'inactive';
            return s;
        });
        localStorage.setItem('students', JSON.stringify(students));
    },

    getAttendance() {
        return JSON.parse(localStorage.getItem('attendance') || '[]');
    },

    saveAttendance(attendanceData) {
        const attendance = this.getAttendance();
        const existingIndex = attendance.findIndex(
            a => a.classId === attendanceData.classId && a.date === attendanceData.date
        );
        if (existingIndex !== -1) {
            attendance[existingIndex] = attendanceData;
        } else {
            attendance.push(attendanceData);
        }
        localStorage.setItem('attendance', JSON.stringify(attendance));
    },

    getStudentsByClass(classId) {
        return this.getStudents().filter(s => s.classId === classId && s.status === 'active');
    },

    getStudentAttendance(studentId) {
        const attendance = this.getAttendance();
        return attendance.filter(a => a.attendance.some(att => att.studentId === studentId));
    },

    getAttendanceByClass(classId) {
        return this.getAttendance().filter(a => a.classId === classId);
    },

    getAttendanceByDateRange(classId, startDate, endDate) {
        return this.getAttendance().filter(a => {
            if (a.classId !== classId) return false;
            if (startDate && a.date < startDate) return false;
            if (endDate && a.date > endDate) return false;
            return true;
        });
    },

    getStudentAttendanceStats(studentId) {
        const records = this.getStudentAttendance(studentId);
        let present = 0, absent = 0, leave = 0;
        records.forEach(record => {
            const att = record.attendance.find(a => a.studentId === studentId);
            if (att) {
                if (att.status === 'P') present++;
                else if (att.status === 'A') absent++;
                else if (att.status === 'L') leave++;
            }
        });
        const total = present + absent + leave;
        return { present, absent, leave, total, percentage: total > 0 ? Math.round((present / total) * 100) : 0 };
    }
};

DataService.initDemoData();
