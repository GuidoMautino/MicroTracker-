import React, { useState, useEffect } from 'react';
import { DailyLog, UserProfile, JournalEntry, DailyMetrics } from '../types';
import { DEFAULT_METRICS, DEFAULT_JOURNAL, PRACTICES_LIST } from '../constants';
import { Save, X, Calendar as CalendarIcon, AlertCircle } from 'lucide-react';
import { getProtocolStatus, formatDateEU } from '../utils/protocolLogic';

interface Props {
  userProfile: UserProfile;
  selectedDate: string;
  existingLog?: DailyLog;
  onSave: (log: DailyLog) => void;
  onCancel: () => void;
}

const DailyEntryForm: React.FC<Props> = ({ userProfile, selectedDate, existingLog, onSave, onCancel }) => {
  const [currentDate, setCurrentDate] = useState(selectedDate);
  const [status, setStatus] = useState<'ON' | 'OFF'>('OFF');
  const [dose, setDose] = useState(userProfile.defaultDose);
  const [time, setTime] = useState('08:00');
  const [metrics, setMetrics] = useState<DailyMetrics>(DEFAULT_METRICS);
  const [journal, setJournal] = useState<JournalEntry>(DEFAULT_JOURNAL);

  // Recalculate status when date changes if no existing log for that specific date
  // NOTE: Ideally we would fetch the log for the *new* currentDate from the parent, 
  // but for simplicity we just reset/recalc logic if the date changes inside the form.
  useEffect(() => {
    if (existingLog && existingLog.date === currentDate) {
      setStatus(existingLog.status);
      setDose(existingLog.dose);
      setTime(existingLog.time);
      setMetrics(existingLog.metrics);
      setJournal(existingLog.journal);
    } else {
        const protocol = getProtocolStatus(currentDate, userProfile.startDate);
        // Ensure strictly 'ON' or 'OFF' even if protocol returns 'WAITING'
        setStatus(protocol.type === 'ON' ? 'ON' : 'OFF');
    }
  }, [existingLog, userProfile, currentDate]);

  const handleMetricChange = (key: keyof DailyMetrics, val: number) => {
    setMetrics(prev => ({ ...prev, [key]: val }));
  };

  const handleJournalChange = (key: keyof JournalEntry, val: any) => {
    setJournal(prev => ({ ...prev, [key]: val }));
  };

  const togglePractice = (practice: string) => {
    const current = journal.practices;
    if (current.includes(practice)) {
      handleJournalChange('practices', current.filter(p => p !== practice));
    } else {
      handleJournalChange('practices', [...current, practice]);
    }
  };

  const handleSave = () => {
    const log: DailyLog = {
      id: existingLog?.id || crypto.randomUUID(),
      date: currentDate,
      status,
      dose: status === 'ON' ? dose : 0,
      time,
      metrics,
      journal
    };
    onSave(log);
  };

  // Calculate "Entry Depth"
  const calculateDepth = () => {
      let score = 0;
      if (journal.mentalState.length > 3) score += 20;
      if (journal.emotionalState.length > 3) score += 20;
      if (journal.insights.length > 5) score += 20;
      if (journal.freeNotes.length > 5) score += 20;
      if (journal.practices.length > 0) score += 20;
      return score;
  };
  const depth = calculateDepth();

  const MetricSlider = ({ label, value, field }: { label: string, value: number, field: keyof DailyMetrics }) => (
    <div className="mb-4">
      <div className="flex justify-between mb-1">
        <label className="text-sm font-medium text-slate-700">{label}</label>
        <span className="text-sm font-bold text-emerald-600">{value}/5</span>
      </div>
      <input 
        type="range" min="1" max="5" step="1"
        value={value}
        onChange={(e) => handleMetricChange(field, parseInt(e.target.value))}
        className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-emerald-600"
      />
      <div className="flex justify-between text-xs text-slate-400 mt-1">
        <span>Bajo</span>
        <span>Alto</span>
      </div>
    </div>
  );

  return (
    <div className="bg-white rounded-xl shadow-lg border border-slate-100 overflow-hidden flex flex-col max-h-[90vh]">
      {/* Header */}
      <div className="bg-emerald-600 px-6 py-4 text-white flex-shrink-0">
        <div className="flex justify-between items-center mb-2">
            <h2 className="text-lg font-bold">Registro Consciente</h2>
            <button onClick={onCancel} className="p-1 hover:bg-emerald-700 rounded-full"><X size={20}/></button>
        </div>
        
        {/* Date Selector in Header */}
        <div className="flex items-center space-x-2 bg-emerald-700/50 p-2 rounded-lg inline-flex">
            <CalendarIcon size={16} className="text-emerald-100" />
            <input 
                type="date"
                value={currentDate}
                onChange={(e) => setCurrentDate(e.target.value)}
                className="bg-transparent text-white font-medium outline-none text-sm [&::-webkit-calendar-picker-indicator]:invert"
            />
        </div>
      </div>

      <div className="p-6 space-y-8 overflow-y-auto no-scrollbar flex-1">
        {/* Basic Data */}
        <section className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-slate-50 p-4 rounded-lg">
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Estado</label>
            <div className="flex space-x-2">
              <button 
                onClick={() => setStatus('ON')}
                className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${status === 'ON' ? 'bg-emerald-600 text-white' : 'bg-white text-slate-600 border'}`}
              >ON</button>
              <button 
                 onClick={() => setStatus('OFF')}
                 className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${status === 'OFF' ? 'bg-slate-600 text-white' : 'bg-white text-slate-600 border'}`}
              >OFF</button>
            </div>
          </div>
          
          {status === 'ON' && (
            <>
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Dosis (g)</label>
                <input 
                  type="number" step="0.01" 
                  value={dose} 
                  onChange={(e) => setDose(parseFloat(e.target.value))}
                  className="w-full border rounded-md px-3 py-1.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Hora</label>
                <input 
                  type="time" 
                  value={time} 
                  onChange={(e) => setTime(e.target.value)}
                  className="w-full border rounded-md px-3 py-1.5 text-sm"
                />
              </div>
            </>
          )}
        </section>

        {/* Metrics */}
        <section>
          <h3 className="text-md font-semibold text-slate-800 mb-4 border-b pb-2">Métricas de Bienestar (1-5)</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2">
            <MetricSlider label="⚡ Energía" value={metrics.energy} field="energy" />
            <MetricSlider label="😌 Ánimo" value={metrics.mood} field="mood" />
            <MetricSlider label="🎯 Foco" value={metrics.focus} field="focus" />
            <MetricSlider label="😰 Ansiedad" value={metrics.anxiety} field="anxiety" />
            <MetricSlider label="💤 Calidad de Sueño" value={metrics.sleep} field="sleep" />
          </div>
        </section>

        {/* Journal */}
        <section className="space-y-4">
          <div className="flex justify-between items-center border-b pb-2 mb-2">
             <h3 className="text-md font-semibold text-slate-800">Diario Consciente</h3>
             <div className="flex items-center space-x-2 text-xs">
                <span className="text-slate-500">Profundidad:</span>
                <div className="w-20 h-2 bg-slate-200 rounded-full overflow-hidden">
                    <div className={`h-full transition-all duration-500 ${depth < 50 ? 'bg-orange-400' : 'bg-green-500'}`} style={{width: `${depth}%`}}></div>
                </div>
             </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">🧠 Estado Mental Predominante</label>
              <input 
                type="text" placeholder="Ej: Claro, disperso, rumiante..."
                value={journal.mentalState}
                onChange={(e) => handleJournalChange('mentalState', e.target.value)}
                className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">💓 Estado Emocional</label>
              <input 
                type="text" placeholder="Ej: Sereno, irritable, abierto..."
                value={journal.emotionalState}
                onChange={(e) => handleJournalChange('emotionalState', e.target.value)}
                className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm"
              />
            </div>
             <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">💡 Insights / Ideas</label>
              <textarea 
                rows={2}
                value={journal.insights}
                onChange={(e) => handleJournalChange('insights', e.target.value)}
                className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
             <label className="block text-sm font-medium text-slate-700 mb-2">🧘‍♂️ Prácticas del día</label>
             <div className="flex flex-wrap gap-2">
                {PRACTICES_LIST.map(p => (
                  <button
                    key={p}
                    onClick={() => togglePractice(p)}
                    className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
                      journal.practices.includes(p) 
                      ? 'bg-emerald-100 border-emerald-300 text-emerald-800' 
                      : 'bg-white border-slate-200 text-slate-500 hover:border-slate-300'
                    }`}
                  >
                    {p}
                  </button>
                ))}
             </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">📝 Observaciones Libres</label>
            <textarea 
              rows={3}
              value={journal.freeNotes}
              onChange={(e) => handleJournalChange('freeNotes', e.target.value)}
              className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm"
            />
          </div>
          
          {depth < 40 && (
             <div className="bg-blue-50 text-blue-800 text-xs p-3 rounded-lg flex items-start">
                <AlertCircle size={14} className="mr-2 mt-0.5 flex-shrink-0"/>
                <p>Tu registro es un poco breve. Profundizar en el estado emocional o mental ayuda a identificar patrones valiosos a largo plazo.</p>
             </div>
          )}
        </section>
      </div>

       <div className="p-4 border-t border-slate-100 bg-slate-50 flex justify-end flex-shrink-0">
          <button 
            onClick={handleSave}
            className="flex items-center space-x-2 bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-3 rounded-lg font-semibold shadow-md transition-all transform hover:scale-105"
          >
            <Save size={18} />
            <span>Guardar Registro</span>
          </button>
        </div>
    </div>
  );
};

export default DailyEntryForm;