import { useState, useEffect } from "react";
import { Watch, LogIn, LogOut, StickyNote, CalendarDays, Plus, MapPin, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useTimeTracker } from "@/hooks/use-time-tracker";
import { localStorage } from "@/lib/storage";
import { TimeEntry } from "@shared/schema";

export default function PointageScreen() {
  const { activeEntry, sessionTimer, checkIn, checkOut, isCheckedIn } = useTimeTracker();
  const [note, setNote] = useState("");
  const [selectedSection, setSelectedSection] = useState("");
  const [customSection, setCustomSection] = useState("");
  const [showCheckInDialog, setShowCheckInDialog] = useState(false);
  const [showAddSection, setShowAddSection] = useState(false);
  const [sections, setSections] = useState<string[]>(() => localStorage.getSections());
  const [historyEntries, setHistoryEntries] = useState<TimeEntry[]>([]);

  const handleCheckIn = () => {
    checkIn(note || undefined, selectedSection || undefined);
    setNote("");
    setSelectedSection("");
    setShowCheckInDialog(false);
  };

  const handleAddSection = () => {
    if (customSection.trim()) {
      localStorage.addSection(customSection.trim());
      setSections(localStorage.getSections());
      setSelectedSection(customSection.trim());
      setCustomSection("");
      setShowAddSection(false);
    }
  };



  const handleCheckOut = () => {
    checkOut();
  };

  useEffect(() => {
    const entries = localStorage.getTimeEntries();
    setHistoryEntries(entries.slice(0, 3)); // Show last 3 entries
  }, [isCheckedIn]); // Update history when check-in status changes

  const formatTimeDisplay = (date: Date) => {
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: false
    });
  };

  const formatDateDisplay = (date: Date) => {
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return "Today";
    } else if (date.toDateString() === yesterday.toDateString()) {
      return "Yesterday";
    } else {
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }
  };

  return (
    <div className="p-6">
      {/* Check-In Button (Top) */}
      {!isCheckedIn && (
        <div className="mb-6">
          <Dialog open={showCheckInDialog} onOpenChange={setShowCheckInDialog}>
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
                  <Label htmlFor="section">Work Section</Label>
                  <div className="flex gap-2">
                    <Select value={selectedSection} onValueChange={setSelectedSection}>
                      <SelectTrigger className="flex-1">
                        <SelectValue placeholder="Select a section" />
                      </SelectTrigger>
                      <SelectContent>
                        {sections.map((section) => (
                          <SelectItem key={section} value={section}>
                            {section}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      onClick={() => setShowAddSection(true)}
                    >
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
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
                  <Button onClick={handleCheckIn} className="flex-1" disabled={!selectedSection}>
                    Check In
                  </Button>
                  <Button 
                    variant="outline" 
                    onClick={() => setShowCheckInDialog(false)}
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      )}

      {/* Check-In History Card (when checked out) */}
      {!isCheckedIn && (
        <Card className="mb-6">
          <CardContent className="pt-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Recent Check-ins</h3>
            {historyEntries.length === 0 ? (
              <div className="text-center text-gray-500 py-8">
                <Clock className="mx-auto h-12 w-12 text-gray-300 mb-4" />
                <p>No recent check-ins</p>
                <p className="text-sm">Your check-in history will appear here</p>
              </div>
            ) : (
              <div className="space-y-3">
                {historyEntries.map((entry) => (
                  <div key={entry.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex-1">
                      <div className="flex items-center text-sm text-gray-600 mb-1">
                        <span className="font-medium">{formatDateDisplay(new Date(entry.checkInTime))}</span>
                        <span className="mx-2">•</span>
                        <span>{formatTimeDisplay(new Date(entry.checkInTime))}</span>
                        {entry.checkOutTime && (
                          <>
                            <span className="mx-2">→</span>
                            <span>{formatTimeDisplay(new Date(entry.checkOutTime))}</span>
                          </>
                        )}
                      </div>
                      {entry.section && (
                        <div className="text-xs text-gray-500 flex items-center">
                          <MapPin className="mr-1 h-3 w-3" />
                          {entry.section}
                        </div>
                      )}
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-medium text-primary">
                        {entry.duration ? entry.duration.split(':').slice(0, 2).join(':') : 'Active'}
                      </div>
                      {entry.overtimeHours && entry.overtimeHours !== "00:00:00" && (
                        <div className="text-xs text-orange-600 font-medium">
                          +{entry.overtimeHours.split(':').slice(0, 2).join(':')} OT
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}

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
              <div className="mt-2 p-2 bg-green-50 rounded-md">
                <p className="text-xs text-green-700">
                  ✓ Session continues counting even when app is closed
                </p>
              </div>
              {activeEntry!.section && (
                <p className="text-sm text-gray-500 flex items-center justify-center mt-1">
                  <MapPin className="mr-1 h-3 w-3" />
                  {activeEntry!.section}
                </p>
              )}
              {(() => {
                const [hours, minutes, seconds] = sessionTimer.split(':');
                const currentHours = parseInt(hours);
                if (currentHours >= 9) {
                  const overtimeHours = currentHours - 9;
                  const overtimeTime = `${overtimeHours.toString().padStart(2, '0')}:${minutes}:${seconds}`;
                  return (
                    <div className="mt-3 p-2 bg-orange-100 rounded-md">
                      <p className="text-sm font-medium text-orange-800">Overtime: {overtimeTime}</p>
                      <p className="text-xs text-orange-600">Working over 9 hours - time continues even when app is closed</p>
                    </div>
                  );
                }
                return null;
              })()}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Check Out Button (when checked in) */}
      {isCheckedIn && (
        <div className="mt-6">
          <Button 
            onClick={handleCheckOut}
            className="w-full bg-orange-500 hover:bg-orange-600 text-white py-4 px-6 h-auto font-medium shadow-md transition-colors duration-200"
          >
            <LogOut className="mr-3 h-5 w-5" />
            Check Out
          </Button>
        </div>
      )}

      {/* Add Section Dialog */}
      <Dialog open={showAddSection} onOpenChange={setShowAddSection}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add New Section</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="customSection">Section Name</Label>
              <Input
                id="customSection"
                value={customSection}
                onChange={(e) => setCustomSection(e.target.value)}
                placeholder="Enter new section name..."
              />
            </div>
            <div className="flex gap-2">
              <Button onClick={handleAddSection} className="flex-1" disabled={!customSection.trim()}>
                Add Section
              </Button>
              <Button 
                variant="outline" 
                onClick={() => {
                  setShowAddSection(false);
                  setCustomSection("");
                }}
                className="flex-1"
              >
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
