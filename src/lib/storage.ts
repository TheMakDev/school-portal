// Local Storage utility for School Portal System

export interface Student {
  id: string;
  name: string;
  matricNo: string;
  email: string;
  phone: string;
  department: string;
  year: string;
  password: string;
  profilePhoto?: string;
  suspended?: boolean;
}

export interface Admin {
  id: string;
  adminId: string;
  password: string;
  name: string;
}

export interface Course {
  id: string;
  courseCode: string;
  courseTitle: string;
  unit: number;
  level: string; // 100, 200, 300, 400
  department: string;
  semester: string; // First, Second
}

export interface CourseRegistration {
  id: string;
  studentId: string;
  courseId: string;
  session: string;
  semester: string;
  registeredAt: string;
}

export interface Result {
  id: string;
  studentId: string;
  courseId: string;
  courseCode: string;
  courseTitle: string;
  score: number;
  grade: string;
  unit: number;
  semester: string;
  session: string;
  uploadedBy: string;
  uploadedAt: string;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  createdAt: string;
  createdBy: string;
}

export interface Timetable {
  id: string;
  title: string;
  type: string; // 'exam' | 'test' | 'class'
  fileName: string;
  fileUrl: string;
  uploadedAt: string;
  uploadedBy: string;
}

const STORAGE_KEYS = {
  STUDENTS: 'school_portal_students',
  ADMINS: 'school_portal_admins',
  RESULTS: 'school_portal_results',
  COURSES: 'school_portal_courses',
  COURSE_REGISTRATIONS: 'school_portal_course_registrations',
  CURRENT_USER: 'school_portal_current_user',
  NOTIFICATIONS: 'school_portal_notifications',
  TIMETABLES: 'school_portal_timetables',
};

// Initialize default admin
export const initializeDefaultAdmin = () => {
  const admins = getAdmins();
  if (admins.length === 0) {
    const defaultAdmin: Admin = {
      id: '1',
      adminId: 'ADMIN001',
      password: 'admin123',
      name: 'Exam Officer',
    };
    saveAdmins([defaultAdmin]);
  }
};

// Students
export const getStudents = (): Student[] => {
  const data = localStorage.getItem(STORAGE_KEYS.STUDENTS);
  return data ? JSON.parse(data) : [];
};

export const saveStudents = (students: Student[]) => {
  localStorage.setItem(STORAGE_KEYS.STUDENTS, JSON.stringify(students));
};

export const addStudent = (student: Student) => {
  const students = getStudents();
  students.push(student);
  saveStudents(students);
};

export const updateStudent = (id: string, updates: Partial<Student>) => {
  const students = getStudents();
  const index = students.findIndex(s => s.id === id);
  if (index !== -1) {
    students[index] = { ...students[index], ...updates };
    saveStudents(students);
  }
};

export const getStudentByMatricNo = (matricNo: string): Student | undefined => {
  return getStudents().find(s => s.matricNo === matricNo);
};

export const getStudentById = (id: string): Student | undefined => {
  return getStudents().find(s => s.id === id);
};

export const deleteStudent = (id: string) => {
  const students = getStudents().filter(s => s.id !== id);
  saveStudents(students);
};

// Admins
export const getAdmins = (): Admin[] => {
  const data = localStorage.getItem(STORAGE_KEYS.ADMINS);
  return data ? JSON.parse(data) : [];
};

export const saveAdmins = (admins: Admin[]) => {
  localStorage.setItem(STORAGE_KEYS.ADMINS, JSON.stringify(admins));
};

export const getAdminByAdminId = (adminId: string): Admin | undefined => {
  return getAdmins().find(a => a.adminId === adminId);
};

// Results
export const getResults = (): Result[] => {
  const data = localStorage.getItem(STORAGE_KEYS.RESULTS);
  return data ? JSON.parse(data) : [];
};

export const saveResults = (results: Result[]) => {
  localStorage.setItem(STORAGE_KEYS.RESULTS, JSON.stringify(results));
};

export const addResults = (newResults: Result[]) => {
  const results = getResults();
  results.push(...newResults);
  saveResults(results);
};

export const getResultsByStudentId = (studentId: string): Result[] => {
  return getResults().filter(r => r.studentId === studentId);
};

export const updateResult = (id: string, updates: Partial<Result>) => {
  const results = getResults();
  const index = results.findIndex(r => r.id === id);
  if (index !== -1) {
    results[index] = { ...results[index], ...updates };
    saveResults(results);
  }
};

export const deleteResult = (id: string) => {
  const results = getResults().filter(r => r.id !== id);
  saveResults(results);
};

// Current User Session
export const setCurrentUser = (user: { type: 'student' | 'admin'; data: Student | Admin }) => {
  localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
};

