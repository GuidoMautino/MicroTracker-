export const getProtocolStatus = (date: string, startDate: string) => {
  const start = new Date(startDate);
  start.setHours(0, 0, 0, 0);
  
  const current = new Date(date);
  current.setHours(0, 0, 0, 0);

  const diffTime = current.getTime() - start.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  // If date is before start date
  if (diffDays < 0) return { type: 'WAITING', cycleDay: 0 };

  // Soft Start Logic: 4 Days ON, 3 Days OFF (7 day cycle)
  // Cycle Day 0, 1, 2, 3 => ON
  // Cycle Day 4, 5, 6 => OFF
  // Ensure modulo is always positive and 0-6
  const cycleDayIndex = ((diffDays % 7) + 7) % 7; 
  const isON = cycleDayIndex < 4;

  return {
    type: isON ? 'ON' : 'OFF',
    cycleDay: cycleDayIndex + 1 // 1-based for display (1 to 7)
  };
};

export const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  const day = date.getUTCDate();
  const month = date.toLocaleString('es-ES', { month: 'short', timeZone: 'UTC' });
  return `${day} ${month}`;
};

export const formatDateEU = (dateString: string) => {
    if (!dateString) return '';
    const [year, month, day] = dateString.split('-');
    return `${day}/${month}/${year}`;
};