import React from 'react';
import { Spinner, Container } from 'react-bootstrap';

const Loading = ({ message = 'Загрузка...' }) => {
  return (
    <Container className="text-center py-5">
      <Spinner animation="border" variant="primary" />
      <p className="mt-3">{message}</p>
    </Container>
  );
};

export default Loading;