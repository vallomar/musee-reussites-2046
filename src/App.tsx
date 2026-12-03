import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';
import { About, ExhibitPage, NotFound, Room, Rooms, Timeline } from './pages/Museum';
import { Tour, Tours } from './pages/Tours';
import Reservations from './pages/Reservations';
import Verifier from './pages/Verifier';

const Concierge = lazy(() => import('./pages/Concierge'));
const Assistant = lazy(() => import('./pages/Assistant'));
const conciergePage = (
  <Suspense fallback={<div className="page-loading" aria-busy="true">Chargement du Concierge IA…</div>}>
    <Concierge />
  </Suspense>
);

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/salles" element={<Rooms />} />
        <Route path="/salles/:roomId" element={<Room />} />
        <Route path="/oeuvres/:exhibitId" element={<ExhibitPage />} />
        <Route path="/frise" element={<Timeline />} />
        <Route path="/visites" element={<Tours />} />
        <Route path="/visites/:tourId" element={<Tour />} />
        <Route path="/reservations" element={<Reservations />} />
        <Route path="/reservations/:slotId/verifier" element={<Verifier />} />
        <Route path="/verifier" element={<Verifier />} />
        <Route path="/mcp" element={conciergePage} />
        <Route path="/ia" element={conciergePage} />
        <Route
          path="/assistant"
          element={
            <Suspense fallback={<div className="page-loading guide-loading" aria-busy="true">Chargement du guide…</div>}>
              <Assistant />
            </Suspense>
          }
        />
        <Route path="/a-propos" element={<About />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Layout>
  );
}
