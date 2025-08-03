import { useState, useEffect } from "react";
import { LogIn, LogOut, Plus, MapPin, Clock, StickyNote, Users, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useTimeTracker } from "@/hooks/use-time-tracker";
import { localStorage } from "@/lib/storage";
import { TimeEntry } from "@shared/schema";
import { EmployeeSelector } from "@/components/employee-selector";
import { EditNoteDialog } from "@/components/edit-note-dialog";

export default function PointageScreen() {
  const { activeEntries, checkIn, checkOut, checkOutAll, isCheckedIn, updateEntryNote } = useTimeTracker();
  const [note, setNote] = useState("");
  const [selectedSection, setSelectedSection] = useState("");
  const [customSection, setCustomSection] = useState("");
  const [selectedEmployeeNames, setSelectedEmployeeNames] = useState<string[]>([]);
  const [showCheckInDialog, setShowCheckInDialog] = useState(false);
  const [showAddSection, setShowAddSection] = useState(false);
  const [sections, setSections] = useState<string[]>(() => localStorage.getSections());
  const [historyEntries, setHistoryEntries] = useState<TimeEntry[]>([]);

  const handleCheckIn = () => {
    checkIn(note || undefined, selectedSection || undefined, selectedEmployeeNames.length > 0 ? selectedEmployeeNames : undefined);
    setNote("");
    setSelectedSection("");
    setSelectedEmployeeNames([]);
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



  const handleCheckOut = (entryId?: string) => {
    if (entryId) {
      checkOut(entryId);
    } else {
      checkOutAll();
    }
  };

  const handleUpdateNote = (entryId: string, newNote: string) => {
    updateEntryNote(entryId, newNote);
    // Refresh the history entries after update
    const updatedEntries = localStorage.getTimeEntries();
    setHistoryEntries(updatedEntries.slice(0, 5));
  };

  useEffect(() => {
    const entries = localStorage.getTimeEntries();
    setHistoryEntries(entries.slice(0, 5)); // Show last 5 entries to show multiple sessions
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
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Check In</DialogTitle>
              </DialogHeader>
              <div className="space-y-3">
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
                
                <EmployeeSelector
                  selectedEmployeeNames={selectedEmployeeNames}
                  onEmployeeSelectionChange={setSelectedEmployeeNames}
                />
                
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
            <h3 className="text-lg font-medium text-gray-900 mb-4">Recent Sessions</h3>
            {historyEntries.length === 0 ? (
              <div className="text-center text-gray-500 py-8">
                <Clock className="mx-auto h-12 w-12 text-gray-300 mb-4" />
                <p>No recent sessions</p>
                <p className="text-sm">Your work sessions will appear here</p>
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
                        {entry.isModified && (
                          <AlertCircle className="ml-2 h-3 w-3 text-amber-500" title="This session has been modified" />
                        )}
                      </div>
                      {entry.section && (
                        <div className="text-xs text-gray-500 flex items-center">
                          <MapPin className="mr-1 h-3 w-3" />
                          {entry.section}
                        </div>
                      )}
                      {entry.employeeNames && entry.employeeNames.length > 0 && (
                        <div className="text-xs text-blue-600 flex items-center mt-1">
                          <Users className="mr-1 h-3 w-3" />
                          {entry.employeeNames.length} employee{entry.employeeNames.length > 1 ? 's' : ''}: {entry.employeeNames.slice(0, 2).join(", ")}
                          {entry.employeeNames.length > 2 && ` +${entry.employeeNames.length - 2} more`}
                        </div>
                      )}
                      {entry.note && (
                        <div className="text-xs text-gray-500 flex items-center mt-1">
                          <StickyNote className="mr-1 h-3 w-3" />
                          <span className={entry.isModified ? "text-amber-600" : ""}>{entry.note}</span>
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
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
                      {entry.checkOutTime && (
                        <EditNoteDialog 
                          entry={entry} 
                          onUpdateNote={handleUpdateNote}
                        />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Active Sessions Status */}
      {isCheckedIn && (
        <Card className="bg-green-50 mb-6">
          <CardContent className="pt-6">
            <div className="text-center mb-4">
              <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
                <Clock className="text-2xl text-green-600" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Active Sessions ({activeEntries.length})
              </h3>
              <div className="bg-white p-3 rounded-md border">
                <p className="text-xs text-gray-600">
                  Multiple sessions are running simultaneously. Check out individual sessions or all at once.
                </p>
              </div>
            </div>
            
            <div className="space-y-3">
              {activeEntries.map((entry) => (
                <div key={entry.id} className="bg-white p-4 rounded-lg border">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center text-sm text-gray-600 mb-1">
                        <span className="font-medium">
                          Started: {formatTimeDisplay(new Date(entry.checkInTime))}
                        </span>
                      </div>
                      {entry.section && (
                        <div className="flex items-center text-sm text-gray-600 mb-1">
                          <MapPin className="mr-1 h-3 w-3" />
                          <span className="font-medium">{entry.section}</span>
                        </div>
                      )}
                      {entry.employeeNames && entry.employeeNames.length > 0 && (
                        <div className="flex items-center text-sm text-blue-600 mb-1">
                          <Users className="mr-1 h-3 w-3" />
                          <span className="font-medium">
                            {entry.employeeNames.length} employee{entry.employeeNames.length > 1 ? 's' : ''}: {entry.employeeNames.slice(0, 2).join(", ")}
                            {entry.employeeNames.length > 2 && ` +${entry.employeeNames.length - 2} more`}
                          </span>
                        </div>
                      )}
                      {entry.note && (
                        <div className="flex items-center text-sm text-gray-500">
                          <StickyNote className="mr-1 h-3 w-3" />
                          <span>{entry.note}</span>
                        </div>
                      )}
                    </div>
                    <Button
                      onClick={() => handleCheckOut(entry.id)}
                      size="sm"
                      className="bg-orange-500 hover:bg-orange-600 text-white"
                    >
                      <LogOut className="mr-1 h-3 w-3" />
                      Check Out
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Action Buttons (when checked in) */}
      {isCheckedIn && (
        <div className="mt-6 space-y-3">
          <Button 
            onClick={() => handleCheckOut()}
            className="w-full bg-orange-500 hover:bg-orange-600 text-white py-4 px-6 h-auto font-medium shadow-md transition-colors duration-200"
          >
            <LogOut className="mr-3 h-5 w-5" />
            Check Out All Sessions
          </Button>
          
          <div className="text-center">
            <p className="text-xs text-gray-500 mb-2">Or start a new session:</p>
            <Dialog open={showCheckInDialog} onOpenChange={setShowCheckInDialog}>
              <DialogTrigger asChild>
                <Button 
                  variant="outline"
                  className="w-full py-3 px-4 h-auto font-medium border-2 border-dashed border-gray-300 hover:border-green-500 hover:bg-green-50"
                >
                  <LogIn className="mr-2 h-4 w-4" />
                  Start New Session
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle>Start New Session</DialogTitle>
                </DialogHeader>
                <div className="space-y-3">
                  <div className="p-3 bg-blue-50 rounded-md">
                    <p className="text-sm text-blue-800">
                      You can run multiple sessions simultaneously - each will be tracked separately.
                    </p>
                  </div>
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
                  
                  <EmployeeSelector
                    selectedEmployeeNames={selectedEmployeeNames}
                    onEmployeeSelectionChange={setSelectedEmployeeNames}
                  />
                  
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
                      Start New Session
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
