import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';
import { About, ExhibitPage, NotFound, Room, Rooms, Timeline } from './pages/Museum';
import { Tour, Tours } from './pages/Tours';
import Reservations from './pages/Reservations';
import Verifier from './pages/Verifier';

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
        <Route path="/a-propos" element={<About />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Layout>
  );
}
