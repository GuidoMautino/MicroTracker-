import React, { useState, useEffect } from 'react';
import { UserProfile, DailyLog, ViewState, WeeklyReview } from './types';
import Onboarding from './components/Onboarding';
import DailyEntryForm from './components/DailyEntryForm';
import WeeklyCheck from './components/WeeklyCheck';
import History from './components/History';
import ProtocolCalendar from './components/ProtocolCalendar';
import SettingsView from './components/Settings';
import { getProtocolStatus, formatDateEU } from './utils/protocolLogic';
import { 
    LayoutDashboard, PlusCircle, CalendarDays, CheckSquare, 
    Settings, PlayCircle, PauseCircle,
    Flame, Activity, Clock, ChevronRight, CalendarClock
} from 'lucide-react';

const App: React.FC = () => {
  const [view, setView] = useState<ViewState>('onboarding');
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [logs, setLogs] = useState<DailyLog[]>([]);
  const [reviews, setReviews] = useState<WeeklyReview[]>([]);
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);

  // Load data from localStorage
  useEffect(() => {
    const savedProfile = localStorage.getItem('microtracker_profile');
    const savedLogs = localStorage.getItem('microtracker_logs');
    const savedReviews = localStorage.getItem('microtracker_reviews');

    if (savedProfile) {
      setUserProfile(JSON.parse(savedProfile));
      // Only set view to dashboard if we are currently in onboarding/booting up
      setView(v => v === 'onboarding' ? 'dashboard' : v); 
    }
    if (savedLogs) setLogs(JSON.parse(savedLogs));
    if (savedReviews) setReviews(JSON.parse(savedReviews));
  }, []);

  // Save data to localStorage
  useEffect(() => {
    if (userProfile) localStorage.setItem('microtracker_profile', JSON.stringify(userProfile));
    localStorage.setItem('microtracker_logs', JSON.stringify(logs));
    localStorage.setItem('microtracker_reviews', JSON.stringify(reviews));
  }, [userProfile, logs, reviews]);

  const handleOnboardingComplete = (profile: UserProfile) => {
    setUserProfile(profile);
    setView('dashboard');
  };

  const handleSaveLog = (log: DailyLog) => {
    setLogs(prev => {
      const filtered = prev.filter(l => l.date !== log.date);
      return [...filtered, log];
    });
    setView('dashboard');
  };

  const handleSaveReview = (review: WeeklyReview) => {
    setReviews(prev => [...prev, review]);
    setView('dashboard');
  };

  const handleImportData = (data: any) => {
      try {
          // 1. Validate critical data existence
          if (!data.userProfile || !data.userProfile.startDate) {
              throw new Error("El archivo no contiene un perfil de usuario válido.");
          }
          if (!Array.isArray(data.logs)) {
              throw new Error("El archivo no contiene registros válidos.");
          }

          // 2. Direct write to LocalStorage (Bypassing React State for safety)
          localStorage.setItem('microtracker_profile', JSON.stringify(data.userProfile));
          localStorage.setItem('microtracker_logs', JSON.stringify(data.logs));
          localStorage.setItem('microtracker_reviews', JSON.stringify(data.reviews || []));

          // 3. User Feedback & Force Reload
          alert("✅ Datos validados y restaurados correctamente. La aplicación se reiniciará para cargar tu historial.");
          window.location.reload();

      } catch (error: any) {
          console.error("Import error:", error);
          alert(`❌ Error al restaurar: ${error.message || 'Archivo corrupto o inválido'}.`);
      }
  };

  const handleClearData = () => {
      // Clear all local storage and force reload to reset state completely
      localStorage.removeItem('microtracker_profile');
      localStorage.removeItem('microtracker_logs');
      localStorage.removeItem('microtracker_reviews');
      window.location.reload();
  };

  const todayStr = new Date().toISOString().split('T')[0];
  const protocolStatus = userProfile ? getProtocolStatus(todayStr, userProfile.startDate) : { type: 'WAITING', cycleDay: 0 };
  const todayLog = logs.find(l => l.date === todayStr);

  // --- Statistics Logic ---
  const calculateStreak = () => {
      let streak = 0;
      const sortedLogs = [...logs].sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());
      const today = new Date();
      
      for (let i = 0; i < sortedLogs.length; i++) {
         const logDate = new Date(sortedLogs[i].date);
         const diffTime = Math.abs(today.getTime() - logDate.getTime());
         const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
         
         // Allow a gap of a couple of days before breaking streak logic visually
         if (i === 0 && diffDays > 2) break; 
         streak++;
         
         if (i < sortedLogs.length - 1) {
             const nextLogDate = new Date(sortedLogs[i+1].date);
             const gap = (logDate.getTime() - nextLogDate.getTime()) / (1000 * 3600 * 24);
             if (gap > 1.5) break; 
         }
      }
      return streak;
  };

  const calculateAvgMood = () => {
      const last7 = logs
        .sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime())
        .slice(0, 7);
      if (last7.length === 0) return 0;
      const sum = last7.reduce((acc, curr) => acc + curr.metrics.mood, 0);
      return (sum / last7.length).toFixed(1);
  };

  const calculateTotalDays = () => {
      if (!userProfile) return 0;
      const start = new Date(userProfile.startDate);
      start.setHours(0,0,0,0);
      const now = new Date();
      now.setHours(0,0,0,0);
      
      const diff = now.getTime() - start.getTime();
      const days = Math.ceil(diff / (1000 * 3600 * 24));
      return days >= 0 ? days + 1 : 0;
  };

  const getNextOnDay = () => {
      if (!userProfile) return null;
      let d = new Date();
      for(let i=0; i<7; i++) {
          const checkDate = d.toISOString().split('T')[0];
          const status = getProtocolStatus(checkDate, userProfile.startDate);
          if (status.type === 'ON' && checkDate > todayStr) {
              return checkDate === todayStr ? 'Hoy' : formatDateEU(checkDate).slice(0, 5); // DD/MM
          }
          d.setDate(d.getDate() + 1);
      }
      return '-';
  };

  const streak = calculateStreak();
  const avgMood = calculateAvgMood();
  const nextOnDate = getNextOnDay();
  const totalDays = calculateTotalDays();

  // Smart Guidance Logic
  const getSmartGuidance = () => {
      if (!userProfile) return null;
      
      const lastReview = reviews.sort((a,b) => new Date(b.weekEndDate).getTime() - new Date(a.weekEndDate).getTime())[0];
      const daysSinceReview = lastReview ? (new Date().getTime() - new Date(lastReview.weekEndDate).getTime()) / (1000 * 3600 * 24) : 999;
      
      if (logs.length >= 7 && daysSinceReview > 7) {
          return {
              type: 'review',
              title: 'Check Semanal Pendiente',
              msg: 'Has completado una semana. Es momento de calibrar.',
              action: () => setView('review'),
              actionText: 'Iniciar Revisión',
              color: 'bg-indigo-600'
          };
      }

      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayStr = yesterday.toISOString().split('T')[0];
      const yesterdayLog = logs.find(l => l.date === yesterdayStr);
      
      if (!yesterdayLog && logs.length > 0) {
          return {
              type: 'missing_log',
              title: 'Registro de Ayer',
              msg: 'Te faltó registrar el día de ayer.',
              action: () => { setSelectedDate(yesterdayStr); setView('log'); },
              actionText: 'Registrar Ayer',
              color: 'bg-orange-500'
          }
      }

      return null;
  };

  const guidance = getSmartGuidance();

  const SidebarItem = ({ id, label, icon: Icon }: any) => (
      <button 
        onClick={() => setView(id)}
        className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${view === id ? 'bg-emerald-100 text-emerald-800 font-medium' : 'text-slate-600 hover:bg-slate-100'}`}
      >
          <Icon size={20} />
          <span>{label}</span>
      </button>
  );

  const renderViewContent = () => {
      switch(view) {
          case 'calendar': return <ProtocolCalendar userProfile={userProfile!} logs={logs} onSelectDate={(d) => { setSelectedDate(d); setView('log'); }} onCancel={() => setView('dashboard')} />;
          case 'settings': return <SettingsView logs={logs} reviews={reviews} userProfile={userProfile} onImport={handleImportData} onClear={handleClearData} onBack={() => setView('dashboard')} />;
          case 'log': 
              const logToEdit = logs.find(l => l.date === selectedDate);
              return <DailyEntryForm userProfile={userProfile!} selectedDate={selectedDate} existingLog={logToEdit} onSave={handleSaveLog} onCancel={() => setView('dashboard')} />;
          case 'review':
             const d = new Date();
             d.setDate(d.getDate() - 6);
             return <WeeklyCheck weekStart={d.toISOString().split('T')[0]} onSave={handleSaveReview} onCancel={() => setView('dashboard')} />;
          case 'history': return <History logs={logs} reviews={reviews} userProfile={userProfile!} />;
          default: // Dashboard Refactored
             return (
                <div className="space-y-8 animate-in fade-in duration-500 pb-20">
                    
                    {/* 1. Header & Alerts */}
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div>
                            <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
                            <p className="text-slate-500 text-sm">Resumen de tu proceso consciente</p>
                        </div>
                        {guidance && (
                            <div className="flex items-center bg-white border border-slate-200 shadow-sm rounded-lg p-2 pr-4 animate-pulse">
                                <span className={`w-2 h-2 rounded-full ${guidance.type === 'review' ? 'bg-indigo-500' : 'bg-orange-500'} mr-3 ml-1`}></span>
                                <div className="text-sm mr-4">
                                    <span className="font-bold block text-slate-800">{guidance.title}</span>
                                    <span className="text-xs text-slate-500 hidden sm:inline">{guidance.msg}</span>
                                </div>
                                <button onClick={guidance.action} className={`text-xs text-white px-3 py-1.5 rounded-md font-medium ${guidance.color} hover:opacity-90 transition-opacity`}>
                                    {guidance.actionText}
                                </button>
                            </div>
                        )}
                    </div>

                    {/* 2. Main Protocol Status (Hero) */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {/* Status Card */}
                        <div className={`md:col-span-2 rounded-2xl p-6 shadow-sm border relative overflow-hidden flex flex-col justify-between min-h-[180px] ${
                            protocolStatus.type === 'ON' 
                            ? 'bg-emerald-600 text-white border-emerald-500' 
                            : 'bg-white border-slate-200 text-slate-800'
                        }`}>
                            {protocolStatus.type === 'ON' && (
                                <div className="absolute top-0 right-0 -mt-10 -mr-10 w-40 h-40 bg-emerald-500 rounded-full blur-2xl opacity-50"></div>
                            )}
                            
                            <div className="relative z-10 flex justify-between items-start">
                                <div>
                                    <h2 className="text-xs font-semibold opacity-80 uppercase tracking-widest mb-1 flex items-center">
                                       <CalendarClock size={14} className="mr-1"/> Día {totalDays} del Proceso
                                    </h2>
                                    <div className="flex items-center space-x-3">
                                        {protocolStatus.type === 'ON' ? <PlayCircle size={32} /> : <PauseCircle size={32} className="text-slate-400"/>}
                                        <span className="text-4xl font-bold tracking-tighter">
                                            {protocolStatus.type === 'ON' ? 'MICRODOSIS' : 'DESCANSO'}
                                        </span>
                                    </div>
                                    <p className={`mt-2 text-sm ${protocolStatus.type === 'ON' ? 'text-emerald-100' : 'text-slate-500'}`}>
                                        {protocolStatus.type === 'ON' 
                                            ? 'Es día de toma. Mantén tu intención presente.' 
                                            : 'Día de integración. Observa los cambios sutiles.'}
                                    </p>
                                </div>
                                <div className="text-right">
                                    <div className="text-xs opacity-70 uppercase">Dosis</div>
                                    <div className="text-2xl font-bold">{protocolStatus.type === 'ON' ? `${userProfile?.defaultDose}g` : '0g'}</div>
                                </div>
                            </div>

                            {/* Timeline Bar (Visual Cycle) */}
                            <div className="relative z-10 mt-6">
                                <div className="flex justify-between text-[10px] uppercase font-bold opacity-60 mb-1">
                                    <span>Ciclo Semanal (Día {protocolStatus.cycleDay}/7)</span>
                                </div>
                                <div className="flex space-x-1">
                                    {[1,2,3,4,5,6,7].map(d => (
                                        <div key={d} className={`h-1.5 flex-1 rounded-full ${
                                            d < protocolStatus.cycleDay 
                                                ? (protocolStatus.type === 'ON' ? 'bg-white/40' : 'bg-slate-300')
                                                : d === protocolStatus.cycleDay
                                                    ? (protocolStatus.type === 'ON' ? 'bg-white' : 'bg-emerald-500')
                                                    : (protocolStatus.type === 'ON' ? 'bg-emerald-800/30' : 'bg-slate-100')
                                        }`}></div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Action Card (Separated) */}
                        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 flex flex-col justify-center items-center text-center">
                            <h3 className="text-slate-800 font-bold mb-1">Registro Diario</h3>
                            <p className="text-xs text-slate-400 mb-4">{todayLog ? 'Ya has registrado hoy' : 'Pendiente de hoy'}</p>
                            
                            <button 
                                onClick={() => { setSelectedDate(todayStr); setView('log'); }}
                                className={`w-full py-3 px-4 rounded-xl flex items-center justify-center space-x-2 font-semibold transition-all shadow-md transform hover:scale-[1.02] ${
                                    todayLog 
                                    ? 'bg-slate-100 text-slate-600 border border-slate-200' 
                                    : 'bg-slate-900 text-white hover:bg-slate-800'
                                }`}
                            >
                                {todayLog ? <CheckSquare size={18}/> : <PlusCircle size={18}/>}
                                <span>{todayLog ? 'Editar Registro' : 'Registrar Ahora'}</span>
                            </button>
                        </div>
                    </div>

                    {/* 3. Quick Stats (Metrics) */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
                         <div className="bg-white p-3 rounded-xl border border-slate-100 shadow-sm flex flex-col items-center justify-center text-center">
                             <div className="p-1.5 bg-orange-50 text-orange-500 rounded-full mb-2"><Flame size={16}/></div>
                             <span className="text-xl font-bold text-slate-800">{streak}</span>
                             <span className="text-[10px] text-slate-400 uppercase tracking-wide">Días Racha</span>
                         </div>
                         <div className="bg-white p-3 rounded-xl border border-slate-100 shadow-sm flex flex-col items-center justify-center text-center">
                             <div className="p-1.5 bg-blue-50 text-blue-500 rounded-full mb-2"><Activity size={16}/></div>
                             <span className="text-xl font-bold text-slate-800">{avgMood || '-'}</span>
                             <span className="text-[10px] text-slate-400 uppercase tracking-wide">Ánimo (7d)</span>
                         </div>
                         <div className="bg-white p-3 rounded-xl border border-slate-100 shadow-sm flex flex-col items-center justify-center text-center">
                             <div className="p-1.5 bg-purple-50 text-purple-500 rounded-full mb-2"><Clock size={16}/></div>
                             <span className="text-lg font-bold text-slate-800 mt-1">{nextOnDate}</span>
                             <span className="text-[10px] text-slate-400 uppercase tracking-wide mt-1">Próx. Toma</span>
                         </div>
                         <div className="bg-white p-3 rounded-xl border border-slate-100 shadow-sm flex flex-col items-center justify-center text-center">
                             <div className="p-1.5 bg-emerald-50 text-emerald-500 rounded-full mb-2"><CalendarClock size={16}/></div>
                             <span className="text-xl font-bold text-slate-800">{totalDays}</span>
                             <span className="text-[10px] text-slate-400 uppercase tracking-wide">Días Totales</span>
                         </div>
                    </div>

                    {/* 4. Recent Activity Preview */}
                    <div className="space-y-4">
                        <div className="flex justify-between items-center px-1">
                            <h3 className="font-bold text-slate-800">Actividad Reciente</h3>
                            <button onClick={() => setView('history')} className="text-xs text-emerald-600 font-medium hover:underline">Ver todo</button>
                        </div>
                        <div className="space-y-3">
                            {logs.length === 0 && <p className="text-slate-400 text-sm text-center py-4 bg-slate-50 rounded-lg border border-dashed border-slate-200">Aún no hay registros recientes.</p>}
                            
                            {[...logs].sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 3).map(log => (
                                <div key={log.id} onClick={() => { setSelectedDate(log.date); setView('log'); }} className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow cursor-pointer flex justify-between items-center group">
                                    <div className="flex items-center space-x-3">
                                        <div className={`w-2 h-10 rounded-full ${log.status === 'ON' ? 'bg-emerald-400' : 'bg-slate-300'}`}></div>
                                        <div>
                                            <p className="font-semibold text-slate-700 text-sm">{formatDateEU(log.date)}</p>
                                            <div className="flex items-center space-x-2 text-xs text-slate-500">
                                                <span className="font-bold">{log.status}</span>
                                                <span>•</span>
                                                <span>Ánimo: {log.metrics.mood}/5</span>
                                            </div>
                                        </div>
                                    </div>
                                    <ChevronRight size={16} className="text-slate-300 group-hover:text-emerald-500 transition-colors"/>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
             );
      }
  };

  if (view === 'onboarding') return <Onboarding onComplete={handleOnboardingComplete} onRestore={handleImportData} />;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans flex flex-col md:flex-row">
      
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-64 bg-white border-r border-slate-200 flex-col h-screen sticky top-0 p-4">
         <div className="mb-8 px-2 flex items-center space-x-2 text-emerald-600">
             <div className="w-8 h-8 bg-emerald-100 rounded-lg flex items-center justify-center font-bold">M</div>
             <span className="font-bold text-xl tracking-tight text-slate-800">MicroTracker</span>
         </div>
         
         <nav className="space-y-2 flex-1">
             <SidebarItem id="dashboard" label="Inicio" icon={LayoutDashboard} />
             <SidebarItem id="calendar" label="Calendario" icon={CalendarDays} />
             <SidebarItem id="history" label="Historial" icon={CheckSquare} />
             <SidebarItem id="settings" label="Ajustes" icon={Settings} />
         </nav>

         <button onClick={() => { setSelectedDate(todayStr); setView('log'); }} className="mb-4 w-full bg-slate-900 text-white py-3 rounded-lg font-semibold shadow-md hover:bg-slate-800 flex items-center justify-center space-x-2 transition-all">
             <PlusCircle size={18}/> <span>Nuevo Registro</span>
         </button>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 max-w-4xl mx-auto w-full p-4 md:p-8 md:overflow-y-auto h-screen no-scrollbar">
          {renderViewContent()}
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 py-2 px-6 flex justify-around items-center z-50 pb-safe shadow-[0_-5px_15px_rgba(0,0,0,0.05)]">
            <button 
              onClick={() => setView('dashboard')}
              className={`flex flex-col items-center p-2 ${view === 'dashboard' ? 'text-emerald-600' : 'text-slate-400'}`}
            >
                <LayoutDashboard size={24} />
            </button>
            <button 
              onClick={() => setView('calendar')}
              className={`flex flex-col items-center p-2 ${view === 'calendar' ? 'text-emerald-600' : 'text-slate-400'}`}
            >
                <CalendarDays size={24} />
            </button>
             <button 
              onClick={() => { setSelectedDate(todayStr); setView('log'); }}
              className="bg-slate-900 text-white p-3 rounded-full -mt-8 shadow-lg border-4 border-slate-50 hover:bg-slate-800 transition-colors"
            >
                <PlusCircle size={28} />
            </button>
            <button 
              onClick={() => setView('history')}
              className={`flex flex-col items-center p-2 ${view === 'history' ? 'text-emerald-600' : 'text-slate-400'}`}
            >
                <CheckSquare size={24} />
            </button>
            <button 
              onClick={() => setView('settings')}
              className={`flex flex-col items-center p-2 ${view === 'settings' ? 'text-emerald-600' : 'text-slate-400'}`}
            >
                <Settings size={24} />
            </button>
      </nav>
    </div>
  );
};

export default App;