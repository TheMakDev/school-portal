import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Shield, ArrowLeft, Upload } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { getCurrentUser, getStudents, getCourses, getStudentRegisteredCourses, addResults, calculateGrade, Student, Course } from "@/lib/storage";
import { useToast } from "@/hooks/use-toast";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

interface CourseScore {
  courseId: string;
  score: number;
}

const AdminUploadResults = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();
  const [students, setStudents] = useState<Student[]>([]);
  const [selectedStudent, setSelectedStudent] = useState("");
  const [selectedSemester, setSelectedSemester] = useState("");
  const [selectedSession, setSelectedSession] = useState("");
  const [registeredCourses, setRegisteredCourses] = useState<Course[]>([]);
  const [courseScores, setCourseScores] = useState<CourseScore[]>([]);
  const [adminName, setAdminName] = useState("");

  useEffect(() => {
    const currentUser = getCurrentUser();
    if (!currentUser || currentUser.type !== 'admin') {
      navigate('/admin-login');
      return;
    }
    setAdminName(currentUser.data.name);
    setStudents(getStudents());

    // Check for pre-selected values from navigation state
    const state = location.state as any;
    if (state?.preSelectedStudent) {
      setSelectedStudent(state.preSelectedStudent);
    }
    if (state?.preSelectedSession) {
      setSelectedSession(state.preSelectedSession);
    }
    if (state?.preSelectedSemester) {
      setSelectedSemester(state.preSelectedSemester);
    }
  }, [navigate, location]);

  useEffect(() => {
    if (selectedStudent && selectedSession && selectedSemester) {
      const courses = getStudentRegisteredCourses(selectedStudent, selectedSession, selectedSemester);
      setRegisteredCourses(courses);
      setCourseScores(courses.map(c => ({ courseId: c.id, score: 0 })));
    } else {
      setRegisteredCourses([]);
      setCourseScores([]);
    }
  }, [selectedStudent, selectedSession, selectedSemester]);

  const updateScore = (courseId: string, score: number) => {
    setCourseScores(prev =>
      prev.map(cs => cs.courseId === courseId ? { ...cs, score } : cs)
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedStudent || !selectedSession || !selectedSemester) {
      toast({
        title: "Error",
        description: "Please select student, session, and semester",
        variant: "destructive",
      });
      return;
    }

    if (courseScores.some(cs => cs.score < 0 || cs.score > 100)) {
      toast({
        title: "Error",
        description: "Scores must be between 0 and 100",
        variant: "destructive",
      });
      return;
    }

    const results = courseScores.map(cs => {
      const course = registeredCourses.find(c => c.id === cs.courseId);
      if (!course) return null;

      return {
        id: Date.now().toString() + Math.random(),
        studentId: selectedStudent,
        courseId: course.id,
        courseCode: course.courseCode,
        courseTitle: course.courseTitle,
        score: cs.score,
        grade: calculateGrade(cs.score),
        unit: course.unit,
        semester: selectedSemester,
        session: selectedSession,
        uploadedBy: adminName,
        uploadedAt: new Date().toISOString(),
      };
    }).filter(Boolean);

    addResults(results as any[]);

    toast({
      title: "Success",
      description: `Results uploaded successfully for ${results.length} course(s)`,
    });

    // Reset form
    setSelectedStudent("");
    setSelectedSemester("");
    setSelectedSession("");
    setRegisteredCourses([]);
    setCourseScores([]);
  };

  const currentYear = new Date().getFullYear();
  const sessions = [
    `${currentYear - 1}/${currentYear}`,
    `${currentYear}/${currentYear + 1}`,
    `${currentYear + 1}/${currentYear + 2}`,
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/30 to-background">
      <header className="border-b bg-card/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Shield className="h-8 w-8 text-primary" />
            <h1 className="text-2xl font-bold text-foreground">Upload Results</h1>
          </div>
          <Button variant="outline" onClick={() => navigate('/admin-dashboard')}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Dashboard
          </Button>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <Card className="p-6">
          <h2 className="text-2xl font-bold text-card-foreground mb-6">Upload Student Results</h2>
          <p className="text-sm text-muted-foreground mb-6">
            Results can only be uploaded for courses that students have registered for.
          </p>

          <form onSubmit={handleSubmit}>
            <div className="grid md:grid-cols-3 gap-4 mb-6">
              <div>
                <Label>Select Student</Label>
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
                <Label>Academic Session</Label>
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
                <Label>Semester</Label>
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
                {registeredCourses.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <p>This student has not registered for any courses in the selected session and semester.</p>
                    <p className="mt-2">Please ensure the student registers for courses first.</p>
                  </div>
                ) : (
                  <>
                    <div className="mb-6">
                      <h3 className="font-semibold mb-4">
                        Registered Courses ({registeredCourses.length})
                      </h3>
                      <div className="rounded-md border">
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>Course Code</TableHead>
                              <TableHead>Course Title</TableHead>
                              <TableHead>Unit</TableHead>
                              <TableHead className="w-32">Score (0-100)</TableHead>
                              <TableHead>Grade</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {registeredCourses.map((course, index) => {
                              const score = courseScores.find(cs => cs.courseId === course.id)?.score || 0;
                              const grade = calculateGrade(score);
                              return (
                                <TableRow key={course.id}>
                                  <TableCell className="font-medium">{course.courseCode}</TableCell>
                                  <TableCell>{course.courseTitle}</TableCell>
                                  <TableCell>{course.unit}</TableCell>
                                  <TableCell>
                                    <Input
                                      type="number"
                                      min="0"
                                      max="100"
                                      value={score}
                                      onChange={(e) => updateScore(course.id, parseFloat(e.target.value) || 0)}
                                      className="w-24"
                                    />
                                  </TableCell>
                                  <TableCell>
                                    <span className={`font-semibold ${
                                      ['A', 'B'].includes(grade) ? 'text-green-600 dark:text-green-400' :
                                      ['C', 'D'].includes(grade) ? 'text-yellow-600 dark:text-yellow-400' :
                                      'text-red-600 dark:text-red-400'
                                    }`}>
                                      {grade}
                                    </span>
                                  </TableCell>
                                </TableRow>
                              );
                            })}
                          </TableBody>
                        </Table>
                      </div>
                    </div>

                    <Button type="submit" className="w-full" size="lg">
                      <Upload className="h-5 w-5 mr-2" />
                      Upload Results
                    </Button>
                  </>
                )}
              </>
            )}
          </form>
        </Card>
      </div>
    </div>
  );
};

export default AdminUploadResults;
