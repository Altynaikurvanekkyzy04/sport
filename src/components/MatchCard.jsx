import React from 'react';
import { Card, Badge } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { formatTime, getMatchStatus, getStatusColor, isLive } from '../utils/helpers';

const MatchCard = ({ match }) => {
  const status = match.status?.type || match.status;
  const live = isLive(status);

  return (
    <Card className="mb-3 shadow-sm hover-shadow" style={{ cursor: 'pointer' }}>
      <Link to={`/match/${match.id}`} className="text-decoration-none text-dark">
        <Card.Body>
          <div className="d-flex justify-content-between align-items-center mb-2">
            <small className="text-muted">
              {match.tournament?.name || match.tournamentName}
            </small>
            <Badge bg={getStatusColor(status)} className="ms-2">
              {live && <span className="live-indicator me-1">●</span>}
              {getMatchStatus(status)}
            </Badge>
          </div>

          <div className="d-flex justify-content-between align-items-center mb-2">
            <div className="d-flex align-items-center flex-grow-1">
              <img 
                src={`https://api.sofascore.app/api/v1/team/${match.homeTeam?.id}/image`}
                alt={match.homeTeam?.name}
                width="30"
                height="30"
                className="me-2"
                onError={(e) => e.target.src = 'https://via.placeholder.com/30'}
              />
              <span className="fw-bold">{match.homeTeam?.name}</span>
            </div>
            <span className="fs-4 fw-bold ms-2">
              {match.homeScore?.current ?? match.homeScore ?? '-'}
            </span>
          </div>
          <div className="d-flex justify-content-between align-items-center mb-2">
            <div className="d-flex align-items-center flex-grow-1">
              <img 
                src={`https://api.sofascore.app/api/v1/team/${match.awayTeam?.id}/image`}
                alt={match.awayTeam?.name}
                width="30"
                height="30"
                className="me-2"
                onError={(e) => e.target.src = 'https://via.placeholder.com/30'}
              />
              <span className="fw-bold">{match.awayTeam?.name}</span>
            </div>
            <span className="fs-4 fw-bold ms-2">
              {match.awayScore?.current ?? match.awayScore ?? '-'}
            </span>
          </div>

          <div className="text-center text-muted small mt-2">
            {match.startTimestamp ? formatTime(match.startTimestamp * 1000) : 
             match.time ? formatTime(match.time) : ''}
          </div>
        </Card.Body>
      </Link>

      <style jsx>{`
        .hover-shadow:hover {
          box-shadow: 0 0.5rem 1rem rgba(0, 0, 0, 0.15) !important;
          transition: box-shadow 0.3s ease-in-out;
        }
        .live-indicator {
          animation: blink 1.5s infinite;
        }
        @keyframes blink {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.3; }
        }
      `}</style>
    </Card>
  );
};

export default MatchCard;