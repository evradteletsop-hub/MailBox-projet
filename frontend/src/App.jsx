import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './AuthContext';
import Home from './pages/Home';
import { Login, Register } from './pages/Auth';
import Mailbox from './pages/Mailbox';

function Gate({ children, need }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="splash">Chargement…</div>;
  if (need && !user) return <Navigate to="/connexion" replace />;
  if (!need && user) return <Navigate to="/app/reception" replace />;
  return children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/connexion" element={<Gate><Login /></Gate>} />
      <Route path="/inscription" element={<Gate><Register /></Gate>} />
      <Route path="/app" element={<Navigate to="/app/reception" replace />} />
      <Route path="/app/:folder" element={<Gate need><Mailbox /></Gate>} />
      <Route path="/app/:folder/:id" element={<Gate need><Mailbox /></Gate>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
