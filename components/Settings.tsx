import React, { useRef } from 'react';
import { Download, Upload, Trash2, ArrowLeft, Copy, FileText } from 'lucide-react';
import { DailyLog, UserProfile, WeeklyReview } from '../types';
import { formatDateEU } from '../utils/protocolLogic';

interface Props {
  logs: DailyLog[];
  reviews: WeeklyReview[];
  userProfile: UserProfile | null;
  onImport: (data: any) => void;
  onClear: () => void;
  onBack: () => void;
}

const Settings: React.FC<Props> = ({ logs, reviews, userProfile, onImport, onClear, onBack }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExport = () => {
    const data = {
      userProfile,
      logs,
      reviews,
      exportDate: new Date().toISOString(),
      appVersion: '1.0'
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `microtracker_backup_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleCopyReport = () => {
    if (!userProfile) return;
    
    let report = `🧠 REPORTE MICROTRACKER\n`;
    report += `Objetivo: ${userProfile.goal || 'Sin especificar'}\n`;
    report += `Inicio: ${formatDateEU(userProfile.startDate)}\n`;
    report += `Dosis Base: ${userProfile.defaultDose}g\n\n`;
    report += `--- REGISTROS ---\n`;

    const sortedLogs = [...logs].sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    
    if (sortedLogs.length === 0) report += "No hay registros aún.\n";

    sortedLogs.forEach(l => {
        report += `📅 ${formatDateEU(l.date)} | ${l.status} ${l.status === 'ON' ? `(${l.dose}g)` : ''}\n`;
        report += `📊 Energía: ${l.metrics.energy} | Ánimo: ${l.metrics.mood} | Foco: ${l.metrics.focus}\n`;
        if (l.journal.mentalState) report += `🧠 Mente: ${l.journal.mentalState}\n`;
        if (l.journal.emotionalState) report += `❤️ Emoción: ${l.journal.emotionalState}\n`;
        if (l.journal.insights) report += `💡 Insight: ${l.journal.insights}\n`;
        report += `--------------------------------\n`;
    });

    navigator.clipboard.writeText(report)
      .then(() => alert("✅ Reporte copiado al portapapeles. Pégalo en tus notas."))
      .catch(() => alert("❌ Error al copiar."));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        if (window.confirm("Esto reemplazará tus datos actuales con los del archivo. ¿Estás seguro?")) {
            onImport(json);
        }
      } catch (err) {
        alert("Error al leer el archivo. Asegúrate de que sea un JSON válido.");
      } finally {
        // Reset the input so the user can re-upload the same file if they want to try again (e.g., if cancelled)
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
      }
    };
    reader.readAsText(file);
  };

  const handleClearAll = () => {
      if (window.confirm("¡CUIDADO! Esto borrará TODOS tus registros y tu perfil. Esta acción no se puede deshacer. ¿Continuar?")) {
          onClear();
      }
  };

  return (
    <div className="bg-white rounded-xl shadow-lg border border-slate-100 overflow-hidden min-h-[50vh]">
      <div className="bg-slate-800 px-6 py-4 flex items-center text-white">
        <button type="button" onClick={onBack} className="mr-4 hover:bg-slate-700 p-1 rounded-full"><ArrowLeft size={20}/></button>
        <h2 className="text-lg font-bold">Ajustes y Datos</h2>
      </div>

      <div className="p-6 space-y-8">
        
        <section>
            <h3 className="text-md font-bold text-slate-800 mb-2">Respaldo de Información</h3>
            <p className="text-sm text-slate-500 mb-4">
                Elige cómo quieres guardar tu progreso. "Texto" es ideal para leerlo tú mismo; "JSON" es para restaurar la app en otro dispositivo.
            </p>
            
            <div className="space-y-3">
                <button 
                    type="button"
                    onClick={handleCopyReport}
                    className="w-full flex items-center justify-between bg-white text-slate-700 border border-slate-300 px-4 py-4 rounded-xl hover:bg-slate-50 transition-colors shadow-sm group"
                >
                    <div className="flex items-center space-x-3">
                        <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg group-hover:bg-indigo-100"><Copy size={20}/></div>
                        <div className="text-left">
                            <span className="font-semibold block text-slate-800">Copiar Reporte de Texto</span>
                            <span className="text-xs text-slate-500">Para pegar en Notes, WhatsApp, Word...</span>
                        </div>
                    </div>
                    <FileText size={18} className="text-slate-300 group-hover:text-indigo-500"/>
                </button>

                <div className="grid grid-cols-2 gap-3">
                    <button 
                        type="button"
                        onClick={handleExport}
                        className="flex flex-col items-center justify-center space-y-2 bg-emerald-50 text-emerald-700 border border-emerald-200 px-4 py-4 rounded-xl hover:bg-emerald-100 transition-colors"
                    >
                        <Download size={24}/>
                        <span className="font-semibold text-sm">Descargar JSON</span>
                    </button>

                    <button 
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="flex flex-col items-center justify-center space-y-2 bg-slate-50 text-slate-700 border border-slate-200 px-4 py-4 rounded-xl hover:bg-slate-100 transition-colors"
                    >
                        <Upload size={24}/>
                        <span className="font-semibold text-sm">Restaurar JSON</span>
                    </button>
                    <input 
                        type="file" 
                        ref={fileInputRef} 
                        className="hidden" 
                        accept=".json" 
                        onChange={handleFileChange}
                    />
                </div>
            </div>
        </section>

        <section className="pt-6 border-t border-slate-100">
            <h3 className="text-md font-bold text-red-600 mb-2">Zona de Peligro</h3>
            <button 
                type="button"
                onClick={handleClearAll}
                className="flex items-center text-red-500 hover:text-red-700 text-sm font-medium p-2 hover:bg-red-50 rounded-lg transition-colors w-full"
            >
                <Trash2 size={16} className="mr-2"/>
                Borrar todos los datos y reiniciar app
            </button>
        </section>

      </div>
    </div>
  );
};

export default Settings;