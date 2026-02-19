import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Tab, Tabs, Alert } from 'react-bootstrap';
import { matchesAPI, categoriesAPI } from '../services/api';
import MatchCard from '../components/MatchCard';
import Loading from '../components/Loading';

const Home = () => {
  const [liveMatches, setLiveMatches] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeCategory, setActiveCategory] = useState('all');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);


      const liveResponse = await matchesAPI.getLiveMatches();
      setLiveMatches(liveResponse.data?.events || []);

      const categoriesResponse = await categoriesAPI.getCategoriesListLive();
      setCategories(categoriesResponse.data?.categories || []);

    } catch (err) {
      console.error('Ошибка при загрузке данных:', err);
      setError('Не удалось загрузить данные. Проверьте API ключ и подключение.');
    } finally {
      setLoading(false);
    }
  };

  const filterMatchesByCategory = (categoryId) => {
    if (categoryId === 'all') return liveMatches;
    return liveMatches.filter(match => 
      match.tournament?.category?.id === categoryId
    );
  };

  if (loading) return <Loading message="Загрузка матчей..." />;

  if (error) {
    return (
      <Container className="mt-4">
        <Alert variant="danger">{error}</Alert>
      </Container>
    );
  }

  return (
    <Container fluid className="mt-4">
      <Row>
        <Col>
          <h2 className="mb-4">🔴 Live Матчи</h2>
          
          {liveMatches.length === 0 ? (
            <Alert variant="info">
              Сейчас нет live матчей. Проверьте позже!
            </Alert>
          ) : (
            <Tabs
              activeKey={activeCategory}
              onSelect={(k) => setActiveCategory(k)}
              className="mb-4"
            >
              <Tab eventKey="all" title={`Все (${liveMatches.length})`}>
                <Row>
                  {liveMatches.map((match) => (
                    <Col key={match.id} lg={4} md={6} sm={12}>
                      <MatchCard match={match} />
                    </Col>
                  ))}
                </Row>
              </Tab>

              {categories.map((category) => {
                const filteredMatches = filterMatchesByCategory(category.id);
                return (
                  <Tab 
                    key={category.id} 
                    eventKey={category.id} 
                    title={`${category.name} (${filteredMatches.length})`}
                  >
                    <Row>
                      {filteredMatches.length > 0 ? (
                        filteredMatches.map((match) => (
                          <Col key={match.id} lg={4} md={6} sm={12}>
                            <MatchCard match={match} />
                          </Col>
                        ))
                      ) : (
                        <Col>
                          <Alert variant="info">Нет матчей в этой категории</Alert>
                        </Col>
                      )}
                    </Row>
                  </Tab>
                );
              })}
            </Tabs>
          )}
        </Col>
      </Row>
    </Container>
  );
};

export default Home;