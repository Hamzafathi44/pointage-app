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
  selectedEmployeeNames: string[];
  onEmployeeSelectionChange: (employeeNames: string[]) => void;
}

export function EmployeeSelector({ selectedEmployeeNames, onEmployeeSelectionChange }: EmployeeSelectorProps) {
  const [showAddEmployee, setShowAddEmployee] = useState(false);
  const [newEmployeeName, setNewEmployeeName] = useState("");
  const queryClient = useQueryClient();

  const { data: employees = [], isLoading } = useQuery<Employee[]>({
    queryKey: ["/api/employees"],
  });

  const createEmployeeMutation = useMutation({
    mutationFn: (name: string) => apiRequest("POST", "/api/employees", { name }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/employees"] });
      setNewEmployeeName("");
      setShowAddEmployee(false);
    },
  });

  const deleteEmployeeMutation = useMutation({
    mutationFn: (id: string) => apiRequest("DELETE", `/api/employees/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/employees"] });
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

  if (isLoading) {
    return <div className="animate-pulse">Loading employees...</div>;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Label className="text-base font-medium">Select Employees</Label>
        <Dialog open={showAddEmployee} onOpenChange={setShowAddEmployee}>
          <DialogTrigger asChild>
            <Button variant="outline" size="sm">
              <Plus className="h-4 w-4 mr-1" />
              Add Employee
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
        <div className="space-y-3">
          {/* Select All Option */}
          <div className="flex items-center space-x-2 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg border">
            <Checkbox
              id="select-all"
              checked={isAllSelected}
              onCheckedChange={handleSelectAll}
            />
            <Label htmlFor="select-all" className="font-medium cursor-pointer flex-1">
              <Users className="h-4 w-4 inline mr-2" />
              Select All ({employees.length} employees)
            </Label>
            <span className="text-sm text-gray-500">
              {selectedEmployeeNames.length} selected
            </span>
          </div>

          {/* Individual Employee Options */}
          <div className="space-y-2 max-h-60 overflow-y-auto">
            {employees.map((employee) => (
              <div key={employee.id} className="flex items-center space-x-2 p-2 hover:bg-gray-50 dark:hover:bg-gray-800 rounded-md group">
                <Checkbox
                  id={`employee-${employee.id}`}
                  checked={selectedEmployeeNames.includes(employee.name)}
                  onCheckedChange={() => handleEmployeeToggle(employee.name)}
                />
                <Label 
                  htmlFor={`employee-${employee.id}`} 
                  className="flex-1 cursor-pointer"
                >
                  {employee.name}
                </Label>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleRemoveEmployee(employee.id)}
                  className="opacity-0 group-hover:opacity-100 transition-opacity"
                  disabled={deleteEmployeeMutation.isPending}
                >
                  <Trash2 className="h-4 w-4 text-red-500" />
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
        <div className="p-3 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
          <div className="flex items-center">
            <Check className="h-4 w-4 text-green-600 mr-2" />
            <span className="text-sm font-medium text-green-800 dark:text-green-200">
              {selectedEmployeeNames.length} employee{selectedEmployeeNames.length > 1 ? 's' : ''} selected:
            </span>
          </div>
          <div className="mt-1 text-sm text-green-700 dark:text-green-300">
            {selectedEmployeeNames.join(", ")}
          </div>
        </div>
      )}
    </div>
  );
}