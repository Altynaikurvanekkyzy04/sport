import React, { useState, useEffect, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { Container, Row, Col, Card, Tab, Tabs, Table, Badge, Alert } from 'react-bootstrap';
import { matchesAPI } from '../services/api';
import Loading from '../components/Loading';
import { formatDate, formatTime, getMatchStatus, getStatusColor } from '../utils/helpers';

const MatchDetail = () => {
  const { matchId } = useParams();
  const [match, setMatch] = useState(null);
  const [statistics, setStatistics] = useState(null);
  const [lineups, setLineups] = useState(null);
  const [incidents, setIncidents] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchMatchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const matchResponse = await matchesAPI.getMatchDetail(matchId);
      setMatch(matchResponse.data?.event || matchResponse.data);

      try {
        const statsResponse = await matchesAPI.getMatchStatistics(matchId);
        setStatistics(statsResponse.data?.statistics || []);
      } catch (err) {
        console.log('Статистика недоступна');
      }

      try {
        const lineupsResponse = await matchesAPI.getMatchLineups(matchId);
        setLineups(lineupsResponse.data);
      } catch (err) {
        console.log('Составы недоступны');
      }

      try {
        const incidentsResponse = await matchesAPI.getMatchIncidents(matchId);
        setIncidents(incidentsResponse.data?.incidents || []);
      } catch (err) {
        console.log('События недоступны');
      }

    } catch (err) {
      console.error('Ошибка загрузки данных матча:', err);
      setError('Не удалось загрузить данные матча');
    } finally {
      setLoading(false);
    }
  }, [matchId]);

  useEffect(() => {
    fetchMatchData();
  }, [fetchMatchData]);

  if (loading) return <Loading message="Загрузка данных матча..." />;
  if (error) return <Container className="mt-4"><Alert variant="danger">{error}</Alert></Container>;
  if (!match) return <Container className="mt-4"><Alert variant="warning">Матч не найден</Alert></Container>;

  const status = match.status?.type || match.status;

  return (
    <Container className="mt-4">
      <Card className="mb-4 shadow">
        <Card.Body>
          <div className="text-center mb-3">
            <small className="text-muted">
              {match.tournament?.name} • {formatDate(match.startTimestamp * 1000)}
            </small>
          </div>

          <Row className="align-items-center">
            <Col xs={5} className="text-center">
              <img
                src={`https://api.sofascore.app/api/v1/team/${match.homeTeam?.id}/image`}
                alt={match.homeTeam?.name}
                width="80"
                height="80"
                className="mb-2"
                onError={(e) => e.target.src = 'https://via.placeholder.com/80'}
              />
              <h4>{match.homeTeam?.name}</h4>
            </Col>

            <Col xs={2} className="text-center">
              <h1 className="display-4 mb-0">
                {match.homeScore?.current ?? match.homeScore ?? 0} - {match.awayScore?.current ?? match.awayScore ?? 0}
              </h1>
              <Badge bg={getStatusColor(status)} className="mt-2">
                {getMatchStatus(status)}
              </Badge>
              <div className="text-muted small mt-2">
                {formatTime(match.startTimestamp * 1000)}
              </div>
            </Col>

            <Col xs={5} className="text-center">
              <img
                src={`https://api.sofascore.app/api/v1/team/${match.awayTeam?.id}/image`}
                alt={match.awayTeam?.name}
                width="80"
                height="80"
                className="mb-2"
                onError={(e) => e.target.src = 'https://via.placeholder.com/80'}
              />
              <h4>{match.awayTeam?.name}</h4>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      <Tabs defaultActiveKey="overview" className="mb-4">
        <Tab eventKey="overview" title="Обзор">
          <Card>
            <Card.Body>
              <h5>Информация о матче</h5>
              <Table striped bordered hover>
                <tbody>
                  <tr>
                    <td><strong>Турнир</strong></td>
                    <td>{match.tournament?.name}</td>
                  </tr>
                  <tr>
                    <td><strong>Раунд</strong></td>
                    <td>{match.roundInfo?.round || 'N/A'}</td>
                  </tr>
                  <tr>
                    <td><strong>Дата</strong></td>
                    <td>{formatDate(match.startTimestamp * 1000)}</td>
                  </tr>
                  <tr>
                    <td><strong>Время</strong></td>
                    <td>{formatTime(match.startTimestamp * 1000)}</td>
                  </tr>
                  <tr>
                    <td><strong>Стадион</strong></td>
                    <td>{match.venue?.name || 'N/A'}</td>
                  </tr>
                </tbody>
              </Table>
            </Card.Body>
          </Card>
        </Tab>

        <Tab eventKey="statistics" title="Статистика">
          <Card>
            <Card.Body>
              {statistics && statistics.length > 0 ? (
                statistics.map((period, idx) => (
                  <div key={idx} className="mb-4">
                    <h5>{period.period}</h5>
                    {period.groups?.map((group, gIdx) => (
                      <div key={gIdx} className="mb-3">
                        <h6 className="text-muted">{group.groupName}</h6>
                        {group.statisticsItems?.map((item, iIdx) => (
                          <div key={iIdx} className="mb-2">
                            <div className="d-flex justify-content-between mb-1">
                              <span>{item.home}</span>
                              <span className="text-muted">{item.name}</span>
                              <span>{item.away}</span>
                            </div>
                            <div className="progress" style={{ height: '10px' }}>
                              <div
                                className="progress-bar bg-primary"
                                style={{ width: `${(item.home / (item.home + item.away)) * 100}%` }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>
                ))
              ) : (
                <Alert variant="info">Статистика пока недоступна</Alert>
              )}
            </Card.Body>
          </Card>
        </Tab>

        <Tab eventKey="lineups" title="Составы">
          <Card>
            <Card.Body>
              {lineups ? (
                <Row>
                  <Col md={6}>
                    <h5>{match.homeTeam?.name}</h5>
                    <h6 className="text-muted mt-3">Основной состав</h6>
                    {lineups.home?.players?.map((player, idx) => (
                      <div key={idx} className="mb-2">
                        <Badge bg="secondary" className="me-2">{player.jerseyNumber}</Badge>
                        {player.player?.name}
                      </div>
                    ))}
                  </Col>
                  <Col md={6}>
                    <h5>{match.awayTeam?.name}</h5>
                    <h6 className="text-muted mt-3">Основной состав</h6>
                    {lineups.away?.players?.map((player, idx) => (
                      <div key={idx} className="mb-2">
                        <Badge bg="secondary" className="me-2">{player.jerseyNumber}</Badge>
                        {player.player?.name}
                      </div>
                    ))}
                  </Col>
                </Row>
              ) : (
                <Alert variant="info">Составы пока недоступны</Alert>
              )}
            </Card.Body>
          </Card>
        </Tab>

        <Tab eventKey="incidents" title="События">
          <Card>
            <Card.Body>
              {incidents && incidents.length > 0 ? (
                incidents.map((incident, idx) => (
                  <div key={idx} className="mb-3 p-3 border-bottom">
                    <div className="d-flex justify-content-between align-items-center">
                      <div>
                        <Badge bg="dark" className="me-2">{incident.time}'</Badge>
                        <strong>{incident.player?.name}</strong>
                        <span className="text-muted ms-2">{incident.incidentType}</span>
                      </div>
                      <span>{incident.isHome ? match.homeTeam?.shortName : match.awayTeam?.shortName}</span>
                    </div>
                  </div>
                ))
              ) : (
                <Alert variant="info">События пока недоступны</Alert>
              )}
            </Card.Body>
          </Card>
        </Tab>
      </Tabs>
    </Container>
  );
};

export default MatchDetail;