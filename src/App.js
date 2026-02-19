import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';
import Home from './pages/Home';
import Live from './pages/Live';
import Search from './pages/Search';
import MatchDetail from './pages/MatchDetail';
import TeamDetail from './pages/TeamDetail';
import PlayerDetail from './pages/PlayerDetail';
import Tournaments from './pages/Tournaments';
import TournamentDetail from './pages/TournamentDetail';
import 'bootstrap/dist/css/bootstrap.min.css';
import './App.css';

function App() {
  return (
    <Router>
      <div className="d-flex flex-column min-vh-100">
        <Header />
        
        <main className="flex-grow-1">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/live" element={<Live />} />
            <Route path="/tournaments" element={<Tournaments />} />
            <Route path="/tournament/:tournamentId" element={<TournamentDetail />} />
            <Route path="/search" element={<Search />} />
            <Route path="/match/:matchId" element={<MatchDetail />} />
            <Route path="/team/:teamId" element={<TeamDetail />} />
            <Route path="/player/:playerId" element={<PlayerDetail />} />
          </Routes>
        </main>
        
        <Footer />
      </div>
    </Router>
  );
}

export default App;