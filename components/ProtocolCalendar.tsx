import React from 'react';
import { DailyLog, UserProfile } from '../types';
import { getProtocolStatus } from '../utils/protocolLogic';
import { ChevronLeft, ChevronRight, Check, Circle } from 'lucide-react';

interface Props {
  userProfile: UserProfile;
  logs: DailyLog[];
  onSelectDate: (date: string) => void;
  onCancel: () => void;
}

const ProtocolCalendar: React.FC<Props> = ({ userProfile, logs, onSelectDate, onCancel }) => {
  const [currentDate, setCurrentDate] = React.useState(new Date());

  const getDaysInMonth = (year: number, month: number) => {
    return new Date(year, month + 1, 0).getDate();
  };

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const daysInMonth = getDaysInMonth(year, month);
  const firstDayOfMonth = new Date(year, month, 1).getDay(); // 0 = Sunday

  // Adjust for Monday start if desired, but standard 0=Sun is easier for grid
  const days = [];
  // Empty slots for previous month
  for (let i = 0; i < firstDayOfMonth; i++) {
    days.push(null);
  }
  // Days of current month
  for (let i = 1; i <= daysInMonth; i++) {
    days.push(new Date(year, month, i));
  }

  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const todayStr = new Date().toISOString().split('T')[0];

  return (
    <div className="bg-white rounded-xl shadow-lg border border-slate-100 overflow-hidden h-full flex flex-col">
      <div className="bg-slate-800 p-4 flex justify-between items-center text-white">
        <h2 className="font-bold text-lg capitalize">
          {currentDate.toLocaleString('es-ES', { month: 'long', year: 'numeric' })}
        </h2>
        <div className="flex space-x-4">
          <button onClick={handlePrevMonth}><ChevronLeft /></button>
          <button onClick={handleNextMonth}><ChevronRight /></button>
        </div>
      </div>

      <div className="p-4 flex-1 overflow-y-auto">
        <div className="grid grid-cols-7 gap-2 mb-2 text-center text-xs font-bold text-slate-400 uppercase">
          <div>Dom</div><div>Lun</div><div>Mar</div><div>Mié</div><div>Jue</div><div>Vie</div><div>Sáb</div>
        </div>
        <div className="grid grid-cols-7 gap-2">
          {days.map((date, idx) => {
            if (!date) return <div key={`empty-${idx}`} className="h-14 sm:h-20" />;
            
            const dateStr = date.toISOString().split('T')[0];
            const log = logs.find(l => l.date === dateStr);
            const { type } = getProtocolStatus(dateStr, userProfile.startDate);
            const isToday = dateStr === todayStr;

            // Styles based on protocol
            let bgClass = 'bg-slate-50 border-slate-100';
            if (type === 'ON') bgClass = 'bg-emerald-50 border-emerald-200';
            if (type === 'OFF') bgClass = 'bg-slate-100 border-slate-200 opacity-70';
            
            if (isToday) bgClass += ' ring-2 ring-slate-800';

            return (
              <button 
                key={dateStr}
                onClick={() => onSelectDate(dateStr)}
                className={`h-14 sm:h-20 rounded-lg border flex flex-col items-center justify-between p-1 transition-all hover:shadow-md relative ${bgClass}`}
              >
                <span className={`text-xs font-medium ${isToday ? 'bg-slate-800 text-white w-5 h-5 rounded-full flex items-center justify-center' : 'text-slate-500'}`}>
                  {date.getDate()}
                </span>
                
                {/* Protocol Indicator */}
                <span className={`text-[10px] font-bold uppercase ${type === 'ON' ? 'text-emerald-600' : 'text-slate-400'}`}>
                    {type}
                </span>

                {/* Status Indicator */}
                <div className="mb-1">
                  {log ? (
                    <Check size={16} className={log.status === 'ON' ? 'text-emerald-600' : 'text-slate-500'} />
                  ) : (
                    <div className="w-4 h-4" /> // Spacer
                  )}
                </div>
              </button>
            );
          })}
        </div>
        
        <div className="mt-6 space-y-2">
            <h3 className="text-sm font-bold text-slate-700">Leyenda</h3>
            <div className="flex items-center space-x-4 text-xs text-slate-600">
                <div className="flex items-center"><div className="w-3 h-3 bg-emerald-100 border border-emerald-300 rounded mr-2"></div> Día de Toma (ON)</div>
                <div className="flex items-center"><div className="w-3 h-3 bg-slate-100 border border-slate-300 rounded mr-2"></div> Día de Descanso (OFF)</div>
            </div>
            <p className="text-xs text-slate-400 mt-4">
                Toca cualquier día para añadir o editar un registro.
            </p>
        </div>
      </div>
      
       <div className="p-4 border-t border-slate-100 text-center">
            <button onClick={onCancel} className="text-slate-500 hover:text-slate-800 text-sm font-medium">Volver al Inicio</button>
       </div>
    </div>
  );
};

export default ProtocolCalendar;