import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar, Users, MapPin } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Center, Employee, WorkSchedule } from "@shared/schema";
import { startOfWeek, addDays } from "date-fns";

export default function PlanningScreen() {
  const [selectedCenterId, setSelectedCenterId] = useState<string>("");

  // Fetch centers
  const { data: centers = [] } = useQuery<Center[]>({
    queryKey: ['/api/centers'],
    staleTime: 5 * 60 * 1000,
  });

  // Fetch employees for selected center
  const { data: employees = [] } = useQuery<Employee[]>({
    queryKey: ['/api/employees/center', selectedCenterId],
    queryFn: selectedCenterId 
      ? () => fetch(`/api/employees/center/${selectedCenterId}`).then(res => res.json())
      : undefined,
    enabled: !!selectedCenterId,
    staleTime: 5 * 60 * 1000,
  });

  // Fetch work schedules for selected center
  const { data: workSchedules = [] } = useQuery<WorkSchedule[]>({
    queryKey: ['/api/work-schedules/center', selectedCenterId],
    queryFn: selectedCenterId 
      ? () => fetch(`/api/work-schedules/center/${selectedCenterId}`).then(res => res.json())
      : undefined,
    enabled: !!selectedCenterId,
    staleTime: 5 * 60 * 1000,
  });

  // Generate current week days for counting work days
  const currentWeek = startOfWeek(new Date(), { weekStartsOn: 1 });
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(currentWeek, i));

  // Count total work days for each employee (across all time, not just current week)
  const getEmployeeTotalWorkDays = (employeeId: string): number => {
    return workSchedules.filter(schedule => 
      schedule.employeeId === employeeId && schedule.isScheduled
    ).length;
  };

  const selectedCenter = centers.find(c => c.id === selectedCenterId);

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Calendar className="h-6 w-6 text-primary" />
        <h1 className="text-2xl font-bold text-gray-900">Planning des Équipes</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Section 1: Center Selection */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <MapPin className="h-5 w-5 text-primary" />
              Sélection du Centre
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Select value={selectedCenterId} onValueChange={setSelectedCenterId} data-testid="select-center">
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Choisir un centre de travail..." />
              </SelectTrigger>
              <SelectContent>
                {centers.map((center) => (
                  <SelectItem key={center.id} value={center.id}>
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4" />
                      {center.name}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            
            {selectedCenter && (
              <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                <div className="flex items-center gap-2 text-blue-700">
                  <MapPin className="h-4 w-4" />
                  <span className="font-medium">Centre sélectionné: {selectedCenter.name}</span>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Section 2: Employee List and Work Days */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Users className="h-5 w-5 text-primary" />
              Employés et Jours de Travail
            </CardTitle>
          </CardHeader>
          <CardContent>
            {!selectedCenterId ? (
              <div className="text-center py-8 text-gray-500">
                <Users className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                <p>Sélectionnez un centre pour voir les employés</p>
              </div>
            ) : employees.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <Users className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                <p>Aucun employé dans ce centre</p>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Table Header */}
                <div className="grid grid-cols-2 gap-4 p-3 bg-gray-50 rounded-lg font-medium text-sm text-gray-700">
                  <div>Nom de l'Employé</div>
                  <div className="text-center">Nombre de Jours de Travail</div>
                </div>
                
                {/* Employee Rows */}
                <div className="space-y-2">
                  {employees.map((employee) => {
                    const totalWorkDays = getEmployeeTotalWorkDays(employee.id);
                    
                    return (
                      <div key={employee.id} 
                           className="grid grid-cols-2 gap-4 p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                           data-testid={`employee-row-${employee.id}`}>
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-medium text-sm">
                            {employee.name.charAt(0).toUpperCase()}
                          </div>
                          <span className="font-medium text-gray-900" data-testid={`employee-name-${employee.id}`}>
                            {employee.name}
                          </span>
                        </div>
                        <div className="text-center">
                          <div className="inline-flex items-center gap-2">
                            <span className="text-2xl font-bold text-primary" data-testid={`work-days-${employee.id}`}>
                              {totalWorkDays}
                            </span>
                            <span className="text-sm text-gray-500">jours</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
                
                {/* Summary */}
                <div className="mt-6 p-4 bg-green-50 rounded-lg">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-green-700">
                      <Users className="h-4 w-4" />
                      <span className="font-medium">Total des employés: {employees.length}</span>
                    </div>
                    <div className="text-green-700 font-medium">
                      Total des jours: {employees.reduce((total, emp) => total + getEmployeeTotalWorkDays(emp.id), 0)}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}