import { useState } from "react";
import { Edit, Save, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { TimeEntry } from "@shared/schema";

interface EditNoteDialogProps {
  entry: TimeEntry;
  onUpdateNote: (entryId: string, newNote: string) => void;
}

export function EditNoteDialog({ entry, onUpdateNote }: EditNoteDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [noteValue, setNoteValue] = useState(entry.note || "");

  const handleSave = () => {
    onUpdateNote(entry.id, noteValue);
    setIsOpen(false);
  };

  const handleCancel = () => {
    setNoteValue(entry.note || "");
    setIsOpen(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="h-6 w-6 p-1 text-gray-400 hover:text-blue-600"
          onClick={() => setIsOpen(true)}
        >
          <Edit className="h-3 w-3" />
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Edit Session Note</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="text-sm text-gray-600">
            Session: {new Date(entry.checkInTime).toLocaleDateString()} • {entry.duration || "Active"}
          </div>
          <div>
            <Label htmlFor="edit-note">Note</Label>
            <Input
              id="edit-note"
              value={noteValue}
              onChange={(e) => setNoteValue(e.target.value)}
              placeholder="Add a note for this session..."
              className="mt-1"
            />
          </div>
          <div className="flex gap-2">
            <Button onClick={handleSave} className="flex-1">
              <Save className="h-3 w-3 mr-1" />
              Save
            </Button>
            <Button variant="outline" onClick={handleCancel} className="flex-1">
              <X className="h-3 w-3 mr-1" />
              Cancel
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}