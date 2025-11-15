import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { GraduationCap } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { getStudentByMatricNo, setCurrentUser } from "@/lib/storage";
import { useToast } from "@/hooks/use-toast";

const StudentLogin = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [matricNo, setMatricNo] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    
    const student = getStudentByMatricNo(matricNo);
    
    if (!student) {
      toast({
        variant: "destructive",
        title: "Login Failed",
        description: "Invalid Matric Number or Password",
      });
      return;
    }
    
    if (student.suspended) {
      toast({
        variant: "destructive",
        title: "Account Suspended",
        description: "Your account has been suspended. Please contact administration.",
      });
      return;
    }
    
    if (student.password !== password) {
      toast({
        variant: "destructive",
        title: "Login Failed",
        description: "Invalid Matric Number or Password",
      });
      return;
    }
    
    setCurrentUser({ type: 'student', data: student });
    toast({
      title: "Login Successful",
      description: `Welcome back, ${student.name}!`,
    });
    navigate('/student-dashboard');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/30 to-background flex items-center justify-center p-4">
      <Card className="w-full max-w-md p-8">
        <div className="flex items-center justify-center mb-8">
          <GraduationCap className="h-12 w-12 text-primary" />
        </div>
        <h1 className="text-3xl font-bold text-center mb-2 text-card-foreground">Student Login</h1>
        <p className="text-center text-muted-foreground mb-8">
          Access your academic portal
        </p>

        <form onSubmit={handleLogin} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="matricNo">Matric Number</Label>
            <Input
              id="matricNo"
              placeholder="e.g., CSC/2020/001"
              value={matricNo}
              onChange={(e) => setMatricNo(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <Button type="submit" className="w-full">
            Login
          </Button>
        </form>

        <div className="mt-6 text-center space-y-2">
          <p className="text-sm text-muted-foreground">
            Don't have an account?{" "}
            <Button
              variant="link"
              className="p-0 h-auto"
              onClick={() => navigate('/student-signup')}
            >
              Sign up here
            </Button>
          </p>
          <Button
            variant="link"
            className="p-0 h-auto text-sm"
            onClick={() => navigate('/')}
          >
            Back to Home
          </Button>
        </div>
      </Card>
    </div>
  );
};

export default StudentLogin;