export const getCurrentUser = (): { type: 'student' | 'admin'; data: Student | Admin } | null => {
  const data = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
  return data ? JSON.parse(data) : null;
};

export const clearCurrentUser = () => {
  localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
};

// Grade calculation
export const calculateGrade = (score: number): string => {
  if (score >= 70) return 'A';
  if (score >= 60) return 'B';
  if (score >= 50) return 'C';
  if (score >= 45) return 'D';
  if (score >= 40) return 'E';
  return 'F';
};

// GPA calculation
export const calculateGPA = (results: Result[]): number => {
  if (results.length === 0) return 0;
  
  const gradePoints: { [key: string]: number } = {
    A: 5, B: 4, C: 3, D: 2, E: 1, F: 0,
  };
  
  let totalPoints = 0;
  let totalUnits = 0;
  
  results.forEach(result => {
    const points = gradePoints[result.grade] || 0;
    totalPoints += points * result.unit;
    totalUnits += result.unit;
  });
  
  return totalUnits > 0 ? parseFloat((totalPoints / totalUnits).toFixed(2)) : 0;
};

// Initialize storage
// Courses
export const getCourses = (): Course[] => {
  const data = localStorage.getItem(STORAGE_KEYS.COURSES);
  return data ? JSON.parse(data) : [];
};

export const saveCourses = (courses: Course[]) => {
  localStorage.setItem(STORAGE_KEYS.COURSES, JSON.stringify(courses));
};

export const addCourse = (course: Course) => {
  const courses = getCourses();
  courses.push(course);
  saveCourses(courses);
};

export const updateCourse = (id: string, updates: Partial<Course>) => {
  const courses = getCourses();
  const index = courses.findIndex(c => c.id === id);
  if (index !== -1) {
    courses[index] = { ...courses[index], ...updates };
    saveCourses(courses);
  }
};

export const deleteCourse = (id: string) => {
  const courses = getCourses().filter(c => c.id !== id);
  saveCourses(courses);
};

export const getCoursesByLevelAndDept = (level: string, department: string): Course[] => {
  return getCourses().filter(c => c.level === level && c.department === department);
};

// Course Registrations
export const getCourseRegistrations = (): CourseRegistration[] => {
  const data = localStorage.getItem(STORAGE_KEYS.COURSE_REGISTRATIONS);
  return data ? JSON.parse(data) : [];
};

export const saveCourseRegistrations = (registrations: CourseRegistration[]) => {
  localStorage.setItem(STORAGE_KEYS.COURSE_REGISTRATIONS, JSON.stringify(registrations));
};

export const addCourseRegistration = (registration: CourseRegistration) => {
  const registrations = getCourseRegistrations();
  registrations.push(registration);
  saveCourseRegistrations(registrations);
};

export const getStudentRegistrations = (studentId: string): CourseRegistration[] => {
  return getCourseRegistrations().filter(r => r.studentId === studentId);
};

export const getStudentRegisteredCourses = (studentId: string, session: string, semester: string): Course[] => {
  const registrations = getCourseRegistrations().filter(
    r => r.studentId === studentId && r.session === session && r.semester === semester
  );
  const courses = getCourses();
  return registrations.map(r => courses.find(c => c.id === r.courseId)).filter(Boolean) as Course[];
};

export const deleteCourseRegistration = (id: string) => {
  const registrations = getCourseRegistrations().filter(r => r.id !== id);
  saveCourseRegistrations(registrations);
};

// Notifications
export const getNotifications = (): Notification[] => {
  const data = localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS);
  return data ? JSON.parse(data) : [];
};

export const saveNotifications = (notifications: Notification[]) => {
  localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(notifications));
};

export const addNotification = (notification: Notification) => {
  const notifications = getNotifications();
  notifications.unshift(notification);
  saveNotifications(notifications);
};

export const deleteNotification = (id: string) => {
  const notifications = getNotifications().filter(n => n.id !== id);
  saveNotifications(notifications);
};

// Timetables
export const getTimetables = (): Timetable[] => {
  const data = localStorage.getItem(STORAGE_KEYS.TIMETABLES);
  return data ? JSON.parse(data) : [];
};

export const saveTimetables = (timetables: Timetable[]) => {
  localStorage.setItem(STORAGE_KEYS.TIMETABLES, JSON.stringify(timetables));
};

export const addTimetable = (timetable: Timetable) => {
  const timetables = getTimetables();
  timetables.unshift(timetable);
  saveTimetables(timetables);
};

export const deleteTimetable = (id: string) => {
  const timetables = getTimetables().filter(t => t.id !== id);
  saveTimetables(timetables);
};

export const initializeStorage = () => {
  initializeDefaultAdmin();
};
