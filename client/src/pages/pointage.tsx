import { useState, useEffect } from "react";
import { Clock, Calendar, BarChart3, History, Watch, StickyNote, CalendarDays, Download, Edit, Settings, Menu, Plus, Trash, Info, HelpCircle, Sun, Moon, FileText, Calendar as CalendarIcon, Users, Lock, X } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useTimeTracker } from "@/hooks/use-time-tracker";
import PointageScreen from "./pointage-screen";
import PlanningScreen from "./planning-screen";
import HeuresScreen from "./heures-screen";
import HistoryScreen from "./history-screen";

export default function PointageApp() {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [showCodeDialog, setShowCodeDialog] = useState(false);
  const [enteredCode, setEnteredCode] = useState("");
  const [codeAction, setCodeAction] = useState<"modify" | "delete" | null>(null);
  const [codeError, setCodeError] = useState("");
  
  // Admin code - in real app this would be stored securely
  const ADMIN_CODE = "1234";

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    // Apply dark mode
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  const handleDeleteHistory = () => {
    // Clear localStorage
    localStorage.clear();
    setShowDeleteConfirm(false);
    // Refresh page to reset app state
    window.location.reload();
  };

  const handleCodeSubmit = () => {
    if (enteredCode === ADMIN_CODE) {
      setCodeError("");
      setShowCodeDialog(false);
      setEnteredCode("");
      
      if (codeAction === "modify") {
        // Enable modification mode - store in localStorage for other components
        localStorage.setItem("modificationEnabled", "true");
        localStorage.setItem("modificationTime", Date.now().toString());
        alert("Mode modification activé! Vous pouvez maintenant modifier les sessions et jours de travail.");
      } else if (codeAction === "delete") {
        // Enable delete mode
        localStorage.setItem("deleteEnabled", "true");
        localStorage.setItem("deleteTime", Date.now().toString());
        alert("Mode suppression activé! Vous pouvez maintenant supprimer les sessions et données.");
      }
      
      setCodeAction(null);
    } else {
      setCodeError("Code incorrect! Veuillez réessayer.");
    }
  };

  const openCodeDialog = (action: "modify" | "delete") => {
    setCodeAction(action);
    setEnteredCode("");
    setCodeError("");
    setShowCodeDialog(true);
    setIsMenuOpen(false);
  };

  const checkModificationAccess = () => {
    const enabled = localStorage.getItem("modificationEnabled");
    const time = localStorage.getItem("modificationTime");
    if (enabled && time) {
      const timeElapsed = Date.now() - parseInt(time);
      // Access expires after 30 minutes
      return timeElapsed < 30 * 60 * 1000;
    }
    return false;
  };

  const revokeAccess = () => {
    localStorage.removeItem("modificationEnabled");
    localStorage.removeItem("modificationTime");
    localStorage.removeItem("deleteEnabled");
    localStorage.removeItem("deleteTime");
    alert("Accès administrateur révoqué.");
  };

  return (
    <div className="max-w-md mx-auto bg-white dark:bg-gray-900 shadow-lg min-h-screen transition-colors duration-200">
      {/* App Header */}
      <header className="bg-primary text-primary-foreground px-4 py-6 shadow-md dark:bg-gray-800">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-medium">Pointage App</h1>
          <div className="flex items-center gap-3">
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
            <Sheet open={isMenuOpen} onOpenChange={setIsMenuOpen}>
              <SheetTrigger asChild>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="text-primary-foreground hover:bg-primary/20"
                  data-testid="menu-button"
                >
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent className="w-80 dark:bg-gray-900">
                <SheetHeader>
                  <SheetTitle className="flex items-center gap-2">
                    <Settings className="h-5 w-5" />
                    Menu & Paramètres
                  </SheetTitle>
                </SheetHeader>
                
                <div className="mt-6 space-y-5">
                  {/* Admin Access Card */}
                  <div className="bg-gradient-to-r from-orange-50 to-red-50 dark:from-orange-900/20 dark:to-red-900/20 p-4 rounded-lg border border-orange-200 dark:border-orange-800">
                    <div className="flex items-center gap-2 mb-3">
                      <Lock className="h-4 w-4 text-orange-600" />
                      <h3 className="text-sm font-semibold text-orange-800 dark:text-orange-300">Accès Administrateur</h3>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-2 mb-3">
                      <Button 
                        size="sm"
                        variant="outline" 
                        className="text-orange-600 hover:text-orange-700 hover:bg-orange-100 dark:hover:bg-orange-900/30 border-orange-300"
                        onClick={() => openCodeDialog("modify")}
                      >
                        <Edit className="h-3 w-3 mr-1" />
                        Modifier
                      </Button>
                      <Button 
                        size="sm"
                        variant="outline" 
                        className="text-red-600 hover:text-red-700 hover:bg-red-100 dark:hover:bg-red-900/30 border-red-300"
                        onClick={() => openCodeDialog("delete")}
                      >
                        <Trash className="h-3 w-3 mr-1" />
                        Supprimer
                      </Button>
                    </div>

                    {(checkModificationAccess() || localStorage.getItem("deleteEnabled")) && (
                      <Button 
                        size="sm"
                        variant="outline" 
                        className="w-full text-gray-600 hover:text-gray-700 mb-2"
                        onClick={revokeAccess}
                      >
                        <X className="h-3 w-3 mr-1" />
                        Révoquer Accès
                      </Button>
                    )}
                    
                    {/* Status Indicator */}
                    <div className="flex items-center gap-2 p-2 bg-white/50 dark:bg-gray-800/50 rounded text-xs">
                      <div className={`w-2 h-2 rounded-full ${
                        checkModificationAccess() ? 'bg-orange-500' : 
                        localStorage.getItem("deleteEnabled") ? 'bg-red-500' : 'bg-gray-400'
                      }`}></div>
                      <span className="text-gray-600 dark:text-gray-400">
                        {checkModificationAccess() ? 'Modification activée' :
                         localStorage.getItem("deleteEnabled") ? 'Suppression activée' : 'Accès normal'}
                      </span>
                    </div>
                  </div>

                  {/* Quick Actions */}
                  <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 p-4 rounded-lg border border-blue-200 dark:border-blue-800">
                    <div className="flex items-center gap-2 mb-3">
                      <Plus className="h-4 w-4 text-blue-600" />
                      <h3 className="text-sm font-semibold text-blue-800 dark:text-blue-300">Actions Rapides</h3>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <Button 
                        size="sm"
                        variant="outline" 
                        className="text-blue-600 hover:bg-blue-100 dark:hover:bg-blue-900/30 border-blue-300"
                        onClick={() => setIsMenuOpen(false)}
                      >
                        <CalendarIcon className="h-3 w-3 mr-1" />
                        Journée
                      </Button>
                      <Button 
                        size="sm"
                        variant="outline" 
                        className="text-blue-600 hover:bg-blue-100 dark:hover:bg-blue-900/30 border-blue-300"
                        onClick={() => setIsMenuOpen(false)}
                      >
                        <Clock className="h-3 w-3 mr-1" />
                        Heures
                      </Button>
                    </div>
                  </div>

                  {/* Data Management */}
                  <div className="bg-gradient-to-r from-gray-50 to-slate-50 dark:from-gray-900/20 dark:to-slate-900/20 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
                    <div className="flex items-center gap-2 mb-3">
                      <FileText className="h-4 w-4 text-gray-600" />
                      <h3 className="text-sm font-semibold text-gray-800 dark:text-gray-300">Données</h3>
                    </div>
                    <Dialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
                      <DialogTrigger asChild>
                        <Button 
                          size="sm"
                          variant="outline" 
                          className="w-full text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/30 border-red-300"
                        >
                          <Trash className="h-3 w-3 mr-1" />
                          Supprimer Historique
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle className="flex items-center gap-2">
                            <Trash className="h-5 w-5 text-red-500" />
                            Confirmer Suppression
                          </DialogTitle>
                        </DialogHeader>
                        <Alert>
                          <AlertDescription>
                            Êtes-vous sûr de vouloir supprimer tout l'historique ? Cette action est irréversible.
                          </AlertDescription>
                        </Alert>
                        <div className="flex justify-end gap-2 mt-4">
                          <Button variant="outline" onClick={() => setShowDeleteConfirm(false)}>
                            Annuler
                          </Button>
                          <Button variant="destructive" onClick={handleDeleteHistory}>
                            Supprimer
                          </Button>
                        </div>
                      </DialogContent>
                    </Dialog>
                  </div>

                  {/* Appearance */}
                  <div className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 p-4 rounded-lg border border-purple-200 dark:border-purple-800">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        {isDarkMode ? <Moon className="h-4 w-4 text-purple-600" /> : <Sun className="h-4 w-4 text-purple-600" />}
                        <span className="text-sm font-semibold text-purple-800 dark:text-purple-300">Mode Sombre</span>
                      </div>
                      <Switch 
                        checked={isDarkMode} 
                        onCheckedChange={setIsDarkMode}
                        data-testid="theme-toggle"
                      />
                    </div>
                  </div>

                  {/* Help & Info */}
                  <div className="bg-gradient-to-r from-green-50 to-teal-50 dark:from-green-900/20 dark:to-teal-900/20 p-4 rounded-lg border border-green-200 dark:border-green-800">
                    <div className="flex items-center gap-2 mb-3">
                      <HelpCircle className="h-4 w-4 text-green-600" />
                      <h3 className="text-sm font-semibold text-green-800 dark:text-green-300">Aide & Info</h3>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button 
                            size="sm"
                            variant="outline" 
                            className="text-green-600 hover:bg-green-100 dark:hover:bg-green-900/30 border-green-300"
                          >
                            <HelpCircle className="h-3 w-3 mr-1" />
                            FAQ
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-md max-h-96 overflow-y-auto">
                          <DialogHeader>
                            <DialogTitle>Questions Fréquentes</DialogTitle>
                          </DialogHeader>
                          <div className="space-y-3 mt-4">
                            <div>
                              <h4 className="font-medium mb-1 text-sm">Comment ajouter un employé ?</h4>
                              <p className="text-xs text-gray-600 dark:text-gray-400">
                                Planning → sélectionner centre → boutons d'ajout
                              </p>
                            </div>
                            <div>
                              <h4 className="font-medium mb-1 text-sm">Comment modifier les heures ?</h4>
                              <p className="text-xs text-gray-600 dark:text-gray-400">
                                Onglet Heures → voir et ajuster les heures de travail
                              </p>
                            </div>
                            <div>
                              <h4 className="font-medium mb-1 text-sm">Que fait le Planning ?</h4>
                              <p className="text-xs text-gray-600 dark:text-gray-400">
                                Programme les jours de travail via le calendrier
                              </p>
                            </div>
                          </div>
                        </DialogContent>
                      </Dialog>
                      
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button 
                            size="sm"
                            variant="outline" 
                            className="text-green-600 hover:bg-green-100 dark:hover:bg-green-900/30 border-green-300"
                          >
                            <FileText className="h-3 w-3 mr-1" />
                            Guide
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-md max-h-96 overflow-y-auto">
                          <DialogHeader>
                            <DialogTitle>Guide d'Utilisation</DialogTitle>
                          </DialogHeader>
                          <div className="space-y-3 mt-4">
                            <div>
                              <h4 className="font-medium mb-1 text-sm flex items-center gap-1">
                                <Watch className="h-3 w-3" /> Pointage
                              </h4>
                              <p className="text-xs text-gray-600 dark:text-gray-400">
                                Enregistrement des heures d'arrivée et départ
                              </p>
                            </div>
                            <div>
                              <h4 className="font-medium mb-1 text-sm flex items-center gap-1">
                                <CalendarIcon className="h-3 w-3" /> Planning
                              </h4>
                              <p className="text-xs text-gray-600 dark:text-gray-400">
                                Planification des jours de travail via calendrier
                              </p>
                            </div>
                            <div>
                              <h4 className="font-medium mb-1 text-sm flex items-center gap-1">
                                <Clock className="h-3 w-3" /> Heures
                              </h4>
                              <p className="text-xs text-gray-600 dark:text-gray-400">
                                Résumé des heures travaillées par employé
                              </p>
                            </div>
                            <div>
                              <h4 className="font-medium mb-1 text-sm flex items-center gap-1">
                                <History className="h-3 w-3" /> Historique
                              </h4>
                              <p className="text-xs text-gray-600 dark:text-gray-400">
                                Historique complet des sessions de pointage
                              </p>
                            </div>
                          </div>
                        </DialogContent>
                      </Dialog>

                      <Dialog>
                        <DialogTrigger asChild>
                          <Button 
                            size="sm"
                            variant="outline" 
                            className="text-green-600 hover:bg-green-100 dark:hover:bg-green-900/30 border-green-300"
                          >
                            <Info className="h-3 w-3 mr-1" />
                            À Propos
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle className="flex items-center gap-2">
                              <CalendarIcon className="h-5 w-5 text-blue-600" />
                              À Propos de Pointage App
                            </DialogTitle>
                          </DialogHeader>
                          <div className="space-y-4 mt-4">
                            <div className="text-center">
                              <div className="text-2xl font-bold text-blue-600 mb-2">Pointage App</div>
                              <Badge variant="secondary">Version 2.1.0</Badge>
                            </div>
                            <Separator />
                            <div>
                              <h4 className="font-medium mb-2">Description</h4>
                              <p className="text-sm text-gray-600 dark:text-gray-400">
                                Application complète de gestion du temps et des plannings pour centres de travail. 
                                Permet le suivi des heures, la planification des équipes et la gestion des sessions.
                              </p>
                            </div>
                            <div>
                              <h4 className="font-medium mb-2">Fonctionnalités</h4>
                              <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
                                <li>• Pointage en temps réel</li>
                                <li>• Planning interactif</li>
                                <li>• Gestion multi-centres</li>
                                <li>• Historique complet</li>
                                <li>• Interface mobile-first</li>
                              </ul>
                            </div>
                          </div>
                        </DialogContent>
                      </Dialog>
                    </div>
                  </div>
                </div>

                {/* Footer with version */}
                <div className="absolute bottom-4 left-4 right-4">
                  <div className="text-center text-xs text-gray-500 dark:text-gray-400">
                    Version 2.1.0 • Pointage App
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>

      {/* Tab Navigation */}
      <Tabs defaultValue="pointage" className="w-full">
        <div className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700">
          <TabsList className="grid w-full grid-cols-4 h-auto p-1 bg-transparent">
            <TabsTrigger 
              value="pointage" 
              className="flex items-center justify-center py-3 px-2 text-center text-gray-600 dark:text-gray-400 font-medium transition-colors duration-200 data-[state=active]:text-primary data-[state=active]:bg-blue-50 dark:data-[state=active]:bg-blue-900/50 rounded-lg"
            >
              <Clock className="w-4 h-4 mr-1" />
              <span className="text-xs">Pointage</span>
            </TabsTrigger>
            <TabsTrigger 
              value="planning" 
              className="flex items-center justify-center py-3 px-2 text-center text-gray-600 dark:text-gray-400 font-medium transition-colors duration-200 data-[state=active]:text-primary data-[state=active]:bg-blue-50 dark:data-[state=active]:bg-blue-900/50 rounded-lg"
            >
              <Calendar className="w-4 h-4 mr-1" />
              <span className="text-xs">Planning</span>
            </TabsTrigger>
            <TabsTrigger 
              value="heures" 
              className="flex items-center justify-center py-3 px-2 text-center text-gray-600 dark:text-gray-400 font-medium transition-colors duration-200 data-[state=active]:text-primary data-[state=active]:bg-blue-50 dark:data-[state=active]:bg-blue-900/50 rounded-lg"
            >
              <BarChart3 className="w-4 h-4 mr-1" />
              <span className="text-xs">Heures</span>
            </TabsTrigger>
            <TabsTrigger 
              value="history" 
              className="flex items-center justify-center py-3 px-2 text-center text-gray-600 dark:text-gray-400 font-medium transition-colors duration-200 data-[state=active]:text-primary data-[state=active]:bg-blue-50 dark:data-[state=active]:bg-blue-900/50 rounded-lg"
            >
              <History className="w-4 h-4 mr-1" />
              <span className="text-xs">History</span>
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="pointage" className="mt-0 pb-16">
          <PointageScreen />
        </TabsContent>

        <TabsContent value="planning" className="mt-0 pb-16">
          <PlanningScreen />
        </TabsContent>

        <TabsContent value="heures" className="mt-0 pb-16">
          <HeuresScreen />
        </TabsContent>

        <TabsContent value="history" className="mt-0 pb-16">
          <HistoryScreen />
        </TabsContent>
      </Tabs>

      {/* App Footer */}
      <footer className="fixed bottom-0 left-1/2 transform -translate-x-1/2 max-w-md w-full bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700 px-4 py-2">
        <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span>Pointage App v2.1.0</span>
          </div>
          <div className="flex items-center gap-1">
            <span>Prêt</span>
            <Badge variant="secondary" className="px-1 py-0 text-xs">
              {isDarkMode ? 'Sombre' : 'Clair'}
            </Badge>
          </div>
        </div>
      </footer>

      {/* Code Protection Dialog */}
      <Dialog open={showCodeDialog} onOpenChange={setShowCodeDialog}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Lock className="h-5 w-5 text-orange-500" />
              Code d'Accès Administrateur
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 mt-4">
            <div>
              <Label htmlFor="admin-code" className="text-sm font-medium">
                Entrez le code d'accès pour {codeAction === "modify" ? "modifier" : "supprimer"} les données:
              </Label>
              <Input
                id="admin-code"
                type="password"
                value={enteredCode}
                onChange={(e) => setEnteredCode(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleCodeSubmit()}
                placeholder="••••"
                className="mt-2"
                data-testid="admin-code-input"
              />
              {codeError && (
                <p className="text-red-500 text-xs mt-1">{codeError}</p>
              )}
            </div>
            
            <Alert>
              <AlertDescription className="text-xs">
                {codeAction === "modify" 
                  ? "Ce code permet de modifier les sessions et jours de travail des employés. L'accès expire après 30 minutes." 
                  : "Ce code permet de supprimer les sessions et l'historique. Utilisez avec précaution."}
              </AlertDescription>
            </Alert>

            <div className="flex justify-end gap-2">
              <Button 
                variant="outline" 
                onClick={() => setShowCodeDialog(false)}
              >
                Annuler
              </Button>
              <Button 
                onClick={handleCodeSubmit}
                disabled={!enteredCode.trim()}
                className={codeAction === "modify" ? "bg-orange-600 hover:bg-orange-700" : "bg-red-600 hover:bg-red-700"}
              >
                <Lock className="h-4 w-4 mr-2" />
                Confirmer
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
