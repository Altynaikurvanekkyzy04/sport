import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Container, Row, Col, Card, ListGroup, Badge, Alert } from 'react-bootstrap';
import { searchAPI } from '../services/api';
import Loading from '../components/Loading';
import { FaSearch } from 'react-icons/fa';

const Search = () => {
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q');
  const [results, setResults] = useState({ teams: [], players: [], tournaments: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (query) {
      performSearch(query);
    }
  }, [query]);

  const performSearch = async (searchQuery) => {
    try {
      setLoading(true);
      setError(null);

      const response = await searchAPI.search(searchQuery);
      const raw = response.data.results || [];
      const teams = raw.filter(r => r.type === 'team').map(r => r.entity);
      const players = raw.filter(r => r.type === 'player').map(r => r.entity);
      const tournaments = raw.filter(r => r.type === 'tournament').map(r => r.entity);

      setResults({ teams, players, tournaments });

    } catch (err) {
      console.error('Ошибка поиска:', err);
      setError('Не удалось выполнить поиск');
    } finally {
      setLoading(false);
    }
  };

  if (!query) {
    return (
      <Container className="mt-5 text-center">
        <FaSearch size={64} className="text-muted mb-3" />
        <h3>Введите поисковый запрос</h3>
        <p className="text-muted">Используйте поле поиска в шапке сайта</p>
      </Container>
    );
  }

  if (loading) return <Loading message="Поиск..." />;

  if (error) {
    return (
      <Container className="mt-4">
        <Alert variant="danger">{error}</Alert>
      </Container>
    );
  }

  const hasResults = results.teams.length > 0 || results.players.length > 0 || results.tournaments.length > 0;

  return (
    <Container className="mt-4">
      <h3 className="mb-4">Результаты поиска: "{query}"</h3>

      {!hasResults ? (
        <Alert variant="info">
          По вашему запросу ничего не найдено. Попробуйте изменить поисковый запрос.
        </Alert>
      ) : (
        <Row>
          {results.teams.length > 0 && (
            <Col lg={6} className="mb-4">
              <Card>
                <Card.Header className="bg-primary text-white">
                  <strong>Команды ({results.teams.length})</strong>
                </Card.Header>
                <ListGroup variant="flush">
                  {results.teams.map((team, idx) => (
                    <ListGroup.Item key={idx}>
                      <Link
                        to={`/team/${team.id}`}
                        className="text-decoration-none d-flex align-items-center"
                      >
                        <img
                          src={`https://api.sofascore.app/api/v1/team/${team.id}/image`}
                          alt={team.name}
                          width="30"
                          height="30"
                          className="me-3"
                          onError={(e) => e.target.src = 'https://via.placeholder.com/30'}
                        />
                        <div>
                          <strong>{team.name}</strong>
                          <div className="small text-muted">
                            {team.country?.name} • {team.sport?.name}
                          </div>
                        </div>
                      </Link>
                    </ListGroup.Item>
                  ))}
                </ListGroup>
              </Card>
            </Col>
          )}
          {results.players.length > 0 && (
            <Col lg={6} className="mb-4">
              <Card>
                <Card.Header className="bg-success text-white">
                  <strong>Игроки ({results.players.length})</strong>
                </Card.Header>
                <ListGroup variant="flush">
                  {results.players.map((player, idx) => (
                    <ListGroup.Item key={idx}>
                      <Link
                        to={`/player/${player.id}`}
                        className="text-decoration-none d-flex align-items-center"
                      >
                        <img
                          src={`https://api.sofascore.app/api/v1/player/${player.id}/image`}
                          alt={player.name}
                          width="30"
                          height="30"
                          className="me-3 rounded-circle"
                          onError={(e) => e.target.src = 'https://via.placeholder.com/30'}
                        />
                        <div>
                          <strong>{player.name}</strong>
                          <div className="small text-muted">
                            {player.team?.name} • {player.position}
                            {player.jerseyNumber && (
                              <Badge bg="secondary" className="ms-2">
                                #{player.jerseyNumber}
                              </Badge>
                            )}
                          </div>
                        </div>
                      </Link>
                    </ListGroup.Item>
                  ))}
                </ListGroup>
              </Card>
            </Col>
          )}
          {results.tournaments.length > 0 && (
            <Col lg={6} className="mb-4">
              <Card>
                <Card.Header className="bg-warning text-dark">
                  <strong>Турниры ({results.tournaments.length})</strong>
                </Card.Header>
                <ListGroup variant="flush">
                  {results.tournaments.map((tournament, idx) => (
                    <ListGroup.Item key={idx}>
                      <Link
                        to={`/tournament/${tournament.id}`}
                        className="text-decoration-none d-flex align-items-center"
                      >
                        <img
                          src={`https://api.sofascore.app/api/v1/unique-tournament/${tournament.id}/image`}
                          alt={tournament.name}
                          width="30"
                          height="30"
                          className="me-3"
                          onError={(e) => e.target.src = 'https://via.placeholder.com/30'}
                        />
                        <div>
                          <strong>{tournament.name}</strong>
                          <div className="small text-muted">
                            {tournament.category?.name}
                          </div>
                        </div>
                      </Link>
                    </ListGroup.Item>
                  ))}
                </ListGroup>
              </Card>
            </Col>
          )}
        </Row>
      )}
    </Container>
  );
};

export default Search;