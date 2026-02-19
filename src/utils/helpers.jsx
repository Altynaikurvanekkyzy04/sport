// Форматирование даты
export const formatDate = (date) => {
  const d = new Date(date);
  return d.toLocaleDateString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });
};

// Форматирование времени
export const formatTime = (date) => {
  const d = new Date(date);
  return d.toLocaleTimeString('ru-RU', {
    hour: '2-digit',
    minute: '2-digit'
  });
};

// Получение статуса матча
export const getMatchStatus = (status) => {
  const statuses = {
    'notstarted': 'Не начался',
    'inprogress': 'В прямом эфире',
    'finished': 'Завершен',
    'postponed': 'Отложен',
    'cancelled': 'Отменен',
    'abandoned': 'Прерван'
  };
  return statuses[status?.toLowerCase()] || status;
};

// Получение цвета по статусу
export const getStatusColor = (status) => {
  const colors = {
    'notstarted': 'secondary',
    'inprogress': 'success',
    'finished': 'dark',
    'postponed': 'warning',
    'cancelled': 'danger',
    'abandoned': 'danger'
  };
  return colors[status?.toLowerCase()] || 'secondary';
};

// Форматирование счета
export const formatScore = (homeScore, awayScore) => {
  return `${homeScore ?? 0} - ${awayScore ?? 0}`;
};

// Получение изображения команды
export const getTeamLogo = (teamId) => {
  return `https://api.sofascore.app/api/v1/team/${teamId}/image`;
};

// Получение изображения игрока
export const getPlayerPhoto = (playerId) => {
  return `https://api.sofascore.app/api/v1/player/${playerId}/image`;
};

// Получение иконки турнира
export const getTournamentLogo = (tournamentId) => {
  return `https://api.sofascore.app/api/v1/unique-tournament/${tournamentId}/image`;
};

// Форматирование больших чисел
export const formatNumber = (num) => {
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + 'M';
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'K';
  }
  return num?.toString();
};

// Получение названия спорта
export const getSportName = (slug) => {
  const sports = {
    'football': 'Футбол',
    'basketball': 'Баскетбол',
    'tennis': 'Теннис',
    'hockey': 'Хоккей',
    'volleyball': 'Волейбол',
    'handball': 'Гандбол',
    'baseball': 'Бейсбол',
    'american-football': 'Американский футбол'
  };
  return sports[slug] || slug;
};

// Проверка, идет ли матч сейчас
export const isLive = (status) => {
  return status?.toLowerCase() === 'inprogress';
};

// Получение процента побед
export const getWinPercentage = (wins, total) => {
  if (!total || total === 0) return 0;
  return ((wins / total) * 100).toFixed(1);
};

// Сокращение имени
export const abbreviateName = (name) => {
  if (!name) return '';
  const parts = name.split(' ');
  if (parts.length === 1) return name;
  return parts[0][0] + '. ' + parts.slice(1).join(' ');
};