import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Shield, ArrowLeft, Search, Trash2, Edit } from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { getCurrentUser, getResults, deleteResult, updateResult, Result, getStudents, getCourses } from "@/lib/storage";
import { useToast } from "@/hooks/use-toast";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { calculateGrade } from "@/lib/storage";

const AdminResults = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [searchParams] = useSearchParams();
  const studentIdFilter = searchParams.get('student');
  
  const [results, setResults] = useState<Result[]>([]);
  const [filteredResults, setFilteredResults] = useState<Result[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [semesterFilter, setSemesterFilter] = useState("all");
  const [sessionFilter, setSessionFilter] = useState("all");
  const [editingResult, setEditingResult] = useState<Result | null>(null);
  const [editScore, setEditScore] = useState("");

  useEffect(() => {
    const currentUser = getCurrentUser();
    if (!currentUser || currentUser.type !== 'admin') {
      navigate('/admin-login');
      return;
    }
    
    loadResults();
  }, [navigate]);

  useEffect(() => {
    filterResults();
  }, [results, searchTerm, semesterFilter, sessionFilter, studentIdFilter]);

  const loadResults = () => {
    const allResults = getResults();
    setResults(allResults);
  };

  const filterResults = () => {
    let filtered = [...results];

    if (studentIdFilter) {
      filtered = filtered.filter(r => r.studentId === studentIdFilter);
    }

    if (searchTerm) {
      const students = getStudents();
      filtered = filtered.filter(r => {
        const student = students.find(s => s.id === r.studentId);
        return r.courseCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
               r.courseTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
               student?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
               student?.matricNo.toLowerCase().includes(searchTerm.toLowerCase());
      });
    }

    if (semesterFilter !== "all") {
      filtered = filtered.filter(r => r.semester === semesterFilter);
    }

    if (sessionFilter !== "all") {
      filtered = filtered.filter(r => r.session === sessionFilter);
    }

    setFilteredResults(filtered);
  };

  const handleEditClick = (result: Result) => {
    setEditingResult(result);
    setEditScore(result.score.toString());
  };

  const handleSaveEdit = () => {
    if (editingResult && editScore) {
      const score = parseFloat(editScore);
      if (score < 0 || score > 100) {
        toast({
          title: "Invalid Score",
          description: "Score must be between 0 and 100",
          variant: "destructive",
        });
        return;
      }

      const grade = calculateGrade(score);
      updateResult(editingResult.id, { score, grade });
      
      toast({
        title: "Success",
        description: "Result updated successfully",
      });
      
      loadResults();
      setEditingResult(null);
    }
  };

  const handleDeleteResult = (result: Result) => {
    if (confirm(`Are you sure you want to delete the result for ${result.courseCode}?`)) {
      deleteResult(result.id);
      toast({
        title: "Result Deleted",
        description: "Result has been permanently deleted",
        variant: "destructive",
      });
      loadResults();
    }
  };

  const getStudentName = (studentId: string) => {
    const students = getStudents();
    return students.find(s => s.id === studentId)?.name || "Unknown";
  };

  const getStudentMatricNo = (studentId: string) => {
    const students = getStudents();
    return students.find(s => s.id === studentId)?.matricNo || "Unknown";
  };

  const semesters = [...new Set(results.map(r => r.semester))];
  const sessions = [...new Set(results.map(r => r.session))];

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/30 to-background">
      <header className="border-b bg-card/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button variant="ghost" onClick={() => navigate('/admin-dashboard')}>
                <ArrowLeft className="h-4 w-4" />
              </Button>
              <Shield className="h-6 w-6 text-primary" />
              <h1 className="text-2xl font-bold text-foreground">Manage Results</h1>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Filters */}
        <Card className="p-6 mb-6">
          <div className="grid gap-4 md:grid-cols-4">
            <div className="space-y-2">
              <Label>Search</Label>
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by student, course..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Semester</Label>
              <Select value={semesterFilter} onValueChange={setSemesterFilter}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Semesters</SelectItem>
                  {semesters.map(sem => (
                    <SelectItem key={sem} value={sem}>{sem}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Session</Label>
              <Select value={sessionFilter} onValueChange={setSessionFilter}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Sessions</SelectItem>
                  {sessions.map(sess => (
                    <SelectItem key={sess} value={sess}>{sess}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>&nbsp;</Label>
              <Button 
                variant="outline" 
                className="w-full"
                onClick={() => {
                  setSearchTerm("");
                  setSemesterFilter("all");
                  setSessionFilter("all");
                }}
              >
                Clear Filters
              </Button>
            </div>
          </div>
        </Card>

        {/* Results Table */}
        <Card className="p-6">
          <h2 className="text-xl font-bold mb-4">All Results ({filteredResults.length})</h2>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Student Name</TableHead>
                  <TableHead>Matric No</TableHead>
                  <TableHead>Course Code</TableHead>
                  <TableHead>Course Title</TableHead>
                  <TableHead>Score</TableHead>
                  <TableHead>Grade</TableHead>
                  <TableHead>Unit</TableHead>
                  <TableHead>Semester</TableHead>
                  <TableHead>Session</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredResults.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={10} className="text-center py-8 text-muted-foreground">
                      No results found
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredResults.map((result) => (
                    <TableRow key={result.id}>
                      <TableCell>{getStudentName(result.studentId)}</TableCell>
                      <TableCell>{getStudentMatricNo(result.studentId)}</TableCell>
                      <TableCell className="font-medium">{result.courseCode}</TableCell>
                      <TableCell>{result.courseTitle}</TableCell>
                      <TableCell>{result.score}</TableCell>
                      <TableCell>
                        <span className={`font-bold ${result.grade === 'F' ? 'text-destructive' : 'text-primary'}`}>
                          {result.grade}
                        </span>
                      </TableCell>
                      <TableCell>{result.unit}</TableCell>
                      <TableCell>{result.semester}</TableCell>
                      <TableCell>{result.session}</TableCell>
                      <TableCell className="text-right">
                        <TooltipProvider>
                          <div className="flex justify-end gap-2">
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => handleEditClick(result)}
                                >
                                  <Edit className="h-4 w-4" />
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent>
                                <p>Edit result score</p>
                              </TooltipContent>
                            </Tooltip>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button
                                  size="sm"
                                  variant="destructive"
                                  onClick={() => handleDeleteResult(result)}
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent>
                                <p>Delete result permanently</p>
                              </TooltipContent>
                            </Tooltip>
                          </div>
                        </TooltipProvider>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </Card>
      </div>

      {/* Edit Dialog */}
      <Dialog open={!!editingResult} onOpenChange={() => setEditingResult(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Result</DialogTitle>
            <DialogDescription>
              Update the score for this result. Grade will be calculated automatically.
            </DialogDescription>
          </DialogHeader>
          {editingResult && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Course</Label>
                <Input value={`${editingResult.courseCode} - ${editingResult.courseTitle}`} disabled />
              </div>
              <div className="space-y-2">
                <Label>Student</Label>
                <Input value={getStudentName(editingResult.studentId)} disabled />
              </div>
              <div className="space-y-2">
                <Label>Score (0-100)</Label>
                <Input
                  type="number"
                  min="0"
                  max="100"
                  value={editScore}
                  onChange={(e) => setEditScore(e.target.value)}
                />
              </div>
              <div className="flex gap-2">
                <Button onClick={handleSaveEdit} className="flex-1">
                  Save Changes
                </Button>
                <Button variant="outline" onClick={() => setEditingResult(null)} className="flex-1">
                  Cancel
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminResults;
