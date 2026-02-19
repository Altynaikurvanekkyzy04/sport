import React, { useState, useEffect, useCallback } from 'react';
import { Container, Row, Col, Button, Alert, Badge } from 'react-bootstrap';
import { matchesAPI, categoriesAPI } from '../services/api';
import MatchCard from '../components/MatchCard';
import Loading from '../components/Loading';
import { FaSyncAlt } from 'react-icons/fa';

const Live = () => {
  const [liveMatches, setLiveMatches] = useState([]);
  const [liveCategories, setLiveCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const fetchLiveData = useCallback(async () => {
    try {
      setRefreshing(true);
      setError(null);
      const matchesResponse = await matchesAPI.getLiveMatches();
      setLiveMatches(matchesResponse.data?.events || []);
      const categoriesResponse = await categoriesAPI.getCategoriesListLive();
      setLiveCategories(categoriesResponse.data?.categories || []);
    } catch (err) {
      console.error('Ошибка загрузки live данных:', err);
      setError('Не удалось загрузить live данные');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchLiveData();
    const interval = setInterval(fetchLiveData, 30000);
    return () => clearInterval(interval);
  }, [fetchLiveData]);

  const filteredMatches = selectedCategory === 'all'
    ? liveMatches
    : liveMatches.filter(match =>
        match.tournament?.category?.id === parseInt(selectedCategory)
      );

  if (loading) return <Loading message="Загрузка live матчей..." />;

  return (
    <Container className="mt-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="mb-0">
            <span className="live-indicator me-2" style={{ color: 'red', fontSize: '1.5rem' }}>●</span>
            Live Матчи
          </h2>
          <small className="text-muted">Обновление каждые 30 секунд</small>
        </div>
        <Button
          variant="outline-primary"
          onClick={fetchLiveData}
          disabled={refreshing}
        >
          <FaSyncAlt className={refreshing ? 'spin' : ''} /> Обновить
        </Button>
      </div>

      {error && <Alert variant="danger">{error}</Alert>}

      {liveCategories.length > 0 && (
        <div className="mb-4 d-flex gap-2 flex-wrap">
          <Badge
            bg={selectedCategory === 'all' ? 'primary' : 'secondary'}
            style={{ cursor: 'pointer', fontSize: '1rem', padding: '8px 16px' }}
            onClick={() => setSelectedCategory('all')}
          >
            Все ({liveMatches.length})
          </Badge>
          {liveCategories.map((category) => {
            const count = liveMatches.filter(m =>
              m.tournament?.category?.id === category.id
            ).length;
            return (
              <Badge
                key={category.id}
                bg={selectedCategory === category.id.toString() ? 'primary' : 'secondary'}
                style={{ cursor: 'pointer', fontSize: '1rem', padding: '8px 16px' }}
                onClick={() => setSelectedCategory(category.id.toString())}
              >
                {category.flag} {category.name} ({count})
              </Badge>
            );
          })}
        </div>
      )}

      {filteredMatches.length === 0 ? (
        <Alert variant="info">
          {selectedCategory === 'all'
            ? 'Сейчас нет live матчей. Проверьте позже!'
            : 'В этой категории нет live матчей'}
        </Alert>
      ) : (
        <Row>
          {filteredMatches.map((match) => (
            <Col key={match.id} lg={4} md={6} sm={12}>
              <MatchCard match={match} />
            </Col>
          ))}
        </Row>
      )}

      <style>{`
        .live-indicator {
          animation: blink 1.5s infinite;
        }
        @keyframes blink {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.3; }
        }
        .spin {
          animation: spin 1s linear infinite;
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </Container>
  );
};

export default Live;