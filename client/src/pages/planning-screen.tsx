import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, Users, MapPin, ChevronDown, ChevronUp, Check, X, ChevronLeft, ChevronRight, Trash2, Plus, Edit } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Center, Employee, WorkSchedule } from "@shared/schema";
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isToday, addMonths, subMonths, isSameDay, startOfWeek, addDays } from "date-fns";

export default function PlanningScreen() {
  const [selectedCenterId, setSelectedCenterId] = useState<string>("");
  const [expandedEmployeeId, setExpandedEmployeeId] = useState<string | null>(null);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [isSessionDialogOpen, setIsSessionDialogOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [selectedEmployees, setSelectedEmployees] = useState<string[]>([]);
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
    staleTime: 5 * 60 * 1000,
  });

  // Generate month days
  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const monthDays = eachDayOfInterval({ start: monthStart, end: monthEnd });

  // Delete session mutation - removes all work schedules for a specific date
  const deleteSessionMutation = useMutation({
    mutationFn: async (date: Date) => {
      const dateStr = format(date, 'yyyy-MM-dd');
      return apiRequest("DELETE", `/api/work-schedules/session/${dateStr}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/work-schedules/center', selectedCenterId] });
    },
  });

  // Manage work schedule mutation
  const manageScheduleMutation = useMutation({
    mutationFn: async ({ date, employeeIds }: { date: Date; employeeIds: string[] }) => {
      const dateString = format(date, 'yyyy-MM-dd');
      
      // First, delete all existing schedules for this date
      await fetch(`/api/work-schedules/session/${dateString}`, {
        method: 'DELETE',
      });
      
      // Then create new schedules for selected employees
      for (const employeeId of employeeIds) {
        await fetch('/api/work-schedules/ensure', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            employeeId,
            centerId: selectedCenterId,
            date: dateString,
          }),
        });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/work-schedules/center', selectedCenterId] });
      setIsSessionDialogOpen(false);
      setSelectedEmployees([]);
    },
  });

  // Check authorization for modifications
  const checkModificationAuth = () => {
    const enabled = localStorage.getItem("modificationEnabled");
    const time = localStorage.getItem("modificationTime");
    if (enabled && time) {
      const timeElapsed = Date.now() - parseInt(time);
      return timeElapsed < 30 * 60 * 1000; // 30 minutes
    }
    return false;
  };

  // Add single day for employee mutation
  const addDayMutation = useMutation({
    mutationFn: async ({ employeeId, date }: { employeeId: string; date: Date }) => {
      if (!checkModificationAuth()) {
        throw new Error("Code d'autorisation requis pour modifier les sessions.");
      }
      
      const dateString = format(date, 'yyyy-MM-dd');
      return await fetch('/api/work-schedules/ensure', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          employeeId,
          centerId: selectedCenterId,
          date: dateString,
        }),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/work-schedules/center', selectedCenterId] });
    },
    onError: (error: Error) => {
      alert(error.message);
    },
  });

  // Remove single day for employee mutation
  const removeDayMutation = useMutation({
    mutationFn: async ({ employeeId, date }: { employeeId: string; date: Date }) => {
      if (!checkModificationAuth()) {
        throw new Error("Code d'autorisation requis pour modifier les sessions.");
      }
      
      const dateString = format(date, 'yyyy-MM-dd');
      
      // Find the specific schedule to delete
      const schedule = workSchedules.find(ws => 
        ws.employeeId === employeeId && 
        format(new Date(ws.date), 'yyyy-MM-dd') === dateString
      );
      
      if (schedule) {
        return await fetch(`/api/work-schedules/${schedule.id}`, {
          method: 'DELETE',
        });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/work-schedules/center', selectedCenterId] });
    },
    onError: (error: Error) => {
      alert(error.message);
    },
  });

  // Handle session management
  const handleManageSession = () => {
    if (!checkModificationAuth()) {
      alert("Code d'autorisation requis pour modifier les sessions. Utilisez le menu pour activer le mode modification.");
      return;
    }
    
    if (selectedDate && selectedEmployees.length > 0) {
      manageScheduleMutation.mutate({
        date: selectedDate,
        employeeIds: selectedEmployees,
      });
    }
  };

  const handleEmployeeToggle = (employeeId: string) => {
    setSelectedEmployees(prev => 
      prev.includes(employeeId) 
        ? prev.filter(id => id !== employeeId)
        : [...prev, employeeId]
    );
  };

  const openSessionDialog = (date?: Date) => {
    if (date) {
      setSelectedDate(date);
      // Pre-select employees already working on this date
      const workingEmployees = getEmployeesWorkingOnDate(date);
      setSelectedEmployees(workingEmployees.map(emp => emp.id));
    } else {
      setSelectedDate(new Date());
      setSelectedEmployees([]);
    }
    setIsSessionDialogOpen(true);
  };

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

  // Get month schedule for an employee
  const getEmployeeMonthSchedule = (employeeId: string): { [key: string]: boolean } => {
    const schedule: { [key: string]: boolean } = {};
    monthDays.forEach(day => {
      const dateStr = format(day, 'yyyy-MM-dd');
      schedule[dateStr] = workSchedules.some(ws => 
        ws.employeeId === employeeId && 
        ws.isScheduled && 
        format(new Date(ws.date), 'yyyy-MM-dd') === dateStr
      );
    });
    return schedule;
  };

  // Get employees working on a specific date
  const getEmployeesWorkingOnDate = (date: Date): Employee[] => {
    const dateStr = format(date, 'yyyy-MM-dd');
    const workingEmployeeIds = workSchedules
      .filter(ws => ws.isScheduled && format(new Date(ws.date), 'yyyy-MM-dd') === dateStr)
      .map(ws => ws.employeeId);
    
    return employees.filter(emp => workingEmployeeIds.includes(emp.id));
  };

  // Navigation handlers
  const goToPreviousMonth = () => setCurrentMonth(subMonths(currentMonth, 1));
  const goToNextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));
  const goToCurrentMonth = () => setCurrentMonth(new Date());

  const selectedCenter = centers.find(c => c.id === selectedCenterId);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="p-3 bg-blue-600 rounded-full">
              <Calendar className="h-8 w-8 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900">Planning des Équipes</h1>
          </div>
          <p className="text-gray-600 text-lg">Gérez les horaires et planifications de vos équipes</p>
        </div>

        {/* Month Navigation */}
        {selectedCenterId && (
          <Card className="shadow-lg border-0 bg-white/90 backdrop-blur-sm">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <Button
                  variant="outline"
                  size="lg"
                  onClick={goToPreviousMonth}
                  className="flex items-center gap-2 hover:bg-blue-50 border-blue-200"
                  data-testid="previous-month"
                >
                  <ChevronLeft className="h-5 w-5" />
                  Mois précédent
                </Button>
                
                <div className="text-center">
                  <h2 className="text-2xl font-bold text-gray-900 capitalize">
                    {format(currentMonth, 'MMMM yyyy')}
                  </h2>
                  <p className="text-blue-600 font-medium">{monthDays.length} jours ce mois</p>
                </div>
                
                <div className="flex items-center gap-3">
                  <Button
                    variant="default"
                    size="lg"
                    onClick={() => openSessionDialog()}
                    className="flex items-center gap-2 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 shadow-lg"
                    data-testid="manage-session"
                  >
                    <Plus className="h-5 w-5" />
                    Gérer Session
                  </Button>
                  <Button
                    variant="outline"
                    size="lg"
                    onClick={goToCurrentMonth}
                    className="hover:bg-blue-50 border-blue-200"
                    data-testid="current-month"
                  >
                    Aujourd'hui
                  </Button>
                  <Button
                    variant="outline"
                    size="lg"
                    onClick={goToNextMonth}
                    className="flex items-center gap-2 hover:bg-blue-50 border-blue-200"
                    data-testid="next-month"
                  >
                    Mois suivant
                    <ChevronRight className="h-5 w-5" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Center Selection */}
          <div className="lg:col-span-1">
            <Card className="shadow-lg border-0 bg-white/90 backdrop-blur-sm">
              <CardHeader className="pb-4">
                <CardTitle className="text-xl flex items-center gap-3">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <MapPin className="h-6 w-6 text-blue-600" />
                  </div>
                  Centres de Travail
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Select value={selectedCenterId} onValueChange={setSelectedCenterId} data-testid="select-center">
                  <SelectTrigger className="w-full h-12 text-lg border-2 border-gray-200 focus:border-blue-500">
                    <SelectValue placeholder="Choisir un centre..." />
                  </SelectTrigger>
                  <SelectContent>
                    {centers.map((center) => (
                      <SelectItem key={center.id} value={center.id}>
                        {center.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                {selectedCenter && (
                  <div className="mt-6 p-6 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border border-blue-200">
                    <h3 className="font-semibold text-blue-900 mb-3 flex items-center gap-2">
                      <Check className="h-5 w-5 text-green-600" />
                      Centre Actif
                    </h3>
                    <p className="text-blue-800 font-medium text-lg">{selectedCenter.name}</p>
                    <div className="mt-3 flex items-center gap-2">
                      <Users className="h-4 w-4 text-blue-600" />
                      <span className="text-blue-600 font-medium">
                        {employees.length} employé(s) assigné(s)
                      </span>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Employee Planning Section */}
          <div className="lg:col-span-2">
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
                    const monthSchedule = getEmployeeMonthSchedule(employee.id);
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
                          <div className="flex justify-end gap-2">
                            {/* Quick toggle for today */}
                            <Button
                              variant={monthSchedule[format(new Date(), 'yyyy-MM-dd')] ? "default" : "outline"}
                              size="sm"
                              onClick={() => {
                                const today = new Date();
                                const todayStr = format(today, 'yyyy-MM-dd');
                                if (monthSchedule[todayStr]) {
                                  removeDayMutation.mutate({ employeeId: employee.id, date: today });
                                } else {
                                  addDayMutation.mutate({ employeeId: employee.id, date: today });
                                }
                              }}
                              disabled={addDayMutation.isPending || removeDayMutation.isPending}
                              className="flex items-center gap-1"
                              data-testid={`toggle-today-${employee.id}`}
                              title={monthSchedule[format(new Date(), 'yyyy-MM-dd')] ? "Retirer aujourd'hui" : "Ajouter aujourd'hui"}
                            >
                              {monthSchedule[format(new Date(), 'yyyy-MM-dd')] ? (
                                <X className="h-3 w-3" />
                              ) : (
                                <Plus className="h-3 w-3" />
                              )}
                              Aujourd'hui
                            </Button>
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
                            {/* Current Month Schedule */}
                            <div className="mb-4">
                              <div className="flex items-center justify-between mb-2">
                                <h4 className="font-medium text-sm text-gray-700">
                                  {format(currentMonth, 'MMMM yyyy')}:
                                </h4>
                                <div className="flex items-center gap-4 text-xs text-gray-500">
                                  <div className="flex items-center gap-1">
                                    <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                                    <span>Travaille</span>
                                  </div>
                                  <div className="flex items-center gap-1">
                                    <div className="w-3 h-3 bg-red-100 rounded-full border border-red-300"></div>
                                    <span>Libre</span>
                                  </div>
                                  <span className="text-gray-400">• Cliquez pour modifier</span>
                                </div>
                              </div>
                              <div className="overflow-x-auto">
                                <div className="flex gap-2 min-w-max pb-2">
                                  {monthDays.map((day, index) => {
                                    const dateStr = format(day, 'yyyy-MM-dd');
                                    const isWorkDay = monthSchedule[dateStr];
                                    const dayIsToday = isToday(day);
                                    
                                    return (
                                      <div key={index} className="flex-shrink-0 text-center">
                                        <div className="text-xs text-gray-500 mb-1">
                                          {format(day, 'EEE')}
                                        </div>
                                        <div className="text-xs text-gray-600 mb-1">
                                          {format(day, 'dd/MM')}
                                        </div>
                                        <button
                                          onClick={() => {
                                            if (isWorkDay) {
                                              removeDayMutation.mutate({ employeeId: employee.id, date: day });
                                            } else {
                                              addDayMutation.mutate({ employeeId: employee.id, date: day });
                                            }
                                          }}
                                          disabled={addDayMutation.isPending || removeDayMutation.isPending}
                                          className={`w-8 h-8 mx-auto rounded-full flex items-center justify-center transition-all hover:scale-110 ${
                                            dayIsToday ? 'ring-2 ring-blue-400' : ''
                                          } ${
                                            isWorkDay 
                                              ? 'bg-green-500 hover:bg-green-600 text-white' 
                                              : 'bg-red-100 hover:bg-green-100 text-red-600 hover:text-green-600'
                                          } ${
                                            addDayMutation.isPending || removeDayMutation.isPending 
                                              ? 'opacity-50 cursor-not-allowed' 
                                              : 'cursor-pointer'
                                          }`}
                                          title={isWorkDay ? 'Cliquez pour retirer ce jour' : 'Cliquez pour ajouter ce jour'}
                                          data-testid={`toggle-day-${employee.id}-${dateStr}`}
                                        >
                                          {isWorkDay ? <Check className="h-3 w-3" /> : <Plus className="h-3 w-3" />}
                                        </button>
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>
                            </div>

                            {/* All Work Days */}
                            <div>
                              <div className="flex items-center justify-between mb-2">
                                <h4 className="font-medium text-sm text-gray-700">
                                  Tous les Jours de Travail ({workDates.length}):
                                </h4>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => openSessionDialog()}
                                  className="h-6 px-2 text-xs"
                                  data-testid={`add-days-${employee.id}`}
                                >
                                  <Plus className="h-3 w-3 mr-1" />
                                  Ajouter
                                </Button>
                              </div>
                              {workDates.length > 0 ? (
                                <div className="max-h-32 overflow-y-auto">
                                  <div className="flex flex-wrap gap-1">
                                    {workDates.map((date, index) => (
                                      <div 
                                        key={index}
                                        className="flex items-center gap-1 group"
                                      >
                                        <Badge 
                                          variant={isToday(date) ? "default" : "secondary"}
                                          className="text-xs"
                                        >
                                          {format(date, 'dd/MM/yyyy')}
                                        </Badge>
                                        <button
                                          onClick={() => removeDayMutation.mutate({ employeeId: employee.id, date })}
                                          disabled={removeDayMutation.isPending}
                                          className="opacity-0 group-hover:opacity-100 transition-opacity ml-1 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-full p-0.5"
                                          title="Supprimer ce jour"
                                          data-testid={`remove-day-${employee.id}-${format(date, 'yyyy-MM-dd')}`}
                                        >
                                          <X className="h-3 w-3" />
                                        </button>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              ) : (
                                <div className="text-center py-4">
                                  <p className="text-sm text-gray-500 mb-2">Aucun jour de travail programmé</p>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => openSessionDialog()}
                                    className="text-xs"
                                    data-testid={`add-first-days-${employee.id}`}
                                  >
                                    <Plus className="h-3 w-3 mr-1" />
                                    Ajouter des jours
                                  </Button>
                                </div>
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
      </div>

      {/* Session Management Dialog */}
      <Dialog open={isSessionDialogOpen} onOpenChange={setIsSessionDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Gérer Session de Travail</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            {/* Date Selection */}
            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 block">
                Sélectionner la Date
              </label>
              <CalendarComponent
                mode="single"
                selected={selectedDate}
                onSelect={setSelectedDate}
                className="rounded-md border"
                data-testid="session-date-picker"
              />
            </div>

            {/* Employee Selection */}
            {selectedCenterId && (
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">
                  Employés qui travaillent ({selectedEmployees.length} sélectionnés)
                </label>
                <div className="space-y-2 max-h-32 overflow-y-auto border rounded-md p-2">
                  {employees.map((employee) => (
                    <div key={employee.id} className="flex items-center space-x-2">
                      <Checkbox
                        id={employee.id}
                        checked={selectedEmployees.includes(employee.id)}
                        onCheckedChange={() => handleEmployeeToggle(employee.id)}
                        data-testid={`employee-${employee.id}`}
                      />
                      <label 
                        htmlFor={employee.id} 
                        className="text-sm text-gray-700 cursor-pointer flex-1"
                      >
                        {employee.name}
                      </label>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex gap-2 pt-4">
              <Button
                variant="outline"
                onClick={() => setIsSessionDialogOpen(false)}
                className="flex-1"
                data-testid="cancel-session"
              >
                Annuler
              </Button>
              <Button
                onClick={handleManageSession}
                disabled={!selectedDate || selectedEmployees.length === 0 || manageScheduleMutation.isPending}
                className="flex-1"
                data-testid="save-session"
              >
                {manageScheduleMutation.isPending ? 'Sauvegarde...' : 'Sauvegarder'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}