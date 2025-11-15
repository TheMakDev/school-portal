import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { GraduationCap, Users, FileText, Shield } from "lucide-react";
import { useNavigate } from "react-router-dom";

const Landing = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/30 to-background">
      {/* Header */}
      <header className="border-b bg-card/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <GraduationCap className="h-8 w-8 text-primary" />
            <h1 className="text-2xl font-bold text-foreground">School Portal</h1>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" onClick={() => navigate('/student-login')}>
              Student Login
            </Button>
            <Button onClick={() => navigate('/admin-login')}>
              Admin Login
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-20 text-center">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-5xl font-bold text-foreground mb-6">
            Modern School Portal System
          </h2>
          <p className="text-xl text-muted-foreground mb-8">
            Manage academic records, check results, and streamline educational processes with our comprehensive portal system.
          </p>
          <div className="flex gap-4 justify-center">
            <Button size="lg" onClick={() => navigate('/student-signup')}>
              Get Started as Student
            </Button>
            <Button size="lg" variant="outline" onClick={() => navigate('/admin-login')}>
              Access Admin Panel
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="container mx-auto px-4 py-16">
        <h3 className="text-3xl font-bold text-center mb-12 text-foreground">Key Features</h3>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="p-6 hover:shadow-lg transition-shadow">
            <Users className="h-12 w-12 text-primary mb-4" />
            <h4 className="text-xl font-semibold mb-2 text-card-foreground">Student Management</h4>
            <p className="text-muted-foreground">
              Comprehensive student registration, profile management, and tracking system.
            </p>
          </Card>

          <Card className="p-6 hover:shadow-lg transition-shadow">
            <FileText className="h-12 w-12 text-secondary mb-4" />
            <h4 className="text-xl font-semibold mb-2 text-card-foreground">Result Processing</h4>
            <p className="text-muted-foreground">
              Upload, manage, and view academic results with automatic GPA calculation.
            </p>
          </Card>

          <Card className="p-6 hover:shadow-lg transition-shadow">
            <Shield className="h-12 w-12 text-primary mb-4" />
            <h4 className="text-xl font-semibold mb-2 text-card-foreground">Secure Access</h4>
            <p className="text-muted-foreground">
              Role-based access control ensuring data security and privacy.
            </p>
          </Card>

          <Card className="p-6 hover:shadow-lg transition-shadow">
            <GraduationCap className="h-12 w-12 text-secondary mb-4" />
            <h4 className="text-xl font-semibold mb-2 text-card-foreground">Academic Tracking</h4>
            <p className="text-muted-foreground">
              Track academic progress with comprehensive analytics and reporting.
            </p>
          </Card>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t mt-20">
        <div className="container mx-auto px-4 py-8 text-center text-muted-foreground">
          <p>&copy; 2025 School Portal System. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
