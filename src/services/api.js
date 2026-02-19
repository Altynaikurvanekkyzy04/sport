import axios from 'axios';

const API_KEY = 'a9fe2b8a69msh88de2166b5bbbe7p13a40ejsn1c6d878240f4';
const API_HOST = 'sofascore.p.rapidapi.com';
const BASE_URL = 'https://sofascore.p.rapidapi.com';

const apiClient = axios.create({
  baseURL: BASE_URL,
  headers: {
    'X-RapidAPI-Key': API_KEY,
    'X-RapidAPI-Host': API_HOST
  }
});

export const searchAPI = {
  search: (query, type = 'all', page = 0) =>
    apiClient.get('/search', {
      params: { q: query, type, page }
    })
};

export const categoriesAPI = {
  getCategories: () => apiClient.get('/categories/list'),
  getCategoriesListLive: () => apiClient.get('/categories/list-live')
};

export const tournamentsAPI = {
  getTournaments: (categoryId = 1) =>
    apiClient.get('/tournaments/list', {
      params: { categoryId }
    }),


  getTournamentDetails: (tournamentId) =>
    apiClient.get('/tournaments/detail', {
      params: { tournamentId }
    }),


  getTournamentTopPlayers: (tournamentId, seasonId) =>
    apiClient.get('/tournaments/get-top-players', {
      params: { tournamentId, seasonId }
    }),


  getTournamentTeams: (tournamentId, seasonId) =>
    apiClient.get('/tournaments/get-top-teams', {
      params: { tournamentId, seasonId }
    }),


  getTournamentStandings: (tournamentId, seasonId) =>
    apiClient.get('/tournaments/get-standings', {
      params: { tournamentId, seasonId }
    }),


  getLiveEvents: (sport = 'football') =>
    apiClient.get('/tournaments/get-live-events', {
      params: { sport }
    }),


  getTournamentSeasons: (tournamentId) =>
    apiClient.get('/tournaments/get-seasons', {
      params: { tournamentId }
    }),


  getTournamentEvents: (tournamentId, seasonId, round) =>
    apiClient.get('/tournaments/get-events-by-round', {
      params: { tournamentId, seasonId, round }
    })
};

export const teamsAPI = {
  getTeamDetail: (teamId) =>
    apiClient.get('/teams/detail', { params: { teamId } }),

  getTeamPerformance: (teamId) =>
    apiClient.get('/teams/get-performance', { params: { teamId } }),

  getTeamTournaments: (teamId) =>
    apiClient.get('/teams/get-tournaments', { params: { teamId } }),

  getTeamSquad: (teamId) =>
  apiClient.get('/teams/get-squad', { params: { teamId } }),

  getTeamStatistics: (teamId, tournamentId, seasonId) =>
    apiClient.get('/teams/get-statistics', {
      params: { teamId, tournamentId, seasonId }
    }),

  getTeamRanks: (teamId) =>
    apiClient.get('/teams/get-ranks', { params: { teamId } })
};

export const playersAPI = {
  getPlayers: (teamId) =>
    apiClient.get('/players/detail', { params: { teamId } }),

  getPlayerImage: (playerId) =>
    apiClient.get('/players/get-image', { params: { playerId } }),

  getPlayerDetails: (playerId) =>
    apiClient.get('/players/detail', { params: { playerId } }),

  getPlayerStatistics: (playerId, tournamentId, seasonId) =>
    apiClient.get('/players/get-statistics', {
      params: { playerId, tournamentId, seasonId }
    }),

  getPlayerCharacteristics: (playerId) =>
    apiClient.get('/players/get-characteristics', { params: { playerId } })
};

export const matchesAPI = {
  getMatchDetail: (matchId) =>
    apiClient.get('/matches/detail', { params: { matchId } }),

  getMatchStatistics: (matchId) =>
    apiClient.get('/matches/get-statistics', { params: { matchId } }),

  getMatchLineups: (matchId) =>
    apiClient.get('/matches/get-lineups', { params: { matchId } }),

  getMatchIncidents: (matchId) =>
    apiClient.get('/matches/get-incidents', { params: { matchId } }),

  getMatchBestPlayers: (matchId) =>
    apiClient.get('/matches/get-best-players', { params: { matchId } }),

  getLiveMatches: (sport = 'football') =>
    apiClient.get('/tournaments/get-live-events', {
      params: { sport }
    }), 
};

export default apiClient;