import React, { useState } from 'react';
import { WeeklyReview } from '../types';
import { CheckCircle, AlertCircle } from 'lucide-react';

interface Props {
  weekStart: string;
  onSave: (review: WeeklyReview) => void;
  onCancel: () => void;
}

const WeeklyCheck: React.FC<Props> = ({ weekStart, onSave, onCancel }) => {
  const [review, setReview] = useState<WeeklyReview>({
    id: crypto.randomUUID(),
    weekStartDate: weekStart,
    weekEndDate: new Date().toISOString().split('T')[0],
    stable: false,
    focusChange: 'same',
    overstimulation: false,
    sleepChange: 'same',
    moodPredictable: false,
    decision: 'maintain',
    notes: ''
  });

  const handleChange = (key: keyof WeeklyReview, value: any) => {
    setReview(prev => ({ ...prev, [key]: value }));
  };

  return (
    <div className="bg-white rounded-xl shadow-lg border border-slate-100 overflow-hidden max-w-2xl mx-auto">
       <div className="bg-indigo-600 px-6 py-4 text-white">
        <h2 className="text-lg font-bold">Check de Autorregulación Semanal</h2>
        <p className="text-indigo-200 text-sm">Responde con honestidad para calibrar tu protocolo.</p>
      </div>
      
      <div className="p-6 space-y-6">
        
        {/* Questions */}
        <div className="space-y-4">
          <div className="flex items-center justify-between border-b pb-3 border-slate-100">
            <label className="text-slate-700 font-medium">¿Me siento más estable que hace 7 días?</label>
            <div className="flex space-x-2">
              <button onClick={() => handleChange('stable', true)} className={`px-3 py-1 rounded ${review.stable ? 'bg-indigo-100 text-indigo-700 font-bold' : 'text-slate-400'}`}>Sí</button>
              <button onClick={() => handleChange('stable', false)} className={`px-3 py-1 rounded ${!review.stable ? 'bg-red-100 text-red-700 font-bold' : 'text-slate-400'}`}>No</button>
            </div>
          </div>

          <div className="flex items-center justify-between border-b pb-3 border-slate-100">
            <label className="text-slate-700 font-medium">¿Mi foco...?</label>
            <select 
              value={review.focusChange} 
              onChange={(e) => handleChange('focusChange', e.target.value)}
              className="bg-slate-50 border-slate-300 rounded px-2 py-1 text-sm"
            >
              <option value="improved">Mejoró</option>
              <option value="same">Sigue igual</option>
              <option value="worsened">Empeoró</option>
            </select>
          </div>

          <div className="flex items-center justify-between border-b pb-3 border-slate-100">
            <label className="text-slate-700 font-medium">¿Hubo signos de sobreestimulación?</label>
             <div className="flex space-x-2">
              <button onClick={() => handleChange('overstimulation', true)} className={`px-3 py-1 rounded ${review.overstimulation ? 'bg-indigo-100 text-indigo-700 font-bold' : 'text-slate-400'}`}>Sí</button>
              <button onClick={() => handleChange('overstimulation', false)} className={`px-3 py-1 rounded ${!review.overstimulation ? 'bg-emerald-100 text-emerald-700 font-bold' : 'text-slate-400'}`}>No</button>
            </div>
          </div>

           <div className="flex items-center justify-between border-b pb-3 border-slate-100">
            <label className="text-slate-700 font-medium">¿El sueño fue...?</label>
            <select 
              value={review.sleepChange} 
              onChange={(e) => handleChange('sleepChange', e.target.value)}
              className="bg-slate-50 border-slate-300 rounded px-2 py-1 text-sm"
            >
              <option value="better">Mejor</option>
              <option value="same">Igual</option>
              <option value="worse">Peor</option>
            </select>
          </div>

           <div className="flex items-center justify-between border-b pb-3 border-slate-100">
            <label className="text-slate-700 font-medium">¿Mi estado anímico es más predecible?</label>
             <div className="flex space-x-2">
              <button onClick={() => handleChange('moodPredictable', true)} className={`px-3 py-1 rounded ${review.moodPredictable ? 'bg-indigo-100 text-indigo-700 font-bold' : 'text-slate-400'}`}>Sí</button>
              <button onClick={() => handleChange('moodPredictable', false)} className={`px-3 py-1 rounded ${!review.moodPredictable ? 'bg-red-100 text-red-700 font-bold' : 'text-slate-400'}`}>No</button>
            </div>
          </div>
        </div>

        {/* Decision */}
        <div className="bg-indigo-50 p-4 rounded-lg">
          <label className="block text-sm font-bold text-indigo-800 mb-2 flex items-center">
            <CheckCircle size={16} className="mr-2"/> Decisión para la semana siguiente:
          </label>
          <div className="grid grid-cols-2 gap-2">
            {[
              { val: 'maintain', label: 'Mantener dosis' },
              { val: 'lower', label: 'Bajar dosis' },
              { val: 'pause', label: 'Pausar' },
              { val: 'evaluate_stack', label: 'Evaluar Stack (Melena de león)' }
            ].map((opt) => (
              <button
                key={opt.val}
                onClick={() => handleChange('decision', opt.val)}
                className={`p-2 rounded text-sm text-center border transition-all ${
                  review.decision === opt.val 
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-md' 
                  : 'bg-white text-slate-600 border-indigo-200 hover:border-indigo-400'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex justify-between pt-4">
           <button onClick={onCancel} className="text-slate-500 hover:text-slate-700 px-4">Cancelar</button>
           <button onClick={() => onSave(review)} className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2 rounded-lg font-semibold shadow">
             Guardar Revisión
           </button>
        </div>

      </div>
    </div>
  );
};

export default WeeklyCheck;
