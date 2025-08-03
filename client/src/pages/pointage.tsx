import { useState, useEffect } from "react";
import { Clock, Calendar, BarChart3, History, Watch, StickyNote, CalendarDays, Download, Edit } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useTimeTracker } from "@/hooks/use-time-tracker";
import PointageScreen from "./pointage-screen";
import PlanningScreen from "./planning-screen";
import HeuresScreen from "./heures-screen";
import HistoryScreen from "./history-screen";

export default function PointageApp() {
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  return (
    <div className="max-w-md mx-auto bg-white shadow-lg min-h-screen">
      {/* App Header */}
      <header className="bg-primary text-primary-foreground px-4 py-6 shadow-md">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-medium">Pointage App</h1>
          <div className="text-right">
            <div className="text-sm opacity-90">
              {currentTime.toLocaleTimeString('en-US', { 
                hour: '2-digit', 
                minute: '2-digit',
                hour12: false
              })}
            </div>
            <div className="text-xs opacity-75">
              {currentTime.toLocaleDateString('fr-FR', { 
                day: '2-digit', 
                month: '2-digit', 
                year: 'numeric' 
              })}
            </div>
          </div>
        </div>
      </header>

      {/* Tab Navigation */}
      <Tabs defaultValue="pointage" className="w-full">
        <div className="bg-white border-b border-gray-200">
          <TabsList className="grid w-full grid-cols-4 h-auto p-1 bg-transparent">
            <TabsTrigger 
              value="pointage" 
              className="flex items-center justify-center py-3 px-2 text-center text-gray-600 font-medium transition-colors duration-200 data-[state=active]:text-primary data-[state=active]:bg-blue-50 rounded-lg"
            >
              <Clock className="w-4 h-4 mr-1" />
              <span className="text-xs">Pointage</span>
            </TabsTrigger>
            <TabsTrigger 
              value="planning" 
              className="flex items-center justify-center py-3 px-2 text-center text-gray-600 font-medium transition-colors duration-200 data-[state=active]:text-primary data-[state=active]:bg-blue-50 rounded-lg"
            >
              <Calendar className="w-4 h-4 mr-1" />
              <span className="text-xs">Planning</span>
            </TabsTrigger>
            <TabsTrigger 
              value="heures" 
              className="flex items-center justify-center py-3 px-2 text-center text-gray-600 font-medium transition-colors duration-200 data-[state=active]:text-primary data-[state=active]:bg-blue-50 rounded-lg"
            >
              <BarChart3 className="w-4 h-4 mr-1" />
              <span className="text-xs">Heures</span>
            </TabsTrigger>
            <TabsTrigger 
              value="history" 
              className="flex items-center justify-center py-3 px-2 text-center text-gray-600 font-medium transition-colors duration-200 data-[state=active]:text-primary data-[state=active]:bg-blue-50 rounded-lg"
            >
              <History className="w-4 h-4 mr-1" />
              <span className="text-xs">History</span>
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="pointage" className="mt-0">
          <PointageScreen />
        </TabsContent>

        <TabsContent value="planning" className="mt-0">
          <PlanningScreen />
        </TabsContent>

        <TabsContent value="heures" className="mt-0">
          <HeuresScreen />
        </TabsContent>

        <TabsContent value="history" className="mt-0">
          <HistoryScreen />
        </TabsContent>
      </Tabs>
    </div>
  );
}
