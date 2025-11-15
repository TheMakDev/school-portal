import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { GraduationCap, ArrowLeft, BookOpen } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { getCurrentUser, getCoursesByLevelAndDept, getStudentRegistrations, addCourseRegistration, deleteCourseRegistration, Course, Student, CourseRegistration } from "@/lib/storage";
import { useToast } from "@/hooks/use-toast";

const StudentCourseRegistration = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [student, setStudent] = useState<Student | null>(null);
  const [availableCourses, setAvailableCourses] = useState<Course[]>([]);
  const [registeredCourses, setRegisteredCourses] = useState<CourseRegistration[]>([]);
  const [selectedCourses, setSelectedCourses] = useState<Set<string>>(new Set());
  const [session, setSession] = useState<string>("");
  const [semester, setSemester] = useState<string>("");

  useEffect(() => {
    const currentUser = getCurrentUser();
    if (!currentUser || currentUser.type !== 'student') {
      navigate('/student-login');
      return;
    }
    const studentData = currentUser.data as Student;
    setStudent(studentData);
    loadRegistrations(studentData.id);
  }, [navigate]);

  const loadRegistrations = (studentId: string) => {
    const registrations = getStudentRegistrations(studentId);
    setRegisteredCourses(registrations);
  };

  const loadAvailableCourses = () => {
    if (!student || !semester) return;
    
    // Convert year to level (1 -> 100, 2 -> 200, etc.)
    const level = (parseInt(student.year) * 100).toString();
    const courses = getCoursesByLevelAndDept(level, student.department);
    const semesterCourses = courses.filter(c => c.semester === semester);
    setAvailableCourses(semesterCourses);
  };

  useEffect(() => {
    if (student && semester) {
      loadAvailableCourses();
    }
  }, [student, semester]);

  const isAlreadyRegistered = (courseId: string) => {
    return registeredCourses.some(r => r.courseId === courseId && r.session === session && r.semester === semester);
  };

  const handleCourseToggle = (courseId: string) => {
    const newSelected = new Set(selectedCourses);
    if (newSelected.has(courseId)) {
      newSelected.delete(courseId);
    } else {
      newSelected.add(courseId);
    }
    setSelectedCourses(newSelected);
  };

  const handleRegister = () => {
    if (!student || !session || !semester || selectedCourses.size === 0) {
      toast({
        title: "Error",
        description: "Please select session, semester, and at least one course",
        variant: "destructive",
      });
      return;
    }

    selectedCourses.forEach(courseId => {
      const registration: CourseRegistration = {
        id: Date.now().toString() + Math.random(),
        studentId: student.id,
        courseId,
        session,
        semester,
        registeredAt: new Date().toISOString(),
      };
      addCourseRegistration(registration);
    });

    toast({
      title: "Success",
      description: `Successfully registered for ${selectedCourses.size} course(s)`,
    });

    setSelectedCourses(new Set());
    loadRegistrations(student.id);
  };

  const handleUnregister = (registrationId: string) => {
    if (confirm("Are you sure you want to unregister from this course?")) {
      deleteCourseRegistration(registrationId);
      toast({
        title: "Success",
        description: "Course unregistered successfully",
      });
      if (student) {
        loadRegistrations(student.id);
      }
    }
  };

  const getCourseName = (courseId: string) => {
    const course = availableCourses.find(c => c.id === courseId);
    return course ? `${course.courseCode} - ${course.courseTitle}` : 'Unknown Course';
  };

  const currentYear = new Date().getFullYear();
  const sessions = [
    `${currentYear - 1}/${currentYear}`,
    `${currentYear}/${currentYear + 1}`,
    `${currentYear + 1}/${currentYear + 2}`,
  ];

  const totalUnits = availableCourses
    .filter(c => selectedCourses.has(c.id))
    .reduce((sum, c) => sum + c.unit, 0);

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/30 to-background">
      <header className="border-b bg-card/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <GraduationCap className="h-8 w-8 text-primary" />
            <h1 className="text-2xl font-bold text-foreground">Course Registration</h1>
          </div>
          <Button variant="outline" onClick={() => navigate('/student-dashboard')}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Dashboard
          </Button>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Registration Form */}
        <Card className="p-6 mb-8">
          <h2 className="text-2xl font-bold text-card-foreground mb-6">Register for Courses</h2>
          
          <div className="grid md:grid-cols-2 gap-4 mb-6">
            <div>
              <Label>Academic Session</Label>
              <Select value={session} onValueChange={setSession}>
                <SelectTrigger>
                  <SelectValue placeholder="Select session" />
                </SelectTrigger>
                <SelectContent>
                  {sessions.map(s => (
                    <SelectItem key={s} value={s}>{s}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Semester</Label>
              <Select value={semester} onValueChange={setSemester}>
                <SelectTrigger>
                  <SelectValue placeholder="Select semester" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="First">First Semester</SelectItem>
                  <SelectItem value="Second">Second Semester</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {session && semester && availableCourses.length > 0 && (
            <>
              <div className="rounded-md border mb-4">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-12">Select</TableHead>
                      <TableHead>Course Code</TableHead>
                      <TableHead>Course Title</TableHead>
                      <TableHead>Unit</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {availableCourses.map((course) => {
                      const registered = isAlreadyRegistered(course.id);
                      return (
                        <TableRow key={course.id}>
                          <TableCell>
                            <Checkbox
                              checked={selectedCourses.has(course.id)}
                              onCheckedChange={() => handleCourseToggle(course.id)}
                              disabled={registered}
                            />
                          </TableCell>
                          <TableCell className="font-medium">{course.courseCode}</TableCell>
                          <TableCell>{course.courseTitle}</TableCell>
                          <TableCell>{course.unit}</TableCell>
                          <TableCell>
                            {registered && (
                              <span className="text-sm text-green-600 dark:text-green-400">Registered</span>
                            )}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>

              {selectedCourses.size > 0 && (
                <div className="flex justify-between items-center">
                  <p className="text-sm text-muted-foreground">
                    Selected: {selectedCourses.size} course(s) | Total Units: {totalUnits}
                  </p>
                  <Button onClick={handleRegister}>
                    <BookOpen className="h-4 w-4 mr-2" />
                    Register Courses
                  </Button>
                </div>
              )}
            </>
          )}

          {session && semester && availableCourses.length === 0 && (
            <p className="text-center text-muted-foreground py-8">
              No courses available for your level in this semester.
            </p>
          )}
        </Card>

        {/* Registered Courses */}
        <Card className="p-6">
          <h2 className="text-2xl font-bold text-card-foreground mb-6">My Registered Courses</h2>
          {registeredCourses.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">
              You haven't registered for any courses yet.
            </p>
          ) : (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Course</TableHead>
                    <TableHead>Session</TableHead>
                    <TableHead>Semester</TableHead>
                    <TableHead>Registered On</TableHead>
                    <TableHead className="text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {registeredCourses.map((reg) => (
                    <TableRow key={reg.id}>
                      <TableCell className="font-medium">{getCourseName(reg.courseId)}</TableCell>
                      <TableCell>{reg.session}</TableCell>
                      <TableCell>{reg.semester}</TableCell>
                      <TableCell>{new Date(reg.registeredAt).toLocaleDateString()}</TableCell>
                      <TableCell className="text-right">
                        <Button variant="destructive" size="sm" onClick={() => handleUnregister(reg.id)}>
                          Unregister
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};

export default StudentCourseRegistration;
