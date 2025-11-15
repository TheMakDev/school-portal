import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { GraduationCap, ArrowLeft, Calendar, Download } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { getCurrentUser, getTimetables, Timetable } from "@/lib/storage";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

const StudentTimetables = () => {
  const navigate = useNavigate();
  const [timetables, setTimetables] = useState<Timetable[]>([]);

  useEffect(() => {
    const currentUser = getCurrentUser();
    if (!currentUser || currentUser.type !== 'student') {
      navigate('/student-login');
      return;
    }
    
    setTimetables(getTimetables());
  }, [navigate]);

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
            <Button variant="ghost" onClick={() => navigate('/student-dashboard')}>
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <GraduationCap className="h-6 w-6 text-primary" />
            <h1 className="text-2xl font-bold text-foreground">Timetables</h1>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <Card className="p-6">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Available Timetables
          </h2>
          <div className="space-y-4">
            {timetables.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">No timetables available</p>
            ) : (
              timetables.map((timetable) => (
                <Card key={timetable.id} className="p-4 bg-muted/30">
                  <div className="flex items-start gap-4">
                    <Calendar className="h-8 w-8 text-primary flex-shrink-0" />
                    <div className="flex-1">
                      <h3 className="font-bold text-card-foreground text-lg">{timetable.title}</h3>
                      <p className="text-sm text-muted-foreground capitalize">Type: {timetable.type}</p>
                      <p className="text-sm text-muted-foreground">File: {timetable.fileName}</p>
                      <p className="text-xs text-muted-foreground mt-2">
                        Uploaded on {new Date(timetable.uploadedAt).toLocaleString()}
                      </p>
                    </div>
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button onClick={() => handleDownload(timetable)}>
                            <Download className="h-4 w-4 mr-2" />
                            Download
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>Download timetable file</p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </div>
                </Card>
              ))
            )}
          </div>
        </Card>
      </div>
    </div>
  );
};

export default StudentTimetables;
