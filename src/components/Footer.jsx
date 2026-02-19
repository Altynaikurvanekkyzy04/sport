import React from 'react';
import { Container, Row, Col } from 'react-bootstrap';

const Footer = () => {
  return (
    <footer className="bg-dark text-light mt-5 py-4">
      <Container>
        <Row>
          <Col md={4} className="mb-3">
            <h5>О проекте</h5>
          </Col>
          
          <Col md={4} className="mb-3">
            <h5>Навигация</h5>
            <ul className="list-unstyled">
              <li><a href="/" className="text-muted text-decoration-none">Главная</a></li>
              <li><a href="/live" className="text-muted text-decoration-none">Live матчи</a></li>
              <li><a href="/tournaments" className="text-muted text-decoration-none">Турниры</a></li>
              <li><a href="/categories" className="text-muted text-decoration-none">Категории</a></li>
            </ul>
          </Col>

        </Row>
        
        <hr className="bg-light" />
      </Container>
    </footer>
  );
};

export default Footer;