import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { GraduationCap, ArrowLeft, Download } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { getCurrentUser, getResultsByStudentId, calculateGPA, Student } from "@/lib/storage";

const StudentResults = () => {
  const navigate = useNavigate();
  const [student, setStudent] = useState<Student | null>(null);
  const [results, setResults] = useState<any[]>([]);
  const [filteredResults, setFilteredResults] = useState<any[]>([]);
  const [selectedSemester, setSelectedSemester] = useState<string>("all");
  const [selectedSession, setSelectedSession] = useState<string>("all");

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
    setFilteredResults(studentResults);
  }, [navigate]);

  useEffect(() => {
    let filtered = results;
    
    if (selectedSemester !== "all") {
      filtered = filtered.filter(r => r.semester === selectedSemester);
    }
    
    if (selectedSession !== "all") {
      filtered = filtered.filter(r => r.session === selectedSession);
    }
    
    setFilteredResults(filtered);
  }, [selectedSemester, selectedSession, results]);

  if (!student) return null;

  const semesters = [...new Set(results.map(r => r.semester))];
  const sessions = [...new Set(results.map(r => r.session))];
  const gpa = calculateGPA(filteredResults);
  const totalUnits = filteredResults.reduce((sum, r) => sum + r.unit, 0);

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/30 to-background">
      {/* Header */}
      <header className="border-b bg-card/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4 flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate('/student-dashboard')}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div className="flex items-center gap-2">
            <GraduationCap className="h-8 w-8 text-primary" />
            <h1 className="text-2xl font-bold text-foreground">Academic Results</h1>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Filters */}
        <Card className="p-6 mb-6">
          <div className="grid md:grid-cols-4 gap-4 items-end">
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Semester</label>
              <Select value={selectedSemester} onValueChange={setSelectedSemester}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Semesters</SelectItem>
                  {semesters.map((sem) => (
                    <SelectItem key={sem} value={sem}>{sem}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Session</label>
              <Select value={selectedSession} onValueChange={setSelectedSession}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Sessions</SelectItem>
                  {sessions.map((sess) => (
                    <SelectItem key={sess} value={sess}>{sess}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <div className="text-sm font-medium text-muted-foreground">GPA</div>
              <div className="text-2xl font-bold text-primary">{gpa.toFixed(2)}</div>
            </div>

            <Button>
              <Download className="h-4 w-4 mr-2" />
              Download PDF
            </Button>
          </div>
        </Card>

        {/* Results Table */}
        <Card className="p-6">
          <h3 className="text-xl font-semibold mb-4 text-card-foreground">
            Results ({filteredResults.length} courses, {totalUnits} units)
          </h3>
          
          {filteredResults.length > 0 ? (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Course Code</TableHead>
                    <TableHead>Course Title</TableHead>
                    <TableHead>Unit</TableHead>
                    <TableHead>Score</TableHead>
                    <TableHead>Grade</TableHead>
                    <TableHead>Semester</TableHead>
                    <TableHead>Session</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredResults.map((result) => (
                    <TableRow key={result.id}>
                      <TableCell className="font-medium">{result.courseCode}</TableCell>
                      <TableCell>{result.courseTitle}</TableCell>
                      <TableCell>{result.unit}</TableCell>
                      <TableCell>{result.score}</TableCell>
                      <TableCell>
                        <span className={`font-bold ${
                          result.grade === 'A' ? 'text-secondary' :
                          result.grade === 'F' ? 'text-destructive' :
                          'text-primary'
                        }`}>
                          {result.grade}
                        </span>
                      </TableCell>
                      <TableCell>{result.semester}</TableCell>
                      <TableCell>{result.session}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              No results found for the selected filters
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};

export default StudentResults;
