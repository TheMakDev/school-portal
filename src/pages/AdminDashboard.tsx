import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Shield, LogOut, Users, FileText, Upload, BookOpen, Eye, Bell, Calendar } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { getCurrentUser, clearCurrentUser, getStudents, getResults, Admin } from "@/lib/storage";
import { useToast } from "@/hooks/use-toast";

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [admin, setAdmin] = useState<Admin | null>(null);
  const [students, setStudents] = useState<any[]>([]);
  const [results, setResults] = useState<any[]>([]);

  useEffect(() => {
    const currentUser = getCurrentUser();
    if (!currentUser || currentUser.type !== 'admin') {
      navigate('/admin-login');
      return;
    }
    
    const adminData = currentUser.data as Admin;
    setAdmin(adminData);
    setStudents(getStudents());
    setResults(getResults());
  }, [navigate]);

  const handleLogout = () => {
    clearCurrentUser();
    toast({
      title: "Logged Out",
      description: "You have been successfully logged out",
    });
    navigate('/');
  };

  if (!admin) return null;

  const departments = [...new Set(students.map(s => s.department))];

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/30 to-background">
      {/* Header */}
      <header className="border-b bg-card/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Shield className="h-8 w-8 text-primary" />
            <h1 className="text-2xl font-bold text-foreground">Admin Portal</h1>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground">Welcome, {admin.name}</span>
            <Button variant="outline" onClick={handleLogout}>
              <LogOut className="h-4 w-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Stats Cards */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <Card className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-primary/10 rounded-lg">
                <Users className="h-6 w-6 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Students</p>
                <p className="text-2xl font-bold text-card-foreground">{students.length}</p>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-secondary/10 rounded-lg">
                <FileText className="h-6 w-6 text-secondary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Results</p>
                <p className="text-2xl font-bold text-card-foreground">{results.length}</p>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-primary/10 rounded-lg">
                <Shield className="h-6 w-6 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Departments</p>
                <p className="text-2xl font-bold text-card-foreground">{departments.length}</p>
              </div>
            </div>
          </Card>
        </div>

        {/* Quick Actions */}
        <h3 className="text-2xl font-bold mb-6 text-foreground">Quick Actions</h3>
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <Card className="p-6 hover:shadow-lg transition-shadow cursor-pointer" onClick={() => navigate('/admin-courses')}>
            <BookOpen className="h-12 w-12 text-primary mb-4" />
            <h4 className="text-xl font-semibold mb-2 text-card-foreground">Manage Courses</h4>
            <p className="text-muted-foreground">
              Add and manage courses by level and department
            </p>
          </Card>

          <Card className="p-6 hover:shadow-lg transition-shadow cursor-pointer" onClick={() => navigate('/admin-students')}>
            <Users className="h-12 w-12 text-primary mb-4" />
            <h4 className="text-xl font-semibold mb-2 text-card-foreground">Manage Students</h4>
            <p className="text-muted-foreground">
              View, edit, and manage all registered students
            </p>
          </Card>

          <Card className="p-6 hover:shadow-lg transition-shadow cursor-pointer" onClick={() => navigate('/admin-student-courses')}>
            <Eye className="h-12 w-12 text-secondary mb-4" />
            <h4 className="text-xl font-semibold mb-2 text-card-foreground">Student Courses</h4>
            <p className="text-muted-foreground">
              View courses registered by each student
            </p>
          </Card>

          <Card className="p-6 hover:shadow-lg transition-shadow cursor-pointer" onClick={() => navigate('/admin-upload-results')}>
            <Upload className="h-12 w-12 text-secondary mb-4" />
            <h4 className="text-xl font-semibold mb-2 text-card-foreground">Upload Results</h4>
            <p className="text-muted-foreground">
              Upload results for registered courses
            </p>
          </Card>

          <Card className="p-6 hover:shadow-lg transition-shadow cursor-pointer" onClick={() => navigate('/admin-results')}>
            <FileText className="h-12 w-12 text-primary mb-4" />
            <h4 className="text-xl font-semibold mb-2 text-card-foreground">View Results</h4>
            <p className="text-muted-foreground">
              View, edit, and export all uploaded results
            </p>
          </Card>

          <Card className="p-6 hover:shadow-lg transition-shadow cursor-pointer" onClick={() => navigate('/admin-notifications')}>
            <Bell className="h-12 w-12 text-primary mb-4" />
            <h4 className="text-xl font-semibold mb-2 text-card-foreground">Notifications</h4>
            <p className="text-muted-foreground">
              Post announcements and notifications to students
            </p>
          </Card>

          <Card className="p-6 hover:shadow-lg transition-shadow cursor-pointer" onClick={() => navigate('/admin-timetables')}>
            <Calendar className="h-12 w-12 text-secondary mb-4" />
            <h4 className="text-xl font-semibold mb-2 text-card-foreground">Timetables</h4>
            <p className="text-muted-foreground">
              Upload exam, test, and class timetables
            </p>
          </Card>
        </div>

        {/* Recent Activity */}
        <Card className="p-6">
          <h4 className="text-xl font-semibold mb-4 text-card-foreground">Recent Students</h4>
          <div className="space-y-3">
            {students.slice(0, 5).map((student) => (
              <div key={student.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                <div>
                  <p className="font-medium text-card-foreground">{student.name}</p>
                  <p className="text-sm text-muted-foreground">{student.matricNo} - {student.department}</p>
                </div>
                <Button size="sm" variant="outline" onClick={() => navigate('/admin-students')}>
                  View
                </Button>
              </div>
            ))}
            {students.length === 0 && (
              <p className="text-center text-muted-foreground py-4">No students registered yet</p>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
};

export default AdminDashboard;
