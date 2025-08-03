import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar, Users, ChevronLeft, ChevronRight, MapPin, RotateCcw } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Center, Employee, WorkSchedule } from "@shared/schema";
import { format, startOfWeek, addDays, addWeeks, subWeeks } from "date-fns";

export default function PlanningScreen() {
  const [selectedCenterId, setSelectedCenterId] = useState<string>("");
  const [currentWeek, setCurrentWeek] = useState(() => startOfWeek(new Date(), { weekStartsOn: 1 }));
  const [isRotated, setIsRotated] = useState(false);
  const queryClient = useQueryClient();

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
    staleTime: 0, // Make cache more reactive
    refetchInterval: 2000, // Auto-refresh every 2 seconds when focused
  });

  // Toggle work day mutation
  const toggleWorkDayMutation = useMutation({
    mutationFn: ({ employeeId, centerId, date }: { employeeId: string; centerId: string; date: Date }) =>
      apiRequest("POST", "/api/work-schedules/toggle", { employeeId, centerId, date }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/work-schedules/center', selectedCenterId] });
    },
  });

  // Generate week days
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(currentWeek, i));

  // Helper function to check if employee is scheduled on a specific day
  const isEmployeeScheduled = (employeeId: string, date: Date): boolean => {
    const normalizedDate = new Date(date);
    normalizedDate.setHours(0, 0, 0, 0);
    
    const schedule = workSchedules.find(s => 
      s.employeeId === employeeId && 
      new Date(s.date).getTime() === normalizedDate.getTime()
    );
    
    // Debug logging
    if (workSchedules.length > 0) {
      console.log('Work schedules for center:', selectedCenterId, workSchedules);
      console.log('Checking employee:', employeeId, 'for date:', normalizedDate.toISOString());
      console.log('Found schedule:', schedule);
    }
    
    return schedule?.isScheduled ?? false;
  };

  // Count scheduled days for employee in current week
  const getEmployeeWeekDays = (employeeId: string): number => {
    return weekDays.filter(day => isEmployeeScheduled(employeeId, day)).length;
  };

  // Handle day click to toggle schedule
  const handleDayToggle = (employeeId: string, date: Date) => {
    if (!selectedCenterId) return;
    toggleWorkDayMutation.mutate({ employeeId, centerId: selectedCenterId, date });
  };

  // Navigation handlers
  const goToPreviousWeek = () => setCurrentWeek(subWeeks(currentWeek, 1));
  const goToNextWeek = () => setCurrentWeek(addWeeks(currentWeek, 1));
  const goToCurrentWeek = () => setCurrentWeek(startOfWeek(new Date(), { weekStartsOn: 1 }));

  const selectedCenter = centers.find(c => c.id === selectedCenterId);

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Calendar className="h-6 w-6 text-primary" />
          <h1 className="text-2xl font-bold text-gray-900">Planning des Équipes</h1>
        </div>
        {selectedCenterId && (
          <div className="flex gap-2">
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => setIsRotated(!isRotated)}
              className="flex items-center gap-2"
            >
              <RotateCcw className="h-4 w-4" />
              {isRotated ? "Normal" : "Rotation"}
            </Button>
            <Button 
              variant="outline" 
              onClick={goToCurrentWeek}
              className="text-sm"
            >
              Aujourd'hui
            </Button>
          </div>
        )}
      </div>

      {/* Center Selection */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Sélectionner un Centre</CardTitle>
        </CardHeader>
        <CardContent>
          <Select value={selectedCenterId} onValueChange={setSelectedCenterId}>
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
        </CardContent>
      </Card>

      {/* Schedule Calendar */}
      {selectedCenterId && selectedCenter && (
        <>
          {/* Week Navigation */}
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={goToPreviousWeek}
                  className="flex items-center gap-2"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Semaine précédente
                </Button>
                
                <div className="text-center">
                  <h2 className="text-lg font-semibold">
                    {format(currentWeek, 'dd MMM')} - {format(addDays(currentWeek, 6), 'dd MMM yyyy')}
                  </h2>
                  <p className="text-sm text-gray-600">Semaine {format(currentWeek, 'w')}</p>
                </div>
                
                <Button
                  variant="outline"
                  size="sm"
                  onClick={goToNextWeek}
                  className="flex items-center gap-2"
                >
                  Semaine suivante
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Center Schedule */}
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-2">
                <MapPin className="h-5 w-5 text-primary" />
                {selectedCenter.name}
                <Badge variant="secondary" className="ml-2">
                  <Users className="h-3 w-3 mr-1" />
                  {employees.length}
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {employees.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <Users className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                  <p>Aucun employé dans ce centre</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <div className="min-w-full">
                    {/* Days Header */}
                    <div className={`grid gap-2 mb-4 ${isRotated ? 'grid-cols-8' : 'grid-cols-9'}`}>
                      <div className="font-medium text-sm text-gray-600">
                        {isRotated ? "Emp." : "Employé"}
                      </div>
                      {weekDays.map((day, index) => (
                        <div key={index} className="text-center">
                          <div className="font-medium text-sm text-gray-900">
                            {format(day, isRotated ? 'E' : 'EEE')}
                          </div>
                          <div className="text-xs text-gray-500">
                            {format(day, 'dd/MM')}
                          </div>
                        </div>
                      ))}
                      {!isRotated && (
                        <div className="text-center font-medium text-sm text-gray-600">
                          Jours
                        </div>
                      )}
                    </div>

                    {/* Employee Rows */}
                    <div className="space-y-3">
                      {employees.map((employee) => {
                        const weekDaysCount = getEmployeeWeekDays(employee.id);
                        
                        return (
                          <div key={employee.id} className={`grid gap-2 items-center ${isRotated ? 'grid-cols-8' : 'grid-cols-9'}`}>
                            {/* Employee Name */}
                            <div className={`font-medium text-sm pr-2 ${isRotated ? 'transform -rotate-45 text-xs w-16 h-16 flex items-center justify-center' : 'truncate'}`}>
                              {isRotated ? employee.name.split(' ')[0] : employee.name}
                            </div>
                            
                            {/* Days */}
                            {weekDays.map((day, dayIndex) => {
                              const isScheduled = isEmployeeScheduled(employee.id, day);
                              const isToday = format(day, 'yyyy-MM-dd') === format(new Date(), 'yyyy-MM-dd');
                              const isWeekend = day.getDay() === 0 || day.getDay() === 6;
                              
                              return (
                                <button
                                  key={dayIndex}
                                  onClick={() => handleDayToggle(employee.id, day)}
                                  disabled={toggleWorkDayMutation.isPending}
                                  className={`
                                    h-10 w-full rounded-md border-2 transition-all duration-200
                                    ${isScheduled 
                                      ? 'bg-green-500 border-green-500 text-white hover:bg-green-600' 
                                      : 'bg-white border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                                    }
                                    ${isToday ? 'ring-2 ring-blue-400' : ''}
                                    ${isWeekend ? 'opacity-50' : ''}
                                    ${toggleWorkDayMutation.isPending ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
                                    focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-1
                                  `}
                                  title={`${employee.name} - ${format(day, 'EEEE dd/MM/yyyy')} - ${isScheduled ? 'Planifié' : 'Non planifié'}`}
                                >
                                  {isScheduled && (
                                    <div className="w-3 h-3 bg-white rounded-full mx-auto" />
                                  )}
                                </button>
                              );
                            })}

                            {/* Days Count */}
                            {!isRotated && (
                              <div className="text-center">
                                <Badge variant={weekDaysCount > 0 ? "default" : "secondary"} className="text-xs">
                                  {weekDaysCount}/7
                                </Badge>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Legend */}
          <Card>
            <CardContent className="p-4">
              <h3 className="font-medium text-sm text-gray-900 mb-3">Légende</h3>
              <div className="flex flex-wrap gap-4 text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-green-500 rounded border"></div>
                  <span>Jour planifié</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-white border-2 border-gray-200 rounded"></div>
                  <span>Jour libre</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-blue-400 rounded"></div>
                  <span>Aujourd'hui</span>
                </div>
                {!isRotated && (
                  <div className="flex items-center gap-2">
                    <Badge variant="default" className="text-xs">3/7</Badge>
                    <span>Nombre de jours travaillés</span>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </>
      )}

      {/* Empty State */}
      {!selectedCenterId && (
        <Card>
          <CardContent className="p-12 text-center">
            <Calendar className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Sélectionnez un centre</h3>
            <p className="text-gray-600">
              Choisissez un centre de travail pour voir et gérer le planning des employés.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}