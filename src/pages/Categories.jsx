import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Badge, Alert } from 'react-bootstrap';
import { categoriesAPI } from '../services/api';
import Loading from '../components/Loading';
import { getSportName } from '../utils/helpers';

const Categories = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await categoriesAPI.getCategories();
      setCategories(response.data?.categories || []);

    } catch (err) {
      console.error('Ошибка загрузки категорий:', err);
      setError('Не удалось загрузить категории');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Loading message="Загрузка категорий..." />;

  if (error) {
    return (
      <Container className="mt-4">
        <Alert variant="danger">{error}</Alert>
      </Container>
    );
  }

  return (
    <Container className="mt-4">
      <h2 className="mb-4">Спортивные категории</h2>

      {categories.length === 0 ? (
        <Alert variant="info">Категории не найдены</Alert>
      ) : (
        <Row>
          {categories.map((category, idx) => (
            <Col key={idx} lg={3} md={4} sm={6} className="mb-4">
              <Card className="h-100 shadow-sm hover-shadow" style={{ cursor: 'pointer' }}>
                <Card.Body className="text-center">
                  <div 
                    className="mb-3 mx-auto rounded-circle bg-primary d-flex align-items-center justify-content-center"
                    style={{ width: '80px', height: '80px' }}
                  >
                    <span className="text-white fs-2">
                      {category.flag || '⚽'}
                    </span>
                  </div>
                  <h5 className="card-title">{category.name}</h5>
                  <p className="text-muted small mb-2">
                    {getSportName(category.slug)}
                  </p>
                  {category.alpha2 && (
                    <Badge bg="secondary">{category.alpha2}</Badge>
                  )}
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>
      )}

      <style jsx>{`
        .hover-shadow:hover {
          box-shadow: 0 0.5rem 1rem rgba(0, 0, 0, 0.15) !important;
          transition: box-shadow 0.3s ease-in-out;
        }
      `}</style>
    </Container>
  );
};

export default Categories;