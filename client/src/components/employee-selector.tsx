import { useState } from "react";
import { Check, Plus, Trash2, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Employee } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";

interface EmployeeSelectorProps {
  centerId?: string;
  selectedEmployeeNames: string[];
  onEmployeeSelectionChange: (employeeNames: string[]) => void;
}

export function EmployeeSelector({ centerId, selectedEmployeeNames, onEmployeeSelectionChange }: EmployeeSelectorProps) {
  const [showAddEmployee, setShowAddEmployee] = useState(false);
  const [newEmployeeName, setNewEmployeeName] = useState("");
  const queryClient = useQueryClient();

  const { data: employees = [], isLoading } = useQuery<Employee[]>({
    queryKey: centerId ? ["/api/employees/center", centerId] : ["/api/employees"],
    queryFn: centerId 
      ? () => fetch(`/api/employees/center/${centerId}`).then(res => res.json())
      : undefined,
    enabled: !!centerId,
  });

  const createEmployeeMutation = useMutation({
    mutationFn: (name: string) => {
      if (!centerId) throw new Error("Center ID is required to add employees");
      return apiRequest("POST", "/api/employees", { name, centerId });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/employees"] });
      if (centerId) {
        queryClient.invalidateQueries({ queryKey: ["/api/employees/center", centerId] });
      }
      setNewEmployeeName("");
      setShowAddEmployee(false);
    },
  });

  const deleteEmployeeMutation = useMutation({
    mutationFn: (id: string) => apiRequest("DELETE", `/api/employees/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/employees"] });
      if (centerId) {
        queryClient.invalidateQueries({ queryKey: ["/api/employees/center", centerId] });
      }
    },
  });

  const handleEmployeeToggle = (employeeName: string) => {
    const isSelected = selectedEmployeeNames.includes(employeeName);
    if (isSelected) {
      onEmployeeSelectionChange(selectedEmployeeNames.filter(name => name !== employeeName));
    } else {
      onEmployeeSelectionChange([...selectedEmployeeNames, employeeName]);
    }
  };

  const handleSelectAll = () => {
    if (selectedEmployeeNames.length === employees.length) {
      onEmployeeSelectionChange([]);
    } else {
      onEmployeeSelectionChange(employees.map(emp => emp.name));
    }
  };

  const handleAddEmployee = () => {
    if (newEmployeeName.trim()) {
      createEmployeeMutation.mutate(newEmployeeName.trim());
    }
  };

  const handleRemoveEmployee = (id: string) => {
    deleteEmployeeMutation.mutate(id);
  };

  const isAllSelected = employees.length > 0 && selectedEmployeeNames.length === employees.length;
  const isPartialSelected = selectedEmployeeNames.length > 0 && selectedEmployeeNames.length < employees.length;

  if (!centerId) {
    return (
      <div className="p-3 bg-blue-50 rounded-md">
        <p className="text-sm text-blue-800">
          Veuillez d'abord sélectionner un centre pour voir les employés disponibles.
        </p>
      </div>
    );
  }

  if (isLoading) {
    return <div className="animate-pulse">Loading employees...</div>;
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <Label className="text-sm font-medium">Select Employees</Label>
        <Dialog open={showAddEmployee} onOpenChange={setShowAddEmployee}>
          <DialogTrigger asChild>
            <Button variant="outline" size="sm" className="h-8 text-xs">
              <Plus className="h-3 w-3 mr-1" />
              Add
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Employee</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="employee-name">Employee Name</Label>
                <Input
                  id="employee-name"
                  value={newEmployeeName}
                  onChange={(e) => setNewEmployeeName(e.target.value)}
                  placeholder="Enter employee name..."
                  onKeyDown={(e) => e.key === 'Enter' && handleAddEmployee()}
                />
              </div>
              <div className="flex gap-2">
                <Button 
                  onClick={handleAddEmployee} 
                  className="flex-1"
                  disabled={!newEmployeeName.trim() || createEmployeeMutation.isPending}
                >
                  {createEmployeeMutation.isPending ? "Adding..." : "Add Employee"}
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => setShowAddEmployee(false)}
                  className="flex-1"
                >
                  Cancel
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {employees.length > 0 && (
        <div className="space-y-2">
          {/* Select All Option */}
          <div className="flex items-center space-x-2 p-2 bg-gray-50 dark:bg-gray-800 rounded-md border text-sm">
            <Checkbox
              id="select-all"
              checked={isAllSelected}
              onCheckedChange={handleSelectAll}
            />
            <Label htmlFor="select-all" className="font-medium cursor-pointer flex-1 text-sm">
              <Users className="h-3 w-3 inline mr-1" />
              Select All ({employees.length})
            </Label>
            <span className="text-xs text-gray-500">
              {selectedEmployeeNames.length} selected
            </span>
          </div>

          {/* Individual Employee Options */}
          <div className="space-y-1 max-h-40 overflow-y-auto border rounded-md p-2 bg-white dark:bg-gray-900">
            {employees.map((employee) => (
              <div key={employee.id} className="flex items-center space-x-2 p-1 hover:bg-gray-50 dark:hover:bg-gray-800 rounded-sm group text-sm">
                <Checkbox
                  id={`employee-${employee.id}`}
                  checked={selectedEmployeeNames.includes(employee.name)}
                  onCheckedChange={() => handleEmployeeToggle(employee.name)}
                />
                <Label 
                  htmlFor={`employee-${employee.id}`} 
                  className="flex-1 cursor-pointer text-sm"
                >
                  {employee.name}
                </Label>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleRemoveEmployee(employee.id)}
                  className="opacity-0 group-hover:opacity-100 transition-opacity h-6 w-6 p-1"
                  disabled={deleteEmployeeMutation.isPending}
                >
                  <Trash2 className="h-3 w-3 text-red-500" />
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}

      {employees.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          <Users className="h-12 w-12 mx-auto mb-3 text-gray-300" />
          <p>No employees added yet</p>
          <p className="text-sm">Click "Add Employee" to get started</p>
        </div>
      )}

      {selectedEmployeeNames.length > 0 && (
        <div className="p-2 bg-green-50 dark:bg-green-900/20 rounded-md border border-green-200 dark:border-green-800">
          <div className="flex items-center text-xs">
            <Check className="h-3 w-3 text-green-600 mr-1" />
            <span className="font-medium text-green-800 dark:text-green-200">
              {selectedEmployeeNames.length} selected: {selectedEmployeeNames.slice(0, 3).join(", ")}
              {selectedEmployeeNames.length > 3 && ` +${selectedEmployeeNames.length - 3} more`}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}