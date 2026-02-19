import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Container, Row, Col, Card, Tab, Tabs, Table, Badge, Alert, Spinner } from 'react-bootstrap';
import { teamsAPI, tournamentsAPI } from '../services/api';
import Loading from '../components/Loading';

const POSITION_LABELS = {
  G:  'Вратари',
  D:  'Защитники',
  M:  'Полузащитники',
  F:  'Нападающие',
};

const STAT_NAMES = {
  avgRating:              'Средний рейтинг',
  goals:                  'Голы',
  assists:                'Голевые передачи',
  shots:                  'Удары',
  shotsOnTarget:          'Удары в створ',
  possession:             'Владение мячом %',
  accuratePasses:         'Точных передач',
  accuratePassesPercentage: 'Точность передач %',
  yellowCards:            'Жёлтые карточки',
  redCards:               'Красные карточки',
  tackles:                'Подкатов',
  interceptions:          'Перехватов',
  saves:                  'Сейвов',
  cleanSheets:            'Сухих матчей',
  cornerKicks:            'Угловых',
  freeKicks:              'Штрафных',
  offsides:               'Офсайдов',
  fouls:                  'Фолов',
  bigChances:             'Больших моментов',
  bigChancesMissed:       'Упущено моментов',
};

const TeamDetail = () => {
  const { teamId } = useParams();
  const [team, setTeam]               = useState(null);
  const [performance, setPerformance] = useState(null);
  const [tournaments, setTournaments] = useState([]);
  const [players, setPlayers]         = useState([]);
  const [ranks, setRanks]             = useState(null);
  const [statistics, setStatistics]   = useState(undefined);
  const [statsLoading, setStatsLoading] = useState(false);
  const [selectedTournament, setSelectedTournament] = useState(null);

  const [loading, setLoading]         = useState(true);
  const [error, setError]             = useState(null);

  const fetchTeamData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const teamResponse = await teamsAPI.getTeamDetail(teamId);
      const teamData = teamResponse.data?.team || teamResponse.data;
      setTeam(teamData);
      console.log('team raw:', JSON.stringify(teamData));

      try {
        const perfResponse = await teamsAPI.getTeamPerformance(teamId);
        console.log('performance raw:', JSON.stringify(perfResponse.data));
        setPerformance(perfResponse.data);
      } catch (err) { console.log('Производительность недоступна'); }

      try {
        const tournamentsResponse = await teamsAPI.getTeamTournaments(teamId);
        console.log('tournaments raw:', JSON.stringify(tournamentsResponse.data));
        setTournaments(tournamentsResponse.data?.uniqueTournaments || []);
      } catch (err) { console.log('Турниры недоступны'); }

      try {
        const playersResponse = await teamsAPI.getTeamSquad(teamId);
        console.log('squad raw:', JSON.stringify(playersResponse.data).slice(0, 500));
        const rawPlayers = playersResponse.data?.players || [];
        const squadData = rawPlayers.map(entry => entry.player || entry);
        setPlayers(squadData);
      } catch (err) { console.log('Игроки недоступны'); }

      try {
        const ranksResponse = await teamsAPI.getTeamRanks(teamId);
        console.log('ranks keys:', Object.keys(ranksResponse.data || {}));
        console.log('ranks data:', JSON.stringify(ranksResponse.data).slice(0, 500));
        setRanks(ranksResponse.data);
      } catch (err) { console.log('Ранги недоступны'); }

    } catch (err) {
      console.error('Ошибка загрузки данных команды:', err);
      setError('Не удалось загрузить данные команды');
    } finally {
      setLoading(false);
    }
  }, [teamId]);

  useEffect(() => { fetchTeamData(); }, [fetchTeamData]);

  const handleTournamentSelect = useCallback(async (tournament) => {
    setSelectedTournament(tournament);
    setStatsLoading(true);
    setStatistics(undefined);

    try {
      let seasonId = null;
      try {
        const seasonsResp = await tournamentsAPI.getTournamentSeasons(tournament.tournamentId);
        const seasons = seasonsResp.data?.seasons || seasonsResp.data || [];
        seasonId = seasons[0]?.id;
        console.log('seasonId:', seasonId);
      } catch (e) { console.log('Сезоны недоступны'); }

      if (!seasonId) { setStatistics(null); return; }

      const statsResp = await teamsAPI.getTeamStatistics(teamId, tournament.tournamentId, seasonId);
      console.log('team statistics raw:', JSON.stringify(statsResp.data));

      if (statsResp.data?.error) {
        setStatistics(null);
      } else {
        setStatistics(statsResp.data?.statistics || statsResp.data);
      }
    } catch (err) {
      setStatistics(null);
    } finally {
      setStatsLoading(false);
    }
  }, [teamId]);

  if (loading) return <Loading message="Загрузка данных команды..." />;
  if (error)   return <Container className="mt-4"><Alert variant="danger">{error}</Alert></Container>;
  if (!team)   return <Container className="mt-4"><Alert variant="warning">Команда не найдена</Alert></Container>;

  const renderSquad = () => {
    if (!players.length) return <Alert variant="info">Информация о составе недоступна</Alert>;

    const groups = {};
    players.forEach(player => {
      const pos = player.position || 'F';
      if (!groups[pos]) groups[pos] = [];
      groups[pos].push(player);
    });

    const order = ['G', 'D', 'M', 'F'];
    const sortedGroups = [
      ...order.filter(p => groups[p]),
      ...Object.keys(groups).filter(p => !order.includes(p)),
    ];

    return sortedGroups.map(pos => (
      <div key={pos} className="mb-4">
        <h6 className="text-muted mb-2 border-bottom pb-1">
          {POSITION_LABELS[pos] || pos} ({groups[pos].length})
        </h6>
        <Table striped hover size="sm" responsive>
          <thead className="table-dark">
            <tr>
              <th style={{ width: 50 }}>№</th>
              <th>Имя</th>
              <th>Возраст</th>
              <th>Страна</th>
              <th>Рыночная стоимость</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {groups[pos].map((player, idx) => {
              const age = player.dateOfBirthTimestamp
                ? new Date().getFullYear() - new Date(player.dateOfBirthTimestamp * 1000).getFullYear()
                : 'N/A';
              return (
                <tr key={idx}>
                  <td className="text-center">
                    <Badge bg="secondary">{player.jerseyNumber || '-'}</Badge>
                  </td>
                  <td>
                    <Link to={`/player/${player.id}`} className="text-decoration-none d-flex align-items-center gap-2">
                      <img
                        src={`https://api.sofascore.app/api/v1/player/${player.id}/image`}
                        alt={player.name} width="24" height="24"
                        style={{ borderRadius: '50%' }}
                        onError={(e) => { e.target.style.display = 'none'; }}
                      />
                      {player.name}
                    </Link>
                  </td>
                  <td>{age}</td>
                  <td>{player.country?.name || 'N/A'}</td>
                  <td>
                    {player.proposedMarketValue
                      ? `€${Number(player.proposedMarketValue).toLocaleString()}`
                      : 'N/A'}
                  </td>
                  <td>
                    <Link to={`/player/${player.id}`} className="btn btn-sm btn-outline-primary">
                      →
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </Table>
      </div>
    ));
  };

  const renderStatistics = () => {
    if (statsLoading) return <div className="text-center py-4"><Spinner animation="border" /></div>;
    if (statistics === undefined) return null;
    if (!statistics) return (
      <Alert variant="warning">
        Статистика недоступна — команда не участвовала в данном турнире или данные отсутствуют.
      </Alert>
    );

    const rows = [];
    if (typeof statistics === 'object' && !Array.isArray(statistics)) {
      Object.entries(statistics).forEach(([key, value]) => {
        if (typeof value !== 'object') rows.push([key, value]);
      });
    } else if (Array.isArray(statistics)) {
      statistics.forEach(item => rows.push([item.name || item.key, item.value ?? '—']));
    }

    if (!rows.length) return <Alert variant="info">Нет данных статистики</Alert>;

    return (
      <Table striped bordered hover size="sm" responsive>
        <thead className="table-dark">
          <tr><th>Показатель</th><th className="text-center">Значение</th></tr>
        </thead>
        <tbody>
          {rows.map(([key, val], idx) => (
            <tr key={idx}>
              <td>{STAT_NAMES[key] || key}</td>
              <td className="text-center"><strong>{val}</strong></td>
            </tr>
          ))}
        </tbody>
      </Table>
    );
  };

  const renderRanks = () => {
    if (!ranks) return null;
    const rankEntries = typeof ranks === 'object' && !Array.isArray(ranks)
      ? Object.entries(ranks).filter(([, v]) => typeof v !== 'object')
      : [];
    if (!rankEntries.length) return null;

    return (
      <Card className="mb-3">
        <Card.Header><strong>Рейтинги и ранги</strong></Card.Header>
        <Card.Body>
          <div className="d-flex flex-wrap gap-2">
            {rankEntries.map(([key, value]) => (
              <Badge key={key} bg="info" className="p-2">
                {key}: <strong>{value}</strong>
              </Badge>
            ))}
          </div>
        </Card.Body>
      </Card>
    );
  };

  const renderPerformance = () => {
    if (!performance) return <Alert variant="info">Данные о форме недоступны</Alert>;

    const lastMatches = performance.lastMatches
      || performance.form
      || performance.matches
      || [];

    return (
      <>
        {lastMatches.length > 0 && (
          <div className="mb-3">
            <strong className="d-block mb-2">Последние матчи:</strong>
            <div className="d-flex gap-2 flex-wrap">
              {lastMatches.map((match, idx) => {
                const result = match.win || match.result === 'W' ? 'В'
                  : match.draw || match.result === 'D' ? 'Н' : 'П';
                const color = result === 'В' ? 'success' : result === 'Н' ? 'secondary' : 'danger';
                return (
                  <Badge key={idx} bg={color} style={{ fontSize: '0.9rem', padding: '8px 12px' }}>
                    {result}
                  </Badge>
                );
              })}
            </div>
          </div>
        )}
        <Table size="sm">
          <tbody>
            {(performance.wins !== undefined) && (
              <tr><td>Побед</td><td><Badge bg="success">{performance.wins}</Badge></td></tr>
            )}
            {(performance.draws !== undefined) && (
              <tr><td>Ничьих</td><td><Badge bg="secondary">{performance.draws}</Badge></td></tr>
            )}
            {(performance.losses !== undefined) && (
              <tr><td>Поражений</td><td><Badge bg="danger">{performance.losses}</Badge></td></tr>
            )}
          </tbody>
        </Table>
      </>
    );
  };

  return (
    <Container className="mt-4">

      <Card className="mb-4 shadow">
        <Card.Body>
          <Row className="align-items-center">
            <Col md={2} className="text-center">
              <img
                src={`https://api.sofascore.app/api/v1/team/${team.id}/image`}
                alt={team.name} width="100" height="100"
                onError={(e) => { e.target.style.display = 'none'; }}
              />
            </Col>
            <Col md={10}>
              <h2>{team.name}</h2>
              <p className="text-muted mb-1">{team.country?.name} • {team.sport?.name}</p>
              <div className="d-flex gap-2 flex-wrap">
                <Badge bg="primary">
                  Основан: {team.foundationDateTimestamp
                    ? new Date(team.foundationDateTimestamp * 1000).getFullYear()
                    : 'N/A'}
                </Badge>
                <Badge bg="secondary">Стадион: {team.venue?.name || 'N/A'}</Badge>
                {team.manager?.name && <Badge bg="info">Тренер: {team.manager.name}</Badge>}
              </div>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      <Tabs defaultActiveKey="overview" className="mb-4">

        <Tab eventKey="overview" title="Обзор">
          <Row>
            <Col md={6}>
              <Card className="mb-3">
                <Card.Header><strong>Информация</strong></Card.Header>
                <Card.Body>
                  <Table size="sm">
                    <tbody>
                      <tr><td><strong>Полное название</strong></td><td>{team.fullName || team.name}</td></tr>
                      <tr><td><strong>Страна</strong></td><td>{team.country?.name}</td></tr>
                      <tr><td><strong>Город</strong></td><td>{team.venue?.city?.name || 'N/A'}</td></tr>
                      <tr><td><strong>Стадион</strong></td><td>{team.venue?.name || 'N/A'}</td></tr>
                      <tr><td><strong>Вместимость</strong></td><td>{team.venue?.capacity?.toLocaleString() || 'N/A'}</td></tr>
                      <tr><td><strong>Менеджер</strong></td><td>{team.manager?.name || 'N/A'}</td></tr>
                    </tbody>
                  </Table>
                </Card.Body>
              </Card>
              {renderRanks()}
            </Col>
            <Col md={6}>
              <Card className="mb-3">
                <Card.Header><strong>Форма команды</strong></Card.Header>
                <Card.Body>{renderPerformance()}</Card.Body>
              </Card>
            </Col>
          </Row>

          {tournaments.length > 0 && (
            <Card className="mt-3">
              <Card.Header><strong>Статистика по турниру</strong></Card.Header>
              <Card.Body>
                <div className="d-flex flex-wrap gap-2 mb-3">
                  {tournaments.map((tournament, idx) => (
                    <button
                      key={idx}
                      className={`btn btn-sm ${selectedTournament?.id === tournament.id ? 'btn-primary' : 'btn-outline-primary'}`}
                      onClick={() => handleTournamentSelect(tournament)}
                    >
                      {tournament.name}
                    </button>
                  ))}
                </div>
                {renderStatistics()}
              </Card.Body>
            </Card>
          )}
        </Tab>

        <Tab eventKey="squad" title={`Состав${players.length ? ` (${players.length})` : ''}`}>
          <Card>
            <Card.Body>{renderSquad()}</Card.Body>
          </Card>
        </Tab>

        <Tab eventKey="tournaments" title={`Турниры${tournaments.length ? ` (${tournaments.length})` : ''}`}>
          <Card>
            <Card.Body>
              {tournaments.length > 0 ? (
                <Row>
                  {tournaments.map((tournament, idx) => (
                    <Col md={6} key={idx} className="mb-3">
                      <Card className="h-100">
                        <Card.Body>
                          <div className="d-flex align-items-center gap-3">
                            <img
                              src={`https://api.sofascore.app/api/v1/unique-tournament/${tournament.id}/image`}
                              alt={tournament.name} width="40" height="40"
                              onError={(e) => { e.target.style.display = 'none'; }}
                            />
                            <div>
                              <h6 className="mb-0">
                                <Link to={`/tournament/${tournament.id}`} className="text-decoration-none">
                                  {tournament.name}
                                </Link>
                              </h6>
                              <small className="text-muted">{tournament.category?.name}</small>
                            </div>
                          </div>
                        </Card.Body>
                      </Card>
                    </Col>
                  ))}
                </Row>
              ) : (
                <Alert variant="info">Турниры не найдены</Alert>
              )}
            </Card.Body>
          </Card>
        </Tab>
      </Tabs>
    </Container>
  );
};

export default TeamDetail;