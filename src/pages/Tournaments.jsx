import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Container, Row, Col, Card, Badge, Alert, Form } from 'react-bootstrap';
import { tournamentsAPI } from '../services/api';
import Loading from '../components/Loading';
import { FaTrophy } from 'react-icons/fa';

const CATEGORY_IDS = [1, 2, 3, 4, 5, 6, 7];

const Tournaments = () => {
  const [tournaments, setTournaments] = useState([]);
  const [filteredTournaments, setFilteredTournaments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    const fetchTournaments = async () => {
      try {
        setLoading(true);
        setError(null);

        const responses = await Promise.allSettled(
          CATEGORY_IDS.map(id => tournamentsAPI.getTournaments(id))
        );

        const allTournaments = [];
        const categorySet = new Map();

        responses.forEach((result) => {
          if (result.status === 'fulfilled') {
            const groups = result.value.data?.groups || [];
            groups.forEach(group => {
              const items = group.uniqueTournaments || [];
              items.forEach(t => {
                if (t.category?.name) {
                  categorySet.set(t.category.id, t.category.name);
                }
                allTournaments.push(t);
              });
            });
          }
        });

        setCategories([...categorySet.entries()].map(([id, name]) => ({ id, name })));
        setTournaments(allTournaments);
        setFilteredTournaments(allTournaments);

      } catch (err) {
        console.error('Ошибка загрузки турниров:', err);
        setError('Не удалось загрузить турниры');
      } finally {
        setLoading(false);
      }
    };

    fetchTournaments();
  }, []);

  useEffect(() => {
    let filtered = [...tournaments];

    if (searchTerm) {
      filtered = filtered.filter(t =>
        t.name?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (selectedCategory !== 'all') {
      filtered = filtered.filter(t =>
        String(t.category?.id) === String(selectedCategory)
      );
    }

    setFilteredTournaments(filtered);
  }, [searchTerm, selectedCategory, tournaments]);

  if (loading) return <Loading message="Загрузка турниров..." />;

  if (error) {
    return (
      <Container className="mt-4">
        <Alert variant="danger">{error}</Alert>
      </Container>
    );
  }

  return (
    <Container className="mt-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>
          <FaTrophy className="me-2" />
          Турниры
        </h2>
        <Badge bg="primary" pill style={{ fontSize: '1rem' }}>
          {filteredTournaments.length}
        </Badge>
      </div>

      <Row className="mb-4">
        <Col md={6}>
          <Form.Control
            type="text"
            placeholder="Поиск турнира..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </Col>
        <Col md={6}>
          <Form.Select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
          >
            <option value="all">Все страны</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </Form.Select>
        </Col>
      </Row>

      {filteredTournaments.length === 0 ? (
        <Alert variant="info">Турниры не найдены</Alert>
      ) : (
        <Row>
          {filteredTournaments.map((tournament, idx) => (
            <Col key={idx} lg={4} md={6} sm={12} className="mb-4">
              <Card className="h-100 shadow-sm hover-shadow" style={{ cursor: 'pointer' }}>
                <Link
                  to={`/tournament/${tournament.id}`}
                  className="text-decoration-none text-dark"
                >
                  <Card.Body>
                    <div className="d-flex align-items-start">
                      <img
                        src={`https://api.sofascore.app/api/v1/unique-tournament/${tournament.id}/image`}
                        alt={tournament.name}
                        width="60"
                        height="60"
                        className="me-3"
                        onError={(e) => e.target.src = 'https://via.placeholder.com/60'}
                      />
                      <div className="flex-grow-1">
                        <h5 className="card-title mb-2">{tournament.name}</h5>
                        <p className="text-muted small mb-2">
                          {tournament.category?.name}
                        </p>
                        <div className="d-flex gap-2 flex-wrap">
                          {tournament.userCount && (
                            <Badge bg="primary">
                              {tournament.userCount.toLocaleString()} подписчиков
                            </Badge>
                          )}
                          {tournament.hasEventPlayerStatistics && (
                            <Badge bg="info">Статистика</Badge>
                          )}
                          {tournament.hasPerformanceGraphFeature && (
                            <Badge bg="success">Графики</Badge>
                          )}
                        </div>
                      </div>
                    </div>
                  </Card.Body>
                </Link>
              </Card>
            </Col>
          ))}
        </Row>
      )}

      <style>{`
        .hover-shadow:hover {
          box-shadow: 0 0.5rem 1rem rgba(0, 0, 0, 0.15) !important;
          transition: box-shadow 0.3s ease-in-out;
        }
      `}</style>
    </Container>
  );
};

export default Tournaments;