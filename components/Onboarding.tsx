import React, { useState, useRef } from 'react';
import { UserProfile } from '../types';
import { Leaf, ArrowRight, Brain, Calendar, Sparkles, Loader2, Upload, FileJson } from 'lucide-react';
import { refineIntention } from '../services/geminiService';

interface Props {
  onComplete: (profile: UserProfile) => void;
  onRestore: (data: any) => void;
}

const Onboarding: React.FC<Props> = ({ onComplete, onRestore }) => {
  const [step, setStep] = useState(0); // 0 = Welcome/Selection, 1..3 = Setup
  const [isRefining, setIsRefining] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [profile, setProfile] = useState<UserProfile>({
    startDate: new Date().toISOString().split('T')[0],
    defaultDose: 0.20,
    substance: 'Psilocibina',
    experience: true,
    breakTimeMonths: 6,
    goal: '',
    protocol: 'soft-start',
  });

  const handleChange = (field: keyof UserProfile, value: any) => {
    setProfile(prev => ({ ...prev, [field]: value }));
  };

  const handleRefineGoal = async () => {
      if (!profile.goal.trim()) return;
      setIsRefining(true);
      const betterGoal = await refineIntention(profile.goal);
      handleChange('goal', betterGoal);
      setIsRefining(false);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        if (window.confirm("Se restaurarán tus datos y se recargará la aplicación. ¿Continuar?")) {
            onRestore(json);
        }
      } catch (err) {
        alert("El archivo seleccionado no es válido.");
      }
    };
    reader.readAsText(file);
  };

  const nextStep = () => setStep(prev => prev + 1);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-gradient-to-br from-slate-50 to-emerald-50">
      <div className="bg-white rounded-2xl shadow-xl p-8 max-w-lg w-full">
        <div className="flex items-center justify-center mb-6 text-emerald-600">
          <Brain size={48} />
        </div>
        
        {step === 0 && (
          <div className="text-center space-y-6 animate-in fade-in zoom-in duration-300">
             <h1 className="text-3xl font-bold text-slate-800">MicroTracker</h1>
             <p className="text-slate-500">Tu compañero para un proceso de microdosis consciente, seguro y medible.</p>
             
             <div className="space-y-3 pt-4">
                 <button 
                    onClick={nextStep}
                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-4 rounded-xl shadow-lg transition-transform transform hover:scale-[1.02] flex items-center justify-center"
                 >
                     <Sparkles className="mr-2" size={20}/>
                     Comenzar Nuevo Proceso
                 </button>

                 <div className="relative">
                    <div className="absolute inset-0 flex items-center">
                        <div className="w-full border-t border-slate-200"></div>
                    </div>
                    <div className="relative flex justify-center text-sm">
                        <span className="px-2 bg-white text-slate-400">o si ya tienes datos</span>
                    </div>
                </div>

                 <button 
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full bg-white border-2 border-slate-200 hover:border-emerald-500 text-slate-600 hover:text-emerald-600 font-semibold py-3 rounded-xl transition-colors flex items-center justify-center"
                 >
                     <Upload className="mr-2" size={20}/>
                     Cargar Copia de Seguridad (JSON)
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
        )}

        {step > 0 && (
            <>
                <h1 className="text-xl font-bold text-center text-slate-800 mb-2">Configuración Inicial</h1>
                <p className="text-center text-slate-500 mb-8 text-sm">Paso {step} de 3</p>
            </>
        )}

        {step === 1 && (
          <div className="space-y-4 animate-in slide-in-from-right duration-300">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Fecha de inicio</label>
              <div className="relative">
                <Calendar className="absolute left-3 top-3 text-slate-400" size={18} />
                <input 
                  type="date" 
                  value={profile.startDate}
                  onChange={(e) => handleChange('startDate', e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
               <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Dosis (g)</label>
                <input 
                  type="number" step="0.01"
                  value={profile.defaultDose}
                  onChange={(e) => handleChange('defaultDose', parseFloat(e.target.value))}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                />
               </div>
               <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Sustancia</label>
                <select 
                  value={profile.substance}
                  onChange={(e) => handleChange('substance', e.target.value)}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                >
                  <option value="Psilocibina">Psilocibina</option>
                  <option value="LSD">LSD</option>
                  <option value="Melena de León">Melena de León</option>
                </select>
               </div>
            </div>

            <button onClick={nextStep} className="w-full mt-6 bg-slate-800 hover:bg-slate-900 text-white font-semibold py-3 rounded-lg flex items-center justify-center transition-colors">
              Siguiente <ArrowRight size={18} className="ml-2" />
            </button>
            <button onClick={() => setStep(0)} className="w-full mt-2 text-slate-400 text-xs hover:text-slate-600">Volver</button>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4 animate-in slide-in-from-right duration-300">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Tu Intención u Objetivo</label>
              <p className="text-xs text-slate-500 mb-2">Describe brevemente qué buscas. Luego puedes usar la IA para potenciarlo.</p>
              <textarea 
                placeholder="Ej: Quiero sentirme menos ansioso y más conectado..."
                value={profile.goal}
                onChange={(e) => handleChange('goal', e.target.value)}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none h-32 resize-none text-sm"
              />
              <button 
                onClick={handleRefineGoal}
                disabled={isRefining || !profile.goal}
                className="mt-2 text-xs flex items-center text-indigo-600 hover:text-indigo-800 font-medium disabled:opacity-50"
              >
                 {isRefining ? <Loader2 className="animate-spin mr-1" size={14}/> : <Sparkles size={14} className="mr-1"/>}
                 {isRefining ? 'Mejorando...' : 'Mejorar redacción con IA'}
              </button>
            </div>

            <div className="flex items-center space-x-3 mt-4">
              <input 
                type="checkbox" 
                id="exp"
                checked={profile.experience}
                onChange={(e) => handleChange('experience', e.target.checked)}
                className="w-5 h-5 text-emerald-600 rounded focus:ring-emerald-500 border-gray-300"
              />
              <label htmlFor="exp" className="text-sm text-slate-700">Tengo experiencia previa con psicoactivos</label>
            </div>

            {profile.experience && (
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Meses de descanso previo</label>
                <input 
                  type="number"
                  value={profile.breakTimeMonths}
                  onChange={(e) => handleChange('breakTimeMonths', parseInt(e.target.value))}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                />
              </div>
            )}

            <button onClick={nextStep} className="w-full mt-6 bg-slate-800 hover:bg-slate-900 text-white font-semibold py-3 rounded-lg flex items-center justify-center transition-colors">
              Siguiente <ArrowRight size={18} className="ml-2" />
            </button>
            <button onClick={() => setStep(1)} className="w-full mt-2 text-slate-400 text-xs hover:text-slate-600">Volver</button>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-6 animate-in slide-in-from-right duration-300">
            <h3 className="font-semibold text-slate-800">Protocolo Sugerido: Soft Start</h3>
            
            <div className="bg-emerald-50 p-4 rounded-lg space-y-2 text-sm text-emerald-800">
              <div className="flex items-center"><Leaf size={16} className="mr-2"/> 4 días ON / 3 días OFF</div>
              <div className="flex items-center"><Leaf size={16} className="mr-2"/> Dosis: {profile.defaultDose}g</div>
              <div className="flex items-center"><Leaf size={16} className="mr-2"/> Sin stacking (primera semana)</div>
            </div>

            <p className="text-xs text-slate-500 text-center">
              Al continuar, aceptas que esta herramienta es solo para registro y observación personal. 
              No es asesoramiento médico.
            </p>

            <button onClick={() => onComplete(profile)} className="w-full bg-slate-800 hover:bg-slate-900 text-white font-semibold py-3 rounded-lg flex items-center justify-center transition-colors shadow-lg">
              Comenzar Proceso
            </button>
            <button onClick={() => setStep(2)} className="w-full mt-2 text-slate-400 text-xs hover:text-slate-600">Volver</button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Onboarding;