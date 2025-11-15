import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Shield, ArrowLeft, Upload } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { getCurrentUser, getStudents, getCourses, getCourseRegistrations, Admin, Student, Course, CourseRegistration } from "@/lib/storage";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

const AdminStudentCourses = () => {
  const navigate = useNavigate();
  const [admin, setAdmin] = useState<Admin | null>(null);
  const [students, setStudents] = useState<Student[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [registrations, setRegistrations] = useState<CourseRegistration[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<string>("");
  const [selectedSession, setSelectedSession] = useState<string>("");
  const [selectedSemester, setSelectedSemester] = useState<string>("");

  useEffect(() => {
    const currentUser = getCurrentUser();
    if (!currentUser || currentUser.type !== 'admin') {
      navigate('/admin-login');
      return;
    }
    setAdmin(currentUser.data as Admin);
    setStudents(getStudents());
    setCourses(getCourses());
    setRegistrations(getCourseRegistrations());
  }, [navigate]);

  const getStudentRegisteredCourses = () => {
    if (!selectedStudent || !selectedSession || !selectedSemester) return [];
    
    return registrations
      .filter(r => r.studentId === selectedStudent && r.session === selectedSession && r.semester === selectedSemester)
      .map(r => {
        const course = courses.find(c => c.id === r.courseId);
        return { ...r, course };
      })
      .filter(r => r.course);
  };

  const selectedStudentData = students.find(s => s.id === selectedStudent);
  const studentCourses = getStudentRegisteredCourses();
  const totalUnits = studentCourses.reduce((sum, r) => sum + (r.course?.unit || 0), 0);

  const currentYear = new Date().getFullYear();
  const sessions = [
    `${currentYear - 1}/${currentYear}`,
    `${currentYear}/${currentYear + 1}`,
    `${currentYear + 1}/${currentYear + 2}`,
  ];

  const handleUploadResults = () => {
    navigate('/admin-upload-results', { 
      state: { 
        preSelectedStudent: selectedStudent,
        preSelectedSession: selectedSession,
        preSelectedSemester: selectedSemester 
      } 
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/30 to-background">
      <header className="border-b bg-card/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Shield className="h-8 w-8 text-primary" />
            <h1 className="text-2xl font-bold text-foreground">Student Course Overview</h1>
          </div>
          <Button variant="outline" onClick={() => navigate('/admin-dashboard')}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Dashboard
          </Button>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <Card className="p-6">
          <h2 className="text-2xl font-bold text-card-foreground mb-6">View Student Registered Courses</h2>
          
          <div className="grid md:grid-cols-3 gap-4 mb-6">
            <div>
              <Select value={selectedStudent} onValueChange={setSelectedStudent}>
                <SelectTrigger>
                  <SelectValue placeholder="Select student" />
                </SelectTrigger>
                <SelectContent>
                  {students.map(student => (
                    <SelectItem key={student.id} value={student.id}>
                      {student.matricNo} - {student.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Select value={selectedSession} onValueChange={setSelectedSession}>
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
              <Select value={selectedSemester} onValueChange={setSelectedSemester}>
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

          {selectedStudent && selectedSession && selectedSemester && (
            <>
              {selectedStudentData && (
                <div className="mb-6 p-4 bg-muted rounded-lg">
                  <h3 className="font-semibold text-lg mb-2">Student Information</h3>
                  <div className="grid md:grid-cols-2 gap-2 text-sm">
                    <p><strong>Name:</strong> {selectedStudentData.name}</p>
                    <p><strong>Matric No:</strong> {selectedStudentData.matricNo}</p>
                    <p><strong>Department:</strong> {selectedStudentData.department}</p>
                    <p><strong>Year:</strong> Year {selectedStudentData.year}</p>
                  </div>
                </div>
              )}

              {studentCourses.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">
                  This student has not registered for any courses in the selected session and semester.
                </p>
              ) : (
                <>
                  <div className="rounded-md border mb-4">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Course Code</TableHead>
                          <TableHead>Course Title</TableHead>
                          <TableHead>Unit</TableHead>
                          <TableHead>Registered On</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {studentCourses.map((reg: any) => (
                          <TableRow key={reg.id}>
                            <TableCell className="font-medium">{reg.course.courseCode}</TableCell>
                            <TableCell>{reg.course.courseTitle}</TableCell>
                            <TableCell>{reg.course.unit}</TableCell>
                            <TableCell>{new Date(reg.registeredAt).toLocaleDateString()}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>

                  <div className="flex justify-between items-center">
                    <p className="text-sm font-semibold">
                      Total Courses: {studentCourses.length} | Total Units: {totalUnits}
                    </p>
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button onClick={handleUploadResults}>
                            <Upload className="h-4 w-4 mr-2" />
                            Upload Results for These Courses
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>Upload results for all registered courses</p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </div>
                </>
              )}
            </>
          )}
        </Card>
      </div>
    </div>
  );
};

export default AdminStudentCourses;
