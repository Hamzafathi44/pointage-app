import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, Users, MapPin, ChevronDown, ChevronUp, Check, X } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Center, Employee, WorkSchedule } from "@shared/schema";
import { format, startOfWeek, addDays, isToday } from "date-fns";

export default function PlanningScreen() {
  const [selectedCenterId, setSelectedCenterId] = useState<string>("");
  const [expandedEmployeeId, setExpandedEmployeeId] = useState<string | null>(null);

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

  // Generate current week days
  const currentWeek = startOfWeek(new Date(), { weekStartsOn: 1 });
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(currentWeek, i));

  // Count total work days for each employee
  const getEmployeeTotalWorkDays = (employeeId: string): number => {
    return workSchedules.filter(schedule => 
      schedule.employeeId === employeeId && schedule.isScheduled
    ).length;
  };

  // Get specific work dates for an employee
  const getEmployeeWorkDates = (employeeId: string): Date[] => {
    return workSchedules
      .filter(schedule => schedule.employeeId === employeeId && schedule.isScheduled)
      .map(schedule => new Date(schedule.date))
      .sort((a, b) => a.getTime() - b.getTime());
  };

  // Get this week's schedule for an employee
  const getEmployeeWeekSchedule = (employeeId: string): { [key: string]: boolean } => {
    const schedule: { [key: string]: boolean } = {};
    weekDays.forEach(day => {
      const dateStr = format(day, 'yyyy-MM-dd');
      schedule[dateStr] = workSchedules.some(ws => 
        ws.employeeId === employeeId && 
        ws.isScheduled && 
        format(new Date(ws.date), 'yyyy-MM-dd') === dateStr
      );
    });
    return schedule;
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
                <div className="grid grid-cols-3 gap-4 p-3 bg-gray-50 rounded-lg font-medium text-sm text-gray-700">
                  <div>Nom de l'Employé</div>
                  <div className="text-center">Nombre de Jours de Travail</div>
                  <div className="text-right">Actions</div>
                </div>
                
                {/* Employee Rows */}
                <div className="space-y-2">
                  {employees.map((employee) => {
                    const totalWorkDays = getEmployeeTotalWorkDays(employee.id);
                    const isExpanded = expandedEmployeeId === employee.id;
                    const weekSchedule = getEmployeeWeekSchedule(employee.id);
                    const workDates = getEmployeeWorkDates(employee.id);
                    
                    return (
                      <div key={employee.id} className="border border-gray-200 rounded-lg overflow-hidden">
                        {/* Main Employee Row */}
                        <div className="grid grid-cols-3 gap-4 p-3 hover:bg-gray-50 transition-colors"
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
                          <div className="flex justify-end">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setExpandedEmployeeId(isExpanded ? null : employee.id)}
                              className="flex items-center gap-1"
                              data-testid={`expand-employee-${employee.id}`}
                            >
                              {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                              Détails
                            </Button>
                          </div>
                        </div>

                        {/* Expanded Details */}
                        {isExpanded && (
                          <div className="bg-gray-50 p-4 border-t border-gray-200">
                            {/* Current Week Schedule */}
                            <div className="mb-4">
                              <h4 className="font-medium text-sm text-gray-700 mb-2">Semaine Courante:</h4>
                              <div className="grid grid-cols-7 gap-2">
                                {weekDays.map((day, index) => {
                                  const dateStr = format(day, 'yyyy-MM-dd');
                                  const isWorkDay = weekSchedule[dateStr];
                                  const dayIsToday = isToday(day);
                                  
                                  return (
                                    <div key={index} className="text-center">
                                      <div className="text-xs text-gray-500 mb-1">
                                        {format(day, 'EEE')}
                                      </div>
                                      <div className="text-xs text-gray-600 mb-1">
                                        {format(day, 'dd/MM')}
                                      </div>
                                      <div className={`w-8 h-8 mx-auto rounded-full flex items-center justify-center ${
                                        dayIsToday ? 'ring-2 ring-blue-400' : ''
                                      } ${
                                        isWorkDay 
                                          ? 'bg-green-500 text-white' 
                                          : 'bg-red-100 text-red-600'
                                      }`}>
                                        {isWorkDay ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>

                            {/* All Work Days */}
                            <div>
                              <h4 className="font-medium text-sm text-gray-700 mb-2">
                                Tous les Jours de Travail ({workDates.length}):
                              </h4>
                              {workDates.length > 0 ? (
                                <div className="max-h-32 overflow-y-auto">
                                  <div className="flex flex-wrap gap-1">
                                    {workDates.map((date, index) => (
                                      <Badge 
                                        key={index} 
                                        variant={isToday(date) ? "default" : "secondary"}
                                        className="text-xs"
                                      >
                                        {format(date, 'dd/MM/yyyy')}
                                      </Badge>
                                    ))}
                                  </div>
                                </div>
                              ) : (
                                <p className="text-sm text-gray-500">Aucun jour de travail programmé</p>
                              )}
                            </div>
                          </div>
                        )}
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