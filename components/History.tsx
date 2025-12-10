import React, { useState } from 'react';
import { DailyLog, UserProfile, WeeklyReview } from '../types';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { generateWeeklyInsights } from '../services/geminiService';
import { Sparkles, Loader2, Calendar, TrendingUp } from 'lucide-react';
import { formatDateEU } from '../utils/protocolLogic';

interface Props {
  logs: DailyLog[];
  reviews: WeeklyReview[];
  userProfile: UserProfile;
}

const History: React.FC<Props> = ({ logs, reviews, userProfile }) => {
  const [insight, setInsight] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Prepare data for chart - sort by date
  const chartData = [...logs]
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .map(log => ({
      date: log.date.slice(5), // MM-DD for chart axis is still short
      fullDate: formatDateEU(log.date),
      Mood: log.metrics.mood,
      Focus: log.metrics.focus,
      Dose: log.status === 'ON' ? log.dose : 0
    }));

  const handleGenerateInsight = async () => {
    setLoading(true);
    setInsight(null);
    const recentLogs = logs.sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 10);
    const result = await generateWeeklyInsights(recentLogs, userProfile);
    setInsight(result);
    setLoading(false);
  };

  return (
    <div className="space-y-6 pb-20">
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
        <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center"><TrendingUp className="mr-2 text-emerald-600" size={20}/> Evolución: Ánimo y Foco</h2>
        <div className="h-64 w-full">
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="date" stroke="#94a3b8" fontSize={12} tickLine={false} />
                <YAxis domain={[0, 6]} stroke="#94a3b8" fontSize={12} tickLine={false} />
                <Tooltip 
                  labelFormatter={(label, payload) => payload[0]?.payload.fullDate || label}
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Line type="monotone" dataKey="Mood" stroke="#10b981" strokeWidth={2} dot={{r:4}} name="Ánimo" />
                <Line type="monotone" dataKey="Focus" stroke="#6366f1" strokeWidth={2} dot={{r:4}} name="Foco" />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex items-center justify-center text-slate-400">
              No hay suficientes datos para mostrar la gráfica.
            </div>
          )}
        </div>
      </div>

      <div className="bg-gradient-to-r from-emerald-50 to-teal-50 p-6 rounded-xl border border-emerald-100">
        <div className="flex justify-between items-start mb-4">
           <h3 className="font-bold text-emerald-900 flex items-center"><Sparkles size={18} className="mr-2"/> Análisis Inteligente (Gemini)</h3>
           <button 
            onClick={handleGenerateInsight} 
            disabled={loading || logs.length === 0}
            className="bg-emerald-600 text-white text-xs px-3 py-1.5 rounded-full hover:bg-emerald-700 disabled:opacity-50 flex items-center"
           >
             {loading ? <Loader2 className="animate-spin mr-1" size={12}/> : null}
             {loading ? 'Analizando...' : 'Analizar Patrones'}
           </button>
        </div>
        {insight ? (
          <div className="text-sm text-emerald-800 leading-relaxed bg-white/50 p-4 rounded-lg">
            {insight}
          </div>
        ) : (
          <p className="text-xs text-emerald-600">
            {logs.length === 0 ? "Registra al menos un día para ver análisis." : "Haz clic para analizar tus últimos registros y encontrar correlaciones."}
          </p>
        )}
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
         <h2 className="text-lg font-bold text-slate-800 p-4 border-b border-slate-100 flex items-center"><Calendar className="mr-2 text-indigo-600" size={20}/> Historial de Registros</h2>
         <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-500 font-medium">
                <tr>
                  <th className="px-4 py-3">Fecha</th>
                  <th className="px-4 py-3">Estado</th>
                  <th className="px-4 py-3">Dosis</th>
                  <th className="px-4 py-3">Métricas (E/A/F)</th>
                  <th className="px-4 py-3">Notas</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {logs.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-4 py-6 text-center text-slate-400">Sin registros aún.</td>
                  </tr>
                )}
                {[...logs].sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map(log => (
                  <tr key={log.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3 font-medium text-slate-700">{formatDateEU(log.date)}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded text-xs font-bold ${log.status === 'ON' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                        {log.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-600">{log.dose > 0 ? `${log.dose}g` : '-'}</td>
                    <td className="px-4 py-3 text-slate-600">
                      {log.metrics.energy}/{log.metrics.mood}/{log.metrics.focus}
                    </td>
                    <td className="px-4 py-3 text-slate-500 truncate max-w-[150px]">{log.journal.insights || log.journal.freeNotes || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
         </div>
      </div>
    </div>
  );
};

export default History;