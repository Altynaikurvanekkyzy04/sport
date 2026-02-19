import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Container, Row, Col, Card, Tab, Tabs, Table, Badge, Alert } from 'react-bootstrap';
import { playersAPI } from '../services/api';
import Loading from '../components/Loading';
import { formatDate } from '../utils/helpers';

const CHARACTERISTIC_TYPES = {
  1:  'Голы',
  2:  'Голевые передачи',
  3:  'Удары',
  4:  'Удары в створ',
  5:  'Дриблинг',
  6:  'Обводки',
  7:  'Перехваты',
  8:  'Подкаты',
  9:  'Ключевые передачи',
  10: 'Точность передач',
  11: 'Выигранные единоборства',
  12: 'Отборы',
  13: 'Передачи',
  14: 'Удары из-за штрафной',
  15: 'Штрафные',
  16: 'Угловые',
  17: 'Сейвы',
  18: 'Игра на выходах',
};


const PlayerDetail = () => {
  const { playerId } = useParams();
  const [player, setPlayer]                   = useState(null);
  const [characteristics, setCharacteristics] = useState(null);
  const [loading, setLoading]                 = useState(true);
  const [error, setError]                     = useState(null);

  const fetchPlayerData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const playerResponse = await playersAPI.getPlayerDetails(playerId);
      setPlayer(playerResponse.data?.player || playerResponse.data);

      try {
        const charResponse = await playersAPI.getPlayerCharacteristics(playerId);
        setCharacteristics(charResponse.data);
      } catch (err) {
        console.log('Характеристики недоступны');
      }
    } catch (err) {
      setError('Не удалось загрузить данные игрока');
    } finally {
      setLoading(false);
    }
  }, [playerId]);

  useEffect(() => { fetchPlayerData(); }, [fetchPlayerData]);

  if (loading) return <Loading message="Загрузка данных игрока..." />;
  if (error)   return <Container className="mt-4"><Alert variant="danger">{error}</Alert></Container>;
  if (!player) return <Container className="mt-4"><Alert variant="warning">Игрок не найден</Alert></Container>;

  const age = player.dateOfBirthTimestamp
    ? new Date().getFullYear() - new Date(player.dateOfBirthTimestamp * 1000).getFullYear()
    : 'N/A';

  const renderCharacteristics = () => {
    if (!characteristics) return <Alert variant="info">Характеристики недоступны</Alert>;

    const { positive = [], negative = [], positions = [] } = characteristics;

    if (!positive.length && !negative.length) {
      return <Alert variant="info">Характеристики для этого игрока недоступны</Alert>;
    }

    return (
      <div>
        {positions.length > 0 && (
          <div className="mb-3">
            <strong>Позиции: </strong>
            {positions.map((pos, i) => <Badge key={i} bg="primary" className="me-1">{pos}</Badge>)}
          </div>
        )}

        {positive.length > 0 && (
          <div className="mb-4">
            <h6 className="text-success mb-3">✅ Сильные стороны</h6>
            <Table bordered size="sm">
              <thead className="table-success">
                <tr><th>Характеристика</th><th className="text-center">Ранг</th></tr>
              </thead>
              <tbody>
                {positive.map((item, idx) => (
                  <tr key={idx}>
                    <td>{CHARACTERISTIC_TYPES[item.type] || `Характеристика #${item.type}`}</td>
                    <td className="text-center"><Badge bg="success">#{item.rank}</Badge></td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </div>
        )}

        {negative.length > 0 && (
          <div>
            <h6 className="text-danger mb-3">⚠️ Слабые стороны</h6>
            <Table bordered size="sm">
              <thead className="table-danger">
                <tr><th>Характеристика</th><th className="text-center">Ранг</th></tr>
              </thead>
              <tbody>
                {negative.map((item, idx) => (
                  <tr key={idx}>
                    <td>{CHARACTERISTIC_TYPES[item.type] || `Характеристика #${item.type}`}</td>
                    <td className="text-center"><Badge bg="danger">#{item.rank}</Badge></td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </div>
        )}
      </div>
    );
  };

  return (
    <Container className="mt-4">
      <Card className="mb-4 shadow">
        <Card.Body>
          <Row className="align-items-center">
            <Col md={2} className="text-center">
              <img
                src={`https://api.sofascore.app/api/v1/player/${player.id}/image`}
                alt={player.name} width="120" height="120"
                style={{ borderRadius: '50%' }}
                onError={(e) => (e.target.src = 'https://via.placeholder.com/120')}
              />
            </Col>
            <Col md={10}>
              <h2>{player.name}</h2>
              <p className="text-muted mb-2">
                <strong>{player.position || 'N/A'}</strong> • {player.team?.name}
              </p>
              <div className="d-flex gap-2 flex-wrap">
                <Badge bg="primary">Возраст: {age}</Badge>
                <Badge bg="secondary">Страна: {player.country?.name}</Badge>
                <Badge bg="info">Рост: {player.height ? `${player.height} см` : 'N/A'}</Badge>
                <Badge bg="success">Номер: {player.jerseyNumber || 'N/A'}</Badge>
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
                <Card.Header><strong>Личная информация</strong></Card.Header>
                <Card.Body>
                  <Table size="sm">
                    <tbody>
                      <tr><td><strong>Полное имя</strong></td><td>{player.name}</td></tr>
                      <tr><td><strong>Дата рождения</strong></td><td>{player.dateOfBirthTimestamp ? formatDate(player.dateOfBirthTimestamp * 1000) : 'N/A'}</td></tr>
                      <tr><td><strong>Возраст</strong></td><td>{age}</td></tr>
                      <tr><td><strong>Страна</strong></td><td>{player.country?.name || 'N/A'}</td></tr>
                      <tr><td><strong>Гражданство</strong></td><td>{player.citizenship?.name || 'N/A'}</td></tr>
                      <tr><td><strong>Рост</strong></td><td>{player.height ? `${player.height} см` : 'N/A'}</td></tr>
                      <tr><td><strong>Вес</strong></td><td>{player.weight ? `${player.weight} кг` : 'N/A'}</td></tr>
                      <tr><td><strong>Предпочтительная нога</strong></td><td>{player.preferredFoot || 'N/A'}</td></tr>
                    </tbody>
                  </Table>
                </Card.Body>
              </Card>
            </Col>
            <Col md={6}>
              <Card className="mb-3">
                <Card.Header><strong>Карьера</strong></Card.Header>
                <Card.Body>
                  <Table size="sm">
                    <tbody>
                      <tr>
                        <td><strong>Текущая команда</strong></td>
                        <td>{player.team?.id ? <Link to={`/team/${player.team.id}`} className="text-decoration-none">{player.team.name}</Link> : 'N/A'}</td>
                      </tr>
                      <tr><td><strong>Позиция</strong></td><td>{player.position || 'N/A'}</td></tr>
                      <tr><td><strong>Номер</strong></td><td><Badge bg="secondary">{player.jerseyNumber || 'N/A'}</Badge></td></tr>
                      <tr><td><strong>Рыночная стоимость</strong></td><td>{player.proposedMarketValue ? `€${player.proposedMarketValue.toLocaleString()}` : 'N/A'}</td></tr>
                      <tr><td><strong>Контракт до</strong></td><td>{player.contractUntilTimestamp ? formatDate(player.contractUntilTimestamp * 1000) : 'N/A'}</td></tr>
                    </tbody>
                  </Table>
                </Card.Body>
              </Card>
              {player.team && (
                <Card>
                  <Card.Header><strong>Команда</strong></Card.Header>
                  <Card.Body className="text-center">
                    <img src={`https://api.sofascore.app/api/v1/team/${player.team.id}/image`}
                      alt={player.team.name} width="80" height="80" className="mb-2"
                      onError={(e) => (e.target.src = 'https://via.placeholder.com/80')} />
                    <h5><Link to={`/team/${player.team.id}`} className="text-decoration-none">{player.team.name}</Link></h5>
                    <p className="text-muted mb-0">{player.team.country?.name}</p>
                  </Card.Body>
                </Card>
              )}
            </Col>
          </Row>
        </Tab>

        <Tab eventKey="achievements" title="Характеристики">
          <Card>
            <Card.Body>
              <h5 className="mb-3">Характеристики игрока</h5>
              {renderCharacteristics()}
            </Card.Body>
          </Card>
        </Tab>
      </Tabs>
    </Container>
  );
};

export default PlayerDetail;