import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { GraduationCap, ArrowLeft, Bell } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { getCurrentUser, getNotifications, Notification } from "@/lib/storage";

const StudentNotifications = () => {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState<Notification[]>([]);

  useEffect(() => {
    const currentUser = getCurrentUser();
    if (!currentUser || currentUser.type !== 'student') {
      navigate('/student-login');
      return;
    }
    
    setNotifications(getNotifications());
  }, [navigate]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/30 to-background">
      <header className="border-b bg-card/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-4">
            <Button variant="ghost" onClick={() => navigate('/student-dashboard')}>
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <GraduationCap className="h-6 w-6 text-primary" />
            <h1 className="text-2xl font-bold text-foreground">Notifications</h1>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <Card className="p-6">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <Bell className="h-5 w-5" />
            All Notifications
          </h2>
          <div className="space-y-4">
            {notifications.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">No notifications available</p>
            ) : (
              notifications.map((notif) => (
                <Card key={notif.id} className="p-4 bg-muted/30">
                  <h3 className="font-bold text-card-foreground text-lg">{notif.title}</h3>
                  <p className="text-muted-foreground mt-2">{notif.message}</p>
                  <p className="text-xs text-muted-foreground mt-3">
                    Posted on {new Date(notif.createdAt).toLocaleString()}
                  </p>
                </Card>
              ))
            )}
          </div>
        </Card>
      </div>
    </div>
  );
};

export default StudentNotifications;
