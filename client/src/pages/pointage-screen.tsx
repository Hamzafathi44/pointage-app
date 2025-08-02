import { useState } from "react";
import { Watch, LogIn, LogOut, StickyNote, CalendarDays } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useTimeTracker } from "@/hooks/use-time-tracker";

export default function PointageScreen() {
  const { activeEntry, sessionTimer, checkIn, checkOut, isCheckedIn } = useTimeTracker();
  const [note, setNote] = useState("");
  const [showNoteDialog, setShowNoteDialog] = useState(false);

  const handleCheckIn = () => {
    checkIn(note || undefined);
    setNote("");
    setShowNoteDialog(false);
  };

  const handleCheckOut = () => {
    checkOut();
  };

  const getLastActionText = () => {
    if (isCheckedIn) {
      return `Checked in at ${new Date(activeEntry!.checkInTime).toLocaleTimeString('en-US', { 
        hour: '2-digit', 
        minute: '2-digit',
        hour12: false
      })}`;
    }
    return "Currently checked out";
  };

  return (
    <div className="p-6">
      {/* Current Status Card */}
      <Card className="mb-6">
        <CardContent className="pt-6">
          <div className="text-center">
            <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 ${
              isCheckedIn ? 'bg-green-100' : 'bg-gray-100'
            }`}>
              <Watch className={`text-2xl ${
                isCheckedIn ? 'text-green-600' : 'text-gray-400'
              }`} />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {isCheckedIn ? "Currently Checked In" : "Currently Checked Out"}
            </h3>
            <p className="text-sm text-gray-600">
              {getLastActionText()}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Current Session Timer */}
      {isCheckedIn && (
        <Card className="bg-blue-50 mb-6">
          <CardContent className="pt-6">
            <div className="text-center">
              <h4 className="text-sm font-medium text-gray-700 mb-2">Current Session</h4>
              <div className="text-3xl font-bold text-primary mb-2">{sessionTimer}</div>
              <p className="text-sm text-gray-600">
                Started at {new Date(activeEntry!.checkInTime).toLocaleTimeString('en-US', { 
                  hour: '2-digit', 
                  minute: '2-digit',
                  hour12: false
                })}
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Action Buttons */}
      <div className="space-y-4">
        {!isCheckedIn ? (
          <Dialog open={showNoteDialog} onOpenChange={setShowNoteDialog}>
            <DialogTrigger asChild>
              <Button 
                className="w-full bg-green-600 hover:bg-green-700 text-white py-4 px-6 h-auto font-medium shadow-md transition-colors duration-200"
              >
                <LogIn className="mr-3 h-5 w-5" />
                Check In
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Check In</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="note">Note (optional)</Label>
                  <Input
                    id="note"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Add a note for this session..."
                  />
                </div>
                <div className="flex gap-2">
                  <Button onClick={handleCheckIn} className="flex-1">
                    Check In
                  </Button>
                  <Button 
                    variant="outline" 
                    onClick={() => setShowNoteDialog(false)}
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        ) : (
          <Button 
            onClick={handleCheckOut}
            className="w-full bg-orange-500 hover:bg-orange-600 text-white py-4 px-6 h-auto font-medium shadow-md transition-colors duration-200"
          >
            <LogOut className="mr-3 h-5 w-5" />
            Check Out
          </Button>
        )}
      </div>

      {/* Quick Actions */}
      <div className="mt-8 pt-6 border-t border-gray-200">
        <h4 className="text-sm font-medium text-gray-700 mb-4">Quick Actions</h4>
        <div className="grid grid-cols-2 gap-3">
          <Button 
            variant="outline"
            className="flex items-center justify-center py-3 px-4 h-auto"
            onClick={() => setShowNoteDialog(true)}
          >
            <StickyNote className="mr-2 h-4 w-4 text-gray-600" />
            <span className="text-sm font-medium text-gray-700">Add Note</span>
          </Button>
          <Button 
            variant="outline"
            className="flex items-center justify-center py-3 px-4 h-auto"
          >
            <CalendarDays className="mr-2 h-4 w-4 text-gray-600" />
            <span className="text-sm font-medium text-gray-700">Today</span>
          </Button>
        </div>
      </div>
    </div>
  );
}
