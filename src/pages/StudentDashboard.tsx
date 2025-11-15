import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { GraduationCap, LogOut, User, FileText, Award, BookOpen, Bell, Calendar } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { getCurrentUser, clearCurrentUser, getResultsByStudentId, calculateGPA, Student } from "@/lib/storage";
import { useToast } from "@/hooks/use-toast";

const StudentDashboard = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [student, setStudent] = useState<Student | null>(null);
  const [results, setResults] = useState<any[]>([]);
  const [gpa, setGpa] = useState(0);

  useEffect(() => {
    const currentUser = getCurrentUser();
    if (!currentUser || currentUser.type !== 'student') {
      navigate('/student-login');
      return;
    }
    
    const studentData = currentUser.data as Student;
    setStudent(studentData);
    
    const studentResults = getResultsByStudentId(studentData.id);
    setResults(studentResults);
    setGpa(calculateGPA(studentResults));
  }, [navigate]);

  const handleLogout = () => {
    clearCurrentUser();
    toast({
      title: "Logged Out",
      description: "You have been successfully logged out",
    });
    navigate('/');
  };

  if (!student) return null;

  const totalUnits = results.reduce((sum, r) => sum + r.unit, 0);
  const latestSemesterResults = results.filter(r => r.semester === results[results.length - 1]?.semester);

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/30 to-background">
      {/* Header */}
      <header className="border-b bg-card/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <GraduationCap className="h-8 w-8 text-primary" />
            <h1 className="text-2xl font-bold text-foreground">Student Portal</h1>
          </div>
          <Button variant="outline" onClick={handleLogout}>
            <LogOut className="h-4 w-4 mr-2" />
            Logout
          </Button>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Profile Section */}
        <Card className="p-6 mb-8">
          <div className="flex items-start gap-6">
            <Avatar className="h-24 w-24">
              <AvatarFallback className="text-2xl bg-primary text-primary-foreground">
                {student.name.split(' ').map(n => n[0]).join('')}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <h2 className="text-3xl font-bold text-card-foreground mb-2">{student.name}</h2>
              <div className="grid md:grid-cols-2 gap-2 text-muted-foreground">
                <p><strong>Matric No:</strong> {student.matricNo}</p>
                <p><strong>Department:</strong> {student.department}</p>
                <p><strong>Email:</strong> {student.email}</p>
                <p><strong>Year:</strong> Year {student.year}</p>
                <p><strong>Phone:</strong> {student.phone}</p>
              </div>
            </div>
            <Button onClick={() => navigate('/student-profile')}>
              <User className="h-4 w-4 mr-2" />
              Edit Profile
            </Button>
          </div>
        </Card>

        {/* Stats Cards */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <Card className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-primary/10 rounded-lg">
                <FileText className="h-6 w-6 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Courses</p>
                <p className="text-2xl font-bold text-card-foreground">{results.length}</p>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-secondary/10 rounded-lg">
                <Award className="h-6 w-6 text-secondary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Units</p>
                <p className="text-2xl font-bold text-card-foreground">{totalUnits}</p>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-primary/10 rounded-lg">
                <GraduationCap className="h-6 w-6 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">CGPA</p>
                <p className="text-2xl font-bold text-card-foreground">{gpa.toFixed(2)}</p>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-secondary/10 rounded-lg">
                <FileText className="h-6 w-6 text-secondary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Latest GPA</p>
                <p className="text-2xl font-bold text-card-foreground">
                  {calculateGPA(latestSemesterResults).toFixed(2)}
                </p>
              </div>
            </div>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="grid md:grid-cols-3 gap-6">
          <Card className="p-6 hover:shadow-lg transition-shadow cursor-pointer" onClick={() => navigate('/student-course-registration')}>
            <BookOpen className="h-12 w-12 text-primary mb-4" />
            <h3 className="text-xl font-semibold mb-2 text-card-foreground">Course Registration</h3>
            <p className="text-muted-foreground">
              Register for courses for the current semester
            </p>
          </Card>

          <Card className="p-6 hover:shadow-lg transition-shadow cursor-pointer" onClick={() => navigate('/student-results')}>
            <FileText className="h-12 w-12 text-primary mb-4" />
            <h3 className="text-xl font-semibold mb-2 text-card-foreground">View Results</h3>
            <p className="text-muted-foreground">
              Check your academic results by semester and session
            </p>
          </Card>

          <Card className="p-6 hover:shadow-lg transition-shadow cursor-pointer" onClick={() => navigate('/student-profile')}>
            <User className="h-12 w-12 text-secondary mb-4" />
            <h3 className="text-xl font-semibold mb-2 text-card-foreground">Manage Profile</h3>
            <p className="text-muted-foreground">
              Update your personal information and settings
            </p>
          </Card>

          <Card className="p-6 hover:shadow-lg transition-shadow cursor-pointer" onClick={() => navigate('/student-notifications')}>
            <Bell className="h-12 w-12 text-primary mb-4" />
            <h3 className="text-xl font-semibold mb-2 text-card-foreground">Notifications</h3>
            <p className="text-muted-foreground">
              View announcements and important notices
            </p>
          </Card>

          <Card className="p-6 hover:shadow-lg transition-shadow cursor-pointer" onClick={() => navigate('/student-timetables')}>
            <Calendar className="h-12 w-12 text-secondary mb-4" />
            <h3 className="text-xl font-semibold mb-2 text-card-foreground">Timetables</h3>
            <p className="text-muted-foreground">
              Download exam, test, and class timetables
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;
