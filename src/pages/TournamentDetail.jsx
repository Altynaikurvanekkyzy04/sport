import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Container, Row, Col, Card, Tab, Tabs, Table, Badge, Alert } from 'react-bootstrap';
import { tournamentsAPI } from '../services/api';
import Loading from '../components/Loading';

const TOP_PLAYER_CATEGORIES = {
  goals: 'Голы',
  assists: 'Передачи',
  rating: 'Рейтинг',
  yellowCards: 'Жёлтые карточки',
  redCards: 'Красные карточки',
};

const TournamentDetail = () => {
  const { tournamentId } = useParams();
  const [tournament, setTournament]   = useState(null);
  const [teams, setTeams]             = useState([]);
  const [topPlayers, setTopPlayers]   = useState({});  
  const [standings, setStandings]     = useState([]);
  const [loading, setLoading]         = useState(true);
  const [error, setError]             = useState(null);
  const [activeCategory, setActiveCategory] = useState('goals');

  const fetchTournamentData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const tournamentResponse = await tournamentsAPI.getTournamentDetails(tournamentId);
      const tournamentData = tournamentResponse.data?.uniqueTournament || tournamentResponse.data;
      setTournament(tournamentData);

      let seasonId = tournamentData.currentSeason?.id;

      if (!seasonId) {
        try {
          const seasonsResponse = await tournamentsAPI.getTournamentSeasons(tournamentId);
          console.log('seasons raw:', JSON.stringify(seasonsResponse.data));
          const seasons = seasonsResponse.data?.seasons || seasonsResponse.data || [];
          seasonId = seasons[0]?.id;
          console.log('seasonId из seasons:', seasonId);
        } catch (err) {
          console.log('Не удалось получить сезоны:', err.message);
        }
      }

      if (!seasonId) {
        console.error('seasonId не найден — дальнейшая загрузка невозможна');
        return;
      }

      try {
        const teamsResponse = await tournamentsAPI.getTournamentTeams(tournamentId, seasonId);
        console.log('teams raw:', JSON.stringify(teamsResponse.data));
        const teamsData = teamsResponse.data?.teams
          || teamsResponse.data?.topTeams
          || teamsResponse.data?.results
          || [];
        setTeams(teamsData);
      } catch (err) {
        console.log('Команды недоступны:', err.message);
      }

      try {
        const playersResponse = await tournamentsAPI.getTournamentTopPlayers(tournamentId, seasonId);
        console.log('topPlayers raw:', JSON.stringify(playersResponse.data));

        const data = playersResponse.data;

        if (data?.topPlayers && typeof data.topPlayers === 'object' && !Array.isArray(data.topPlayers)) {
          setTopPlayers(data.topPlayers);
          const firstKey = Object.keys(data.topPlayers)[0];
          if (firstKey) setActiveCategory(firstKey);
        } else if (data?.topPlayers && Array.isArray(data.topPlayers)) {
          setTopPlayers({ all: data.topPlayers });
          setActiveCategory('all');
        } else if (Array.isArray(data)) {
          setTopPlayers({ all: data });
          setActiveCategory('all');
        } else {
          setTopPlayers({});
        }
      } catch (err) {
        console.log('Топ игроки недоступны:', err.message);
      }

      try {
        const standingsResponse = await tournamentsAPI.getTournamentStandings(tournamentId, seasonId);
        console.log('standings raw:', JSON.stringify(standingsResponse.data));
        const standingsData = standingsResponse.data?.standings
          || standingsResponse.data?.standingsTables
          || [];
        setStandings(standingsData);
      } catch (err) {
        console.log('Турнирная таблица недоступна:', err.message);
      }

    } catch (err) {
      console.error('Ошибка загрузки данных турнира:', err);
      setError('Не удалось загрузить данные турнира');
    } finally {
      setLoading(false);
    }
  }, [tournamentId]);

  useEffect(() => {
    fetchTournamentData();
  }, [fetchTournamentData]);

  if (loading) return <Loading message="Загрузка данных турнира..." />;
  if (error)   return <Container className="mt-4"><Alert variant="danger">{error}</Alert></Container>;
  if (!tournament) return <Container className="mt-4"><Alert variant="warning">Турнир не найден</Alert></Container>;

  const renderStandings = () => {
    if (!standings.length) return <Alert variant="info">Турнирная таблица недоступна</Alert>;

    return standings.map((standing, idx) => {
      const rows = standing.rows || standing.standings || (Array.isArray(standing) ? standing : []);
      const title = standing.name || standing.tournament?.name || `Группа ${idx + 1}`;
      const totalRows = rows.length;

      return (
        <div key={idx} className="mb-5">
          {standings.length > 1 && <h5 className="mb-3">{title}</h5>}
          <Table striped bordered hover responsive size="sm">
            <thead className="table-dark">
              <tr>
                <th style={{ width: 40 }}>#</th>
                <th>Команда</th>
                <th className="text-center" title="Матчи">И</th>
                <th className="text-center" title="Победы">В</th>
                <th className="text-center" title="Ничьи">Н</th>
                <th className="text-center" title="Поражения">П</th>
                <th className="text-center" title="Голы забитые">ГЗ</th>
                <th className="text-center" title="Голы пропущенные">ГП</th>
                <th className="text-center" title="Разница мячей">РМ</th>
                <th className="text-center" title="Очки"><strong>О</strong></th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, rowIdx) => {
                const pos = row.position ?? rowIdx + 1;
                let posColor = 'secondary';
                if (pos <= 4) posColor = 'success';
                else if (pos <= 6) posColor = 'info';
                else if (pos >= totalRows - 2) posColor = 'danger';

                const diff = (row.scoresFor ?? 0) - (row.scoresAgainst ?? 0);

                return (
                  <tr key={rowIdx} style={pos <= 4 ? { borderLeft: '3px solid #198754' } : pos >= totalRows - 2 ? { borderLeft: '3px solid #dc3545' } : {}}>
                    <td className="text-center">
                      <Badge bg={posColor}>{pos}</Badge>
                    </td>
                    <td>
                      <Link to={`/team/${row.team?.id}`} className="text-decoration-none d-flex align-items-center gap-2">
                        <img
                          src={`https://api.sofascore.app/api/v1/team/${row.team?.id}/image`}
                          alt={row.team?.name} width="20" height="20"
                          onError={(e) => (e.target.src = 'https://via.placeholder.com/20')}
                        />
                        <span>{row.team?.name}</span>
                      </Link>
                    </td>
                    <td className="text-center">{row.matches ?? '-'}</td>
                    <td className="text-center">{row.wins ?? '-'}</td>
                    <td className="text-center">{row.draws ?? '-'}</td>
                    <td className="text-center">{row.losses ?? '-'}</td>
                    <td className="text-center">{row.scoresFor ?? '-'}</td>
                    <td className="text-center">{row.scoresAgainst ?? '-'}</td>
                    <td className="text-center" style={{ color: diff > 0 ? 'green' : diff < 0 ? 'red' : 'inherit' }}>
                      {diff > 0 ? `+${diff}` : diff}
                    </td>
                    <td className="text-center"><strong>{row.points ?? '-'}</strong></td>
                  </tr>
                );
              })}
            </tbody>
          </Table>
          <div className="d-flex gap-3 mt-2" style={{ fontSize: '0.8rem' }}>
            <span><Badge bg="success">●</Badge> Лига чемпионов</span>
            <span><Badge bg="info">●</Badge> Лига Европы</span>
            <span><Badge bg="danger">●</Badge> Вылет</span>
          </div>
        </div>
      );
    });
  };

  const renderTopPlayers = () => {
    const categories = Object.keys(topPlayers);
    if (!categories.length) return <Alert variant="info">Топ игроки недоступны</Alert>;

    const currentPlayers = topPlayers[activeCategory] || [];

    return (
      <div>
        {categories.length > 1 && (
          <div className="d-flex flex-wrap gap-2 mb-4">
            {categories.map((cat) => (
              <button
                key={cat}
                className={`btn btn-sm ${activeCategory === cat ? 'btn-primary' : 'btn-outline-primary'}`}
                onClick={() => setActiveCategory(cat)}
              >
                {TOP_PLAYER_CATEGORIES[cat] || cat}
              </button>
            ))}
          </div>
        )}

        {currentPlayers.length === 0 ? (
          <Alert variant="info">Нет данных для выбранной категории</Alert>
        ) : (
          <Table striped hover responsive>
            <thead className="table-dark">
              <tr>
                <th style={{ width: 50 }}>#</th>
                <th>Игрок</th>
                <th>Команда</th>
                <th className="text-center">Поз.</th>
                <th className="text-center">
                  {TOP_PLAYER_CATEGORIES[activeCategory] || activeCategory}
                </th>
                <th className="text-center">Матчи</th>
                <th className="text-center">Рейтинг</th>
              </tr>
            </thead>
            <tbody>
              {currentPlayers.map((entry, idx) => {
                const player = entry.player || entry;
                const stats  = entry.statistics || player.statistics || {};
                const team   = entry.team || player.team;

                return (
                  <tr key={idx}>
                    <td className="text-center">
                      <Badge bg={idx < 3 ? 'warning' : 'secondary'} text={idx < 3 ? 'dark' : 'white'}>
                        {idx + 1}
                      </Badge>
                    </td>
                    <td>
                      <Link to={`/player/${player.id}`} className="text-decoration-none d-flex align-items-center gap-2">
                        <img
                          src={`https://api.sofascore.app/api/v1/player/${player.id}/image`}
                          alt={player.name} width="28" height="28"
                          style={{ borderRadius: '50%' }}
                          onError={(e) => (e.target.src = 'https://via.placeholder.com/28')}
                        />
                        {player.name}
                      </Link>
                    </td>
                    <td>
                      {team?.id ? (
                        <Link to={`/team/${team.id}`} className="text-decoration-none d-flex align-items-center gap-1">
                          <img
                            src={`https://api.sofascore.app/api/v1/team/${team.id}/image`}
                            alt={team.name} width="20" height="20"
                            onError={(e) => (e.target.src = 'https://via.placeholder.com/20')}
                          />
                          {team.name}
                        </Link>
                      ) : '—'}
                    </td>
                    <td className="text-center">
                      <Badge bg="light" text="dark">{player.position || '—'}</Badge>
                    </td>
                    <td className="text-center">
                      <strong>{stats[activeCategory] ?? stats.goals ?? stats.value ?? '—'}</strong>
                    </td>
                    <td className="text-center">{stats.appearances ?? stats.matches ?? '—'}</td>
                    <td className="text-center">
                      {stats.rating ? (
                        <Badge bg={stats.rating >= 7.5 ? 'success' : stats.rating >= 6.5 ? 'warning' : 'danger'}>
                          {Number(stats.rating).toFixed(2)}
                        </Badge>
                      ) : '—'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </Table>
        )}
      </div>
    );
  };

  const renderTeams = () => {
    if (!teams.length) return <Alert variant="info">Список команд недоступен</Alert>;

    return (
      <Row>
        {teams.map((team, idx) => (
          <Col key={idx} md={6} lg={4} className="mb-3">
            <Card className="h-100 hover-shadow">
              <Card.Body>
                <Link to={`/team/${team.id}`} className="text-decoration-none text-dark">
                  <div className="d-flex align-items-center gap-3">
                    <img
                      src={`https://api.sofascore.app/api/v1/team/${team.id}/image`}
                      alt={team.name} width="48" height="48"
                      onError={(e) => (e.target.src = 'https://via.placeholder.com/48')}
                    />
                    <div>
                      <h6 className="mb-0">{team.name}</h6>
                      <small className="text-muted">{team.country?.name || team.slug}</small>
                    </div>
                  </div>
                  {(team.ranking || team.userCount) && (
                    <div className="mt-2 d-flex gap-2">
                      {team.ranking && <Badge bg="secondary">Ранг: {team.ranking}</Badge>}
                      {team.userCount && <Badge bg="light" text="dark">👥 {team.userCount.toLocaleString()}</Badge>}
                    </div>
                  )}
                </Link>
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>
    );
  };

  return (
    <Container className="mt-4">
      <Card className="mb-4 shadow">
        <Card.Body>
          <Row className="align-items-center">
            <Col md={2} className="text-center">
              <img
                src={`https://api.sofascore.app/api/v1/unique-tournament/${tournament.id}/image`}
                alt={tournament.name} width="100" height="100"
                onError={(e) => (e.target.src = 'https://via.placeholder.com/100')}
              />
            </Col>
            <Col md={10}>
              <h2>{tournament.name}</h2>
              <p className="text-muted mb-2">
                {tournament.category?.name} • {tournament.category?.sport?.name}
              </p>
              <div className="d-flex gap-2 flex-wrap">
                {tournament.currentSeason && (
                  <Badge bg="primary">Сезон: {tournament.currentSeason.name}</Badge>
                )}
                <Badge bg="secondary">ID: {tournament.id}</Badge>
                {tournament.hasEventPlayerStatistics && <Badge bg="info">Статистика игроков</Badge>}
                {tournament.hasPerformanceGraphFeature && <Badge bg="success">Графики</Badge>}
              </div>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      <Tabs defaultActiveKey="standings" className="mb-4">
        <Tab eventKey="overview" title="Обзор">
          <Card>
            <Card.Header><strong>Информация о турнире</strong></Card.Header>
            <Card.Body>
              <Table striped>
                <tbody>
                  <tr><td><strong>Название</strong></td><td>{tournament.name}</td></tr>
                  <tr><td><strong>Категория</strong></td><td>{tournament.category?.name}</td></tr>
                  <tr><td><strong>Вид спорта</strong></td><td>{tournament.category?.sport?.name}</td></tr>
                  <tr><td><strong>Текущий сезон</strong></td><td>{tournament.currentSeason?.name || 'N/A'}</td></tr>
                  <tr><td><strong>Год начала</strong></td><td>{tournament.currentSeason?.year || 'N/A'}</td></tr>
                  <tr>
                    <td><strong>Статистика игроков</strong></td>
                    <td>{tournament.hasEventPlayerStatistics ? <Badge bg="success">Да</Badge> : <Badge bg="secondary">Нет</Badge>}</td>
                  </tr>
                </tbody>
              </Table>
            </Card.Body>
          </Card>
        </Tab>

        <Tab eventKey="standings" title={`Таблица${standings.length ? ` (${standings.length})` : ''}`}>
          <Card>
            <Card.Body>{renderStandings()}</Card.Body>
          </Card>
        </Tab>

        <Tab eventKey="teams" title={`Команды${teams.length ? ` (${teams.length})` : ''}`}>
          <Card>
            <Card.Body>{renderTeams()}</Card.Body>
          </Card>
        </Tab>

        <Tab eventKey="topPlayers" title="Топ игроки">
          <Card>
            <Card.Body>{renderTopPlayers()}</Card.Body>
          </Card>
        </Tab>
      </Tabs>
    </Container>
  );
};

export default TournamentDetail;