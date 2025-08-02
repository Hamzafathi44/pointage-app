import { useState, useEffect } from "react";
import { LogIn, LogOut, Clock, Edit, StickyNote, ChevronDown, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { TimeEntry } from "@shared/schema";
import { localStorage } from "@/lib/storage";
import { isToday, isYesterday, getDurationInMs, formatDuration } from "@/lib/time-utils";

type FilterType = 'today' | 'yesterday' | 'week' | 'month';

export default function HistoryScreen() {
  const [timeEntries, setTimeEntries] = useState<TimeEntry[]>([]);
  const [filter, setFilter] = useState<FilterType>('today');
  const [displayLimit, setDisplayLimit] = useState(10);

  useEffect(() => {
    const entries = localStorage.getTimeEntries();
    setTimeEntries(entries);
  }, []);

  const getFilteredEntries = () => {
    const now = new Date();
    let filtered = timeEntries;

    switch (filter) {
      case 'today':
        filtered = timeEntries.filter(entry => isToday(new Date(entry.checkInTime)));
        break;
      case 'yesterday':
        filtered = timeEntries.filter(entry => isYesterday(new Date(entry.checkInTime)));
        break;
      case 'week':
        const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        filtered = timeEntries.filter(entry => new Date(entry.checkInTime) >= weekAgo);
        break;
      case 'month':
        const monthAgo = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
        filtered = timeEntries.filter(entry => new Date(entry.checkInTime) >= monthAgo);
        break;
    }

    return filtered.slice(0, displayLimit);
  };

  const groupEntriesByDate = (entries: TimeEntry[]) => {
    const groups: { [key: string]: TimeEntry[] } = {};
    
    entries.forEach(entry => {
      const date = new Date(entry.checkInTime);
      let dateKey: string;

      if (isToday(date)) {
        dateKey = `Today - ${date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}`;
      } else if (isYesterday(date)) {
        dateKey = `Yesterday - ${date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}`;
      } else {
        dateKey = date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
      }

      if (!groups[dateKey]) {
        groups[dateKey] = [];
      }
      groups[dateKey].push(entry);
    });

    return groups;
  };

  const formatTimeDisplay = (date: Date) => {
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: true
    });
  };

  const getEntryDuration = (entry: TimeEntry) => {
    if (entry.duration) {
      return entry.duration;
    }
    
    if (entry.checkOutTime) {
      const duration = getDurationInMs(new Date(entry.checkInTime), new Date(entry.checkOutTime));
      return formatDuration(duration);
    }
    
    if (entry.isActive) {
      const duration = getDurationInMs(new Date(entry.checkInTime));
      return formatDuration(duration);
    }
    
    return "0:00:00";
  };

  const filteredEntries = getFilteredEntries();
  const groupedEntries = groupEntriesByDate(filteredEntries);
  const hasMoreEntries = timeEntries.length > displayLimit;

  const filterButtons = [
    { key: 'today' as FilterType, label: 'Today' },
    { key: 'yesterday' as FilterType, label: 'Yesterday' },
    { key: 'week' as FilterType, label: 'This Week' },
    { key: 'month' as FilterType, label: 'This Month' },
  ];

  return (
    <div className="p-6">
      {/* Filter Options */}
      <div className="mb-6">
        <div className="flex space-x-2 overflow-x-auto pb-2">
          {filterButtons.map(button => (
            <Button
              key={button.key}
              variant={filter === button.key ? "default" : "outline"}
              size="sm"
              className="whitespace-nowrap"
              onClick={() => setFilter(button.key)}
            >
              {button.label}
            </Button>
          ))}
        </div>
      </div>

      {/* History Entries */}
      <div className="space-y-4">
        {Object.keys(groupedEntries).length === 0 ? (
          <Card>
            <CardContent className="pt-6">
              <div className="text-center text-gray-500">
                <Clock className="mx-auto h-12 w-12 text-gray-300 mb-4" />
                <p>No time entries found for the selected period.</p>
              </div>
            </CardContent>
          </Card>
        ) : (
          Object.entries(groupedEntries).map(([dateKey, entries]) => (
            <div key={dateKey}>
              <h4 className="text-sm font-medium text-gray-700 mb-3">
                {dateKey}
              </h4>
              
              {entries.map((entry) => (
                <Card key={entry.id} className="mb-3">
                  <CardContent className="pt-4">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-center text-sm text-gray-600 mb-2">
                          <LogIn className="text-green-600 mr-2 h-4 w-4" />
                          <span>Check In: {formatTimeDisplay(new Date(entry.checkInTime))}</span>
                        </div>
                        
                        {entry.isActive ? (
                          <div className="flex items-center text-sm text-gray-600 mb-2">
                            <Clock className="text-primary mr-2 h-4 w-4" />
                            <span className="text-primary font-medium">Currently active</span>
                          </div>
                        ) : entry.checkOutTime ? (
                          <div className="flex items-center text-sm text-gray-600 mb-2">
                            <LogOut className="text-orange-600 mr-2 h-4 w-4" />
                            <span>Check Out: {formatTimeDisplay(new Date(entry.checkOutTime))}</span>
                          </div>
                        ) : null}
                        
                        {entry.section && (
                          <div className="text-xs text-gray-500 flex items-center mb-1">
                            <MapPin className="mr-1 h-3 w-3" />
                            {entry.section}
                          </div>
                        )}
                        
                        {entry.note && (
                          <div className="text-xs text-gray-500 flex items-center">
                            <StickyNote className="mr-1 h-3 w-3" />
                            {entry.note}
                          </div>
                        )}
                      </div>
                      
                      <div className="text-right">
                        <div className="text-lg font-bold text-primary">
                          {getEntryDuration(entry).split(':').slice(0, 2).join(':')}
                        </div>
                        {entry.overtimeHours && entry.overtimeHours !== "00:00:00" && (
                          <div className="text-sm font-medium text-orange-600">
                            +{entry.overtimeHours.split(':').slice(0, 2).join(':')} OT
                          </div>
                        )}
                        {entry.isActive && (
                          <div className="text-xs text-gray-500 mt-1">and counting...</div>
                        )}
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-xs text-gray-500 hover:text-gray-700 mt-1 h-auto p-1"
                        >
                          <Edit className="h-3 w-3 mr-1" />
                          Edit
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ))
        )}
      </div>

      {/* Load More */}
      {hasMoreEntries && (
        <div className="text-center mt-6">
          <Button
            variant="ghost"
            className="text-primary hover:text-primary/80"
            onClick={() => setDisplayLimit(prev => prev + 10)}
          >
            <ChevronDown className="mr-2 h-4 w-4" />
            Load More History
          </Button>
        </div>
      )}
    </div>
  );
}
