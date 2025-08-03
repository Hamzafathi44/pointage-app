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
                
                <div className="mt-6 space-y-6">
                  {/* Quick Actions */}
                  <section>
                    <h3 className="text-sm font-medium mb-3 text-gray-700 dark:text-gray-300">Actions Rapides</h3>
                    <div className="space-y-2">
                      <Button 
                        variant="outline" 
                        className="w-full justify-start" 
                        onClick={() => setIsMenuOpen(false)}
                      >
                        <Plus className="h-4 w-4 mr-2" />
                        Ajouter Journée Employé
                      </Button>
                      <Button 
                        variant="outline" 
                        className="w-full justify-start"
                        onClick={() => setIsMenuOpen(false)}
                      >
                        <Clock className="h-4 w-4 mr-2" />
                        Gérer Heures
                      </Button>
                    </div>
                  </section>

                  <Separator />

                  {/* Code Protection */}
                  <section>
                    <h3 className="text-sm font-medium mb-3 text-gray-700 dark:text-gray-300">Accès Administrateur</h3>
                    <div className="space-y-2">
                      <Button 
                        variant="outline" 
                        className="w-full justify-start text-orange-600 hover:text-orange-700 hover:bg-orange-50"
                        onClick={() => openCodeDialog("modify")}
                      >
                        <Edit className="h-4 w-4 mr-2" />
                        Activer Mode Modification
                      </Button>
                      <Button 
                        variant="outline" 
                        className="w-full justify-start text-red-600 hover:text-red-700 hover:bg-red-50"
                        onClick={() => openCodeDialog("delete")}
                      >
                        <Trash className="h-4 w-4 mr-2" />
                        Activer Mode Suppression
                      </Button>
                      {(checkModificationAccess() || localStorage.getItem("deleteEnabled")) && (
                        <Button 
                          variant="outline" 
                          className="w-full justify-start text-gray-600 hover:text-gray-700"
                          onClick={revokeAccess}
                        >
                          <X className="h-4 w-4 mr-2" />
                          Révoquer Accès
                        </Button>
                      )}
                    </div>
                    
                    {/* Access Status */}
                    <div className="mt-3 p-2 bg-gray-50 dark:bg-gray-800 rounded-lg text-xs">
                      <div className="flex items-center gap-2">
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
                  </section>

                  <Separator />

                  {/* Data Management */}
                  <section>
                    <h3 className="text-sm font-medium mb-3 text-gray-700 dark:text-gray-300">Gestion des Données</h3>
                    <div className="space-y-2">
                      <Dialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
                        <DialogTrigger asChild>
                          <Button 
                            variant="outline" 
                            className="w-full justify-start text-red-600 hover:text-red-700 hover:bg-red-50"
                          >
                            <Trash className="h-4 w-4 mr-2" />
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
                              Êtes-vous sûr de vouloir supprimer tout l'historique ? Cette action est irréversible et supprimera toutes vos données de pointage et sessions.
                            </AlertDescription>
                          </Alert>
                          <div className="flex justify-end gap-2 mt-4">
                            <Button 
                              variant="outline" 
                              onClick={() => setShowDeleteConfirm(false)}
                            >
                              Annuler
                            </Button>
                            <Button 
                              variant="destructive" 
                              onClick={handleDeleteHistory}
                            >
                              Supprimer Définitivement
                            </Button>
                          </div>
                        </DialogContent>
                      </Dialog>
                    </div>
                  </section>

                  <Separator />

                  {/* Theme */}
                  <section>
                    <h3 className="text-sm font-medium mb-3 text-gray-700 dark:text-gray-300">Apparence</h3>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        {isDarkMode ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
                        <span className="text-sm">Mode Sombre</span>
                      </div>
                      <Switch 
                        checked={isDarkMode} 
                        onCheckedChange={setIsDarkMode}
                        data-testid="theme-toggle"
                      />
                    </div>
                  </section>

                  <Separator />

                  {/* Help & Info */}
                  <section>
                    <h3 className="text-sm font-medium mb-3 text-gray-700 dark:text-gray-300">Aide & Information</h3>
                    <div className="space-y-2">
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button variant="outline" className="w-full justify-start">
                            <HelpCircle className="h-4 w-4 mr-2" />
                            FAQ
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-md max-h-96 overflow-y-auto">
                          <DialogHeader>
                            <DialogTitle>Questions Fréquentes</DialogTitle>
                          </DialogHeader>
                          <div className="space-y-4 mt-4">
                            <div>
                              <h4 className="font-medium mb-2">Comment ajouter un employé ?</h4>
                              <p className="text-sm text-gray-600 dark:text-gray-400">
                                Allez dans l'onglet Planning, sélectionnez un centre, puis utilisez les boutons d'ajout pour créer de nouveaux employés.
                              </p>
                            </div>
                            <div>
                              <h4 className="font-medium mb-2">Comment modifier les heures ?</h4>
                              <p className="text-sm text-gray-600 dark:text-gray-400">
                                Dans l'onglet Heures, vous pouvez voir et ajuster les heures de travail pour chaque employé.
                              </p>
                            </div>
                            <div>
                              <h4 className="font-medium mb-2">Que fait le Planning ?</h4>
                              <p className="text-sm text-gray-600 dark:text-gray-400">
                                Le Planning vous permet de programmer les jours de travail pour chaque employé en cliquant simplement sur les dates.
                              </p>
                            </div>
                          </div>
                        </DialogContent>
                      </Dialog>
                      
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button variant="outline" className="w-full justify-start">
                            <FileText className="h-4 w-4 mr-2" />
                            Aide
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-md max-h-96 overflow-y-auto">
                          <DialogHeader>
                            <DialogTitle>Guide d'Utilisation</DialogTitle>
                          </DialogHeader>
                          <div className="space-y-4 mt-4">
                            <div>
                              <h4 className="font-medium mb-2">🕐 Pointage</h4>
                              <p className="text-sm text-gray-600 dark:text-gray-400">
                                Utilisez cette section pour enregistrer les heures d'arrivée et de départ des employés.
                              </p>
                            </div>
                            <div>
                              <h4 className="font-medium mb-2">📅 Planning</h4>
                              <p className="text-sm text-gray-600 dark:text-gray-400">
                                Planifiez les jours de travail. Cliquez sur les jours dans le calendrier pour ajouter/retirer des jours de travail.
                              </p>
                            </div>
                            <div>
                              <h4 className="font-medium mb-2">⏰ Heures</h4>
                              <p className="text-sm text-gray-600 dark:text-gray-400">
                                Consultez un résumé des heures travaillées par employé et par période.
                              </p>
                            </div>
                            <div>
                              <h4 className="font-medium mb-2">📋 Historique</h4>
                              <p className="text-sm text-gray-600 dark:text-gray-400">
                                Accédez à l'historique complet de toutes les sessions de pointage.
                              </p>
                            </div>
                          </div>
                        </DialogContent>
                      </Dialog>

                      <Dialog>
                        <DialogTrigger asChild>
                          <Button variant="outline" className="w-full justify-start">
                            <Info className="h-4 w-4 mr-2" />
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
                  </section>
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
