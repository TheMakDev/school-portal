import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Shield, ArrowLeft, Calendar, Trash2, Upload, Download } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { getCurrentUser, getTimetables, addTimetable, deleteTimetable, Timetable } from "@/lib/storage";
import { useToast } from "@/hooks/use-toast";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

const AdminTimetables = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [timetables, setTimetables] = useState<Timetable[]>([]);
  const [title, setTitle] = useState("");
  const [type, setType] = useState("");
  const [file, setFile] = useState<File | null>(null);

  useEffect(() => {
    const currentUser = getCurrentUser();
    if (!currentUser || currentUser.type !== 'admin') {
      navigate('/admin-login');
      return;
    }
    
    loadTimetables();
  }, [navigate]);

  const loadTimetables = () => {
    setTimetables(getTimetables());
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      const validTypes = [
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'application/vnd.ms-excel',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      ];

      if (!validTypes.includes(selectedFile.type)) {
        toast({
          title: "Invalid File",
          description: "Please upload a PDF, Word document, or Excel file",
          variant: "destructive",
        });
        return;
      }

      setFile(selectedFile);
    }
  };

  const handleUpload = () => {
    if (!title.trim() || !type || !file) {
      toast({
        title: "Error",
        description: "Please fill in all fields and select a file",
        variant: "destructive",
      });
      return;
    }

    // Convert file to base64 for localStorage
    const reader = new FileReader();
    reader.onload = (e) => {
      const currentUser = getCurrentUser();
      const newTimetable: Timetable = {
        id: Date.now().toString(),
        title: title.trim(),
        type,
        fileName: file.name,
        fileUrl: e.target?.result as string,
        uploadedAt: new Date().toISOString(),
        uploadedBy: currentUser?.data.name || "Admin",
      };

      addTimetable(newTimetable);
      toast({
        title: "Success",
        description: "Timetable uploaded successfully",
      });

      setTitle("");
      setType("");
      setFile(null);
      loadTimetables();
    };

    reader.readAsDataURL(file);
  };

  const handleDelete = (id: string) => {
    if (confirm("Are you sure you want to delete this timetable?")) {
      deleteTimetable(id);
      toast({
        title: "Deleted",
        description: "Timetable deleted successfully",
      });
      loadTimetables();
    }
  };

  const handleDownload = (timetable: Timetable) => {
    const link = document.createElement('a');
    link.href = timetable.fileUrl;
    link.download = timetable.fileName;
    link.click();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/30 to-background">
      <header className="border-b bg-card/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-4">
            <Button variant="ghost" onClick={() => navigate('/admin-dashboard')}>
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <Shield className="h-6 w-6 text-primary" />
            <h1 className="text-2xl font-bold text-foreground">Manage Timetables</h1>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="grid gap-6 md:grid-cols-2">
          {/* Upload Timetable */}
          <Card className="p-6">
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
              <Upload className="h-5 w-5" />
              Upload New Timetable
            </h2>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Title</Label>
                <Input
                  id="title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., First Semester Exam 2024"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="type">Type</Label>
                <Select value={type} onValueChange={setType}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="exam">Exam</SelectItem>
                    <SelectItem value="test">Test</SelectItem>
                    <SelectItem value="class">Class</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="file">File (PDF, Word, Excel)</Label>
                <Input
                  id="file"
                  type="file"
                  accept=".pdf,.doc,.docx,.xls,.xlsx"
                  onChange={handleFileChange}
                />
                {file && <p className="text-sm text-muted-foreground">Selected: {file.name}</p>}
              </div>
              <Button onClick={handleUpload} className="w-full">
                Upload Timetable
              </Button>
            </div>
          </Card>

          {/* All Timetables */}
          <Card className="p-6">
            <h2 className="text-xl font-bold mb-4">All Timetables</h2>
            <div className="space-y-4 max-h-[600px] overflow-y-auto">
              {timetables.length === 0 ? (
                <p className="text-muted-foreground text-center py-8">No timetables uploaded yet</p>
              ) : (
                timetables.map((timetable) => (
                  <Card key={timetable.id} className="p-4">
                    <div className="flex items-start gap-4">
                      <Calendar className="h-8 w-8 text-primary flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <h3 className="font-bold text-card-foreground">{timetable.title}</h3>
                        <p className="text-sm text-muted-foreground capitalize">Type: {timetable.type}</p>
                        <p className="text-sm text-muted-foreground">File: {timetable.fileName}</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          Uploaded by {timetable.uploadedBy} on {new Date(timetable.uploadedAt).toLocaleString()}
                        </p>
                      </div>
                      <TooltipProvider>
                        <div className="flex gap-2 flex-shrink-0">
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleDownload(timetable)}
                              >
                                <Download className="h-4 w-4" />
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>
                              <p>Download timetable file</p>
                            </TooltipContent>
                          </Tooltip>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                size="sm"
                                variant="destructive"
                                onClick={() => handleDelete(timetable.id)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>
                              <p>Delete timetable</p>
                            </TooltipContent>
                          </Tooltip>
                        </div>
                      </TooltipProvider>
                    </div>
                  </Card>
                ))
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default AdminTimetables;
