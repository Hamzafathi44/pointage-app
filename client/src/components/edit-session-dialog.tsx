import { useState, useEffect } from "react";
import { Edit, Trash2, Calendar, Clock, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { TimeEntry, Center } from "@shared/schema";
import { EmployeeSelector } from "@/components/employee-selector";
import { apiRequest } from "@/lib/queryClient";

interface EditSessionDialogProps {
  entry: TimeEntry;
  onUpdate: () => void;
  onDelete: (entryId: string) => void;
}

export function EditSessionDialog({ entry, onUpdate, onDelete }: EditSessionDialogProps) {
  const [open, setOpen] = useState(false);
  const [checkInTime, setCheckInTime] = useState(() => {
    const date = new Date(entry.checkInTime);
    return date.toISOString().slice(0, 16); // Format for datetime-local input
  });
  const [checkOutTime, setCheckOutTime] = useState(() => {
    if (!entry.checkOutTime) return "";
    const date = new Date(entry.checkOutTime);
    return date.toISOString().slice(0, 16);
  });
  const [selectedCenterId, setSelectedCenterId] = useState("");
  const [selectedEmployeeNames, setSelectedEmployeeNames] = useState<string[]>(entry.employeeNames || []);
  const [note, setNote] = useState(entry.note || "");

  const queryClient = useQueryClient();

  // Fetch centers
  const { data: centers = [] } = useQuery<Center[]>({
    queryKey: ['/api/centers'],
    staleTime: 5 * 60 * 1000,
  });

  // Set initial center based on entry section
  useEffect(() => {
    if (entry.section && centers.length > 0) {
      const matchingCenter = centers.find(c => c.name === entry.section);
      if (matchingCenter) {
        setSelectedCenterId(matchingCenter.id);
      }
    }
  }, [entry.section, centers]);

  // Check authorization
  const checkModificationAuth = () => {
    const enabled = localStorage.getItem("modificationEnabled");
    const time = localStorage.getItem("modificationTime");
    if (enabled && time) {
      const timeElapsed = Date.now() - parseInt(time);
      return timeElapsed < 30 * 60 * 1000; // 30 minutes
    }
    return false;
  };

  const checkDeleteAuth = () => {
    const enabled = localStorage.getItem("deleteEnabled");
    const time = localStorage.getItem("deleteTime");
    if (enabled && time) {
      const timeElapsed = Date.now() - parseInt(time);
      return timeElapsed < 30 * 60 * 1000; // 30 minutes
    }
    return false;
  };

  const updateMutation = useMutation({
    mutationFn: (updateData: any) => {
      if (!checkModificationAuth()) {
        throw new Error("Code d'autorisation requis pour modifier les sessions.");
      }
      return apiRequest("PATCH", `/api/time-entries/${entry.id}`, updateData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/time-entries'] });
      setOpen(false);
      onUpdate();
    },
    onError: (error: Error) => {
      alert(error.message);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: () => {
      if (!checkDeleteAuth()) {
        throw new Error("Code d'autorisation requis pour supprimer les sessions.");
      }
      // Since we're using localStorage, we'll directly call the delete function
      // instead of making an API call that might not exist
      onDelete(entry.id);
      return Promise.resolve();
    },
    onSuccess: () => {
      setOpen(false);
    },
    onError: (error: Error) => {
      alert(error.message);
    },
  });

  const handleSave = () => {
    const selectedCenter = centers.find(c => c.id === selectedCenterId);
    const centerName = selectedCenter ? selectedCenter.name : entry.section;

    const updateData = {
      checkInTime: new Date(checkInTime).toISOString(),
      checkOutTime: checkOutTime ? new Date(checkOutTime).toISOString() : null,
      section: centerName,
      employeeNames: selectedEmployeeNames.length > 0 ? selectedEmployeeNames : null,
      note: note || null,
      isModified: true,
    };

    updateMutation.mutate(updateData);
  };

  const handleDelete = () => {
    deleteMutation.mutate();
  };

  const formatDisplayTime = (timeString: string) => {
    if (!timeString) return "";
    const date = new Date(timeString);
    return date.toLocaleString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="h-8 w-8 p-0">
          <Edit className="h-3 w-3" />
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Modifier la session</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          {/* Time Controls */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="checkin">Heure d'arrivée</Label>
              <Input
                id="checkin"
                type="datetime-local"
                value={checkInTime}
                onChange={(e) => setCheckInTime(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="checkout">Heure de départ</Label>
              <Input
                id="checkout"
                type="datetime-local"
                value={checkOutTime}
                onChange={(e) => setCheckOutTime(e.target.value)}
              />
            </div>
          </div>

          {/* Center Selection */}
          <div>
            <Label htmlFor="center">CENTRE</Label>
            <Select value={selectedCenterId} onValueChange={setSelectedCenterId}>
              <SelectTrigger>
                <SelectValue placeholder="Sélectionner un centre" />
              </SelectTrigger>
              <SelectContent>
                {centers.map((center) => (
                  <SelectItem key={center.id} value={center.id}>
                    {center.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Employee Selection */}
          <EmployeeSelector
            centerId={selectedCenterId}
            selectedEmployeeNames={selectedEmployeeNames}
            onEmployeeSelectionChange={setSelectedEmployeeNames}
          />

          {/* Note */}
          <div>
            <Label htmlFor="note">Note</Label>
            <Input
              id="note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Ajouter une note..."
            />
          </div>

          {/* Action Buttons */}
          <div className="flex gap-2 pt-4">
            <Button 
              onClick={handleSave} 
              className="flex-1"
              disabled={updateMutation.isPending}
            >
              {updateMutation.isPending ? "Enregistrement..." : "Enregistrer"}
            </Button>
            
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive" size="sm">
                  <Trash2 className="h-4 w-4" />
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Supprimer la session</AlertDialogTitle>
                  <AlertDialogDescription>
                    Êtes-vous sûr de vouloir supprimer cette session? Cette action ne peut pas être annulée.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Annuler</AlertDialogCancel>
                  <AlertDialogAction 
                    onClick={handleDelete}
                    className="bg-red-600 hover:bg-red-700"
                  >
                    Supprimer
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>

            <Button variant="outline" onClick={() => setOpen(false)}>
              Annuler
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}