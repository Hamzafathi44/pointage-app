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
import { TimeEntry, Center } from "@shared/schema";
import { EmployeeSelector } from "@/components/employee-selector";

import { EditSessionDialog } from "@/components/edit-session-dialog";
import { useQuery } from "@tanstack/react-query";

export default function PointageScreen() {
  const { activeEntries, checkIn, checkOut, checkOutAll, isCheckedIn, updateEntryNote, deleteSession } = useTimeTracker();
  const [note, setNote] = useState("");
  const [selectedCenterId, setSelectedCenterId] = useState("");
  const [selectedEmployeeNames, setSelectedEmployeeNames] = useState<string[]>([]);
  const [showCheckInDialog, setShowCheckInDialog] = useState(false);
  const [historyEntries, setHistoryEntries] = useState<TimeEntry[]>([]);

  // Fetch centers from API
  const { data: centers = [] } = useQuery<Center[]>({
    queryKey: ['/api/centers'],
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  const handleCheckIn = async () => {
    const selectedCenter = centers.find(c => c.id === selectedCenterId);
    const centerName = selectedCenter ? selectedCenter.name : undefined;
    await checkIn(note || undefined, centerName, selectedEmployeeNames.length > 0 ? selectedEmployeeNames : undefined);
    setNote("");
    setSelectedCenterId("");
    setSelectedEmployeeNames([]);
    setShowCheckInDialog(false);
  };



  const handleCheckOut = async (entryId?: string) => {
    if (entryId) {
      await checkOut(entryId);
    } else {
      await checkOutAll();
    }
  };

  const handleUpdateNote = (entryId: string, newNote: string) => {
    updateEntryNote(entryId, newNote);
    // Refresh the history entries after update
    const updatedEntries = localStorage.getTimeEntries();
    setHistoryEntries(updatedEntries.slice(0, 5));
  };

  const handleSessionUpdate = () => {
    // Refresh the history entries after session update
    const updatedEntries = localStorage.getTimeEntries();
    setHistoryEntries(updatedEntries.slice(0, 5));
  };

  const handleSessionDelete = async (entryId: string) => {
    // Use the time tracker's delete function for automatic work schedule removal
    await deleteSession(entryId);
    // Refresh the history entries after deletion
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
      return date.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' });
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
                <DialogTitle>Commencer une session</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                {/* Simplified Center Selection */}
                <div>
                  <Label htmlFor="center" className="text-base font-medium">CENTRE</Label>
                  <Select value={selectedCenterId} onValueChange={setSelectedCenterId}>
                    <SelectTrigger className="h-12">
                      <SelectValue placeholder="Choisir un centre de travail" />
                    </SelectTrigger>
                    <SelectContent>
                      {centers.map((center) => (
                        <SelectItem key={center.id} value={center.id} className="py-3">
                          {center.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                {/* Employee Selection */}
                {selectedCenterId && (
                  <EmployeeSelector
                    centerId={selectedCenterId}
                    selectedEmployeeNames={selectedEmployeeNames}
                    onEmployeeSelectionChange={setSelectedEmployeeNames}
                  />
                )}
                
                {/* Optional Note */}
                <div>
                  <Label htmlFor="note" className="text-sm text-gray-600">Note (optionnel)</Label>
                  <Input
                    id="note"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Ajouter une note..."
                  />
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3 pt-2">
                  <Button 
                    onClick={handleCheckIn} 
                    className="flex-1 h-12 bg-green-600 hover:bg-green-700 text-lg font-medium" 
                    disabled={!selectedCenterId}
                  >
                    <LogIn className="mr-2 h-5 w-5" />
                    Commencer
                  </Button>
                  <Button 
                    variant="outline" 
                    onClick={() => setShowCheckInDialog(false)}
                    className="h-12 px-6"
                  >
                    Annuler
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
                          <div title="This session has been modified">
                            <AlertCircle className="ml-2 h-3 w-3 text-amber-500" />
                          </div>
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
                        <EditSessionDialog 
                          entry={entry} 
                          onUpdate={handleSessionUpdate}
                          onDelete={handleSessionDelete}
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
                    <div className="flex gap-1">
                      <EditSessionDialog 
                        entry={entry} 
                        onUpdate={handleSessionUpdate}
                        onDelete={handleSessionDelete}
                      />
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
                  <DialogTitle>Nouvelle session</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="p-3 bg-blue-50 rounded-md">
                    <p className="text-sm text-blue-800">
                      Vous pouvez faire plusieurs sessions simultanément.
                    </p>
                  </div>
                  
                  {/* Simplified Center Selection */}
                  <div>
                    <Label htmlFor="center" className="text-base font-medium">CENTRE</Label>
                    <Select value={selectedCenterId} onValueChange={setSelectedCenterId}>
                      <SelectTrigger className="h-12">
                        <SelectValue placeholder="Choisir un centre de travail" />
                      </SelectTrigger>
                      <SelectContent>
                        {centers.map((center) => (
                          <SelectItem key={center.id} value={center.id} className="py-3">
                            {center.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  
                  {/* Employee Selection */}
                  {selectedCenterId && (
                    <EmployeeSelector
                      centerId={selectedCenterId}
                      selectedEmployeeNames={selectedEmployeeNames}
                      onEmployeeSelectionChange={setSelectedEmployeeNames}
                    />
                  )}
                  
                  {/* Optional Note */}
                  <div>
                    <Label htmlFor="note" className="text-sm text-gray-600">Note (optionnel)</Label>
                    <Input
                      id="note"
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      placeholder="Ajouter une note..."
                    />
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-3 pt-2">
                    <Button 
                      onClick={handleCheckIn} 
                      className="flex-1 h-12 bg-green-600 hover:bg-green-700 text-lg font-medium" 
                      disabled={!selectedCenterId}
                    >
                      <LogIn className="mr-2 h-5 w-5" />
                      Commencer
                    </Button>
                    <Button 
                      variant="outline" 
                      onClick={() => setShowCheckInDialog(false)}
                      className="h-12 px-6"
                    >
                      Annuler
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      )}


    </div>
  );
}
