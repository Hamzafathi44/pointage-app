import { useState, useEffect } from "react";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { TimeEntry } from "@shared/schema";
import { localStorage } from "@/lib/storage";
import { formatHours, getDurationInMs, getDayStart, getWeekStart, isToday, isThisWeek } from "@/lib/time-utils";

export default function HeuresScreen() {
  const [timeEntries, setTimeEntries] = useState<TimeEntry[]>([]);

  useEffect(() => {
    const entries = localStorage.getTimeEntries();
    setTimeEntries(entries);
  }, []);

  const getTodayHours = () => {
    const today = getDayStart(new Date());
    const todayEntries = timeEntries.filter(entry => {
      const entryDate = new Date(entry.checkInTime);
      return isToday(entryDate);
    });

    const totalMs = todayEntries.reduce((total, entry) => {
      if (entry.checkOutTime) {
        return total + getDurationInMs(new Date(entry.checkInTime), new Date(entry.checkOutTime));
      } else if (entry.isActive) {
        return total + getDurationInMs(new Date(entry.checkInTime));
      }
      return total;
    }, 0);

    return formatHours(totalMs);
  };

  const getTodayOvertime = () => {
    const todayEntries = timeEntries.filter(entry => {
      const entryDate = new Date(entry.checkInTime);
      return isToday(entryDate);
    });

    const totalOvertimeMs = todayEntries.reduce((total, entry) => {
      if (entry.overtimeHours && entry.overtimeHours !== "00:00:00") {
        const [hours, minutes, seconds] = entry.overtimeHours.split(':').map(Number);
        const overtimeMs = (hours * 60 * 60 + minutes * 60 + seconds) * 1000;
        return total + overtimeMs;
      }
      return total;
    }, 0);

    return formatHours(totalOvertimeMs);
  };

  const getTodaySessions = () => {
    const today = getDayStart(new Date());
    return timeEntries.filter(entry => {
      const entryDate = new Date(entry.checkInTime);
      return isToday(entryDate);
    }).length;
  };

  const getWeeklyHours = () => {
    const weekStart = getWeekStart(new Date());
    const weekEntries = timeEntries.filter(entry => {
      const entryDate = new Date(entry.checkInTime);
      return isThisWeek(entryDate);
    });

    const totalMs = weekEntries.reduce((total, entry) => {
      if (entry.checkOutTime) {
        return total + getDurationInMs(new Date(entry.checkInTime), new Date(entry.checkOutTime));
      } else if (entry.isActive) {
        return total + getDurationInMs(new Date(entry.checkInTime));
      }
      return total;
    }, 0);

    return formatHours(totalMs);
  };

  const getWeeklyOvertime = () => {
    const weekEntries = timeEntries.filter(entry => {
      const entryDate = new Date(entry.checkInTime);
      return isThisWeek(entryDate);
    });

    const totalOvertimeMs = weekEntries.reduce((total, entry) => {
      if (entry.overtimeHours && entry.overtimeHours !== "00:00:00") {
        const [hours, minutes, seconds] = entry.overtimeHours.split(':').map(Number);
        const overtimeMs = (hours * 60 * 60 + minutes * 60 + seconds) * 1000;
        return total + overtimeMs;
      }
      return total;
    }, 0);

    return formatHours(totalOvertimeMs);
  };

  const getWeeklyProgress = () => {
    const weeklyHours = parseFloat(getWeeklyHours());
    const targetHours = 40;
    return Math.min((weeklyHours / targetHours) * 100, 100);
  };

  const getDailyBreakdown = () => {
    const weekStart = getWeekStart(new Date());
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
    
    return days.map((dayName, index) => {
      const dayDate = new Date(weekStart);
      dayDate.setDate(weekStart.getDate() + index);
      
      const dayEntries = timeEntries.filter(entry => {
        const entryDate = new Date(entry.checkInTime);
        return entryDate.toDateString() === dayDate.toDateString();
      });

      const totalMs = dayEntries.reduce((total, entry) => {
        if (entry.checkOutTime) {
          return total + getDurationInMs(new Date(entry.checkInTime), new Date(entry.checkOutTime));
        } else if (entry.isActive) {
          return total + getDurationInMs(new Date(entry.checkInTime));
        }
        return total;
      }, 0);

      const hours = formatHours(totalMs);
      const isCurrentDay = isToday(dayDate);

      return {
        name: isCurrentDay ? `Today (${dayName})` : dayName,
        hours,
        isCurrentDay
      };
    });
  };

  const exportWeek = () => {
    const weekStart = getWeekStart(new Date());
    const weekEntries = timeEntries.filter(entry => {
      const entryDate = new Date(entry.checkInTime);
      return isThisWeek(entryDate);
    });
    localStorage.exportToCsv(weekEntries, 'time-entries-week.csv');
  };

  const exportMonth = () => {
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const monthEntries = timeEntries.filter(entry => {
      const entryDate = new Date(entry.checkInTime);
      return entryDate >= monthStart;
    });
    localStorage.exportToCsv(monthEntries, 'time-entries-month.csv');
  };

  const weeklyHours = getWeeklyHours();
  const weeklyProgress = getWeeklyProgress();
  const dailyBreakdown = getDailyBreakdown();

  return (
    <div className="p-6">
      {/* Today's Summary */}
      <Card className="mb-6">
        <CardContent className="pt-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Today's Summary</h3>
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-primary">{getTodayHours()}</div>
              <div className="text-sm text-gray-600">Total Hours</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-secondary">{getTodaySessions()}</div>
              <div className="text-sm text-gray-600">Sessions</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-orange-600">{getTodayOvertime()}</div>
              <div className="text-sm text-gray-600">Heures Supplémentaires</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Weekly Overview */}
      <Card className="mb-6">
        <CardContent className="pt-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">This Week</h3>
          
          {/* Week Progress Bar */}
          <div className="mb-4">
            <div className="flex justify-between text-sm text-gray-600 mb-2">
              <span>{weeklyHours} heures total</span>
              <span>{getWeeklyOvertime()} supplémentaires</span>
            </div>
            <div className="flex justify-between text-sm text-gray-600 mb-2">
              <span>Regular: {Math.max(0, parseFloat(weeklyHours) - parseFloat(getWeeklyOvertime())).toFixed(1)} / 40 hours</span>
              <span>{Math.round(weeklyProgress)}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-primary h-2 rounded-full transition-all duration-300" 
                style={{ width: `${weeklyProgress}%` }}
              ></div>
            </div>
          </div>

          {/* Daily Breakdown */}
          <div className="space-y-2">
            {dailyBreakdown.map((day, index) => (
              <div key={index} className="flex justify-between items-center py-2 border-b border-gray-100">
                <span className={`text-sm font-medium ${
                  day.isCurrentDay ? 'text-primary' : 'text-gray-700'
                }`}>
                  {day.name}
                </span>
                <span className={`text-sm ${
                  day.isCurrentDay ? 'text-primary font-medium' : 'text-gray-900'
                }`}>
                  {day.hours}h
                </span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Export Section */}
      <Card>
        <CardContent className="pt-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Export Data</h3>
          <div className="space-y-3">
            <Button 
              variant="outline" 
              className="w-full"
              onClick={exportWeek}
            >
              <Download className="mr-3 h-4 w-4" />
              Export This Week (CSV)
            </Button>
            <Button 
              variant="outline" 
              className="w-full"
              onClick={exportMonth}
            >
              <Download className="mr-3 h-4 w-4" />
              Export This Month (CSV)
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
