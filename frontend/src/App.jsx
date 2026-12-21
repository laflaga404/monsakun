import { Routes, Route } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import PilihKelas from './pages/PilihKelas';
import PilihLevel from './pages/PilihLevel';
import Main from './pages/Main';
import Admin from './pages/Admin';
import Riwayat from './pages/Riwayat';
import Landing from './pages/Landing';

function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/riwayat" element={<Riwayat />} />
      <Route path="/kelas" element={<PilihKelas />} />
      <Route path="/kelas/:grade/level" element={<PilihLevel />} />
      <Route path="/main/:grade/:level" element={<Main />} />
      <Route path="/admin" element={<Admin />} />
    </Routes>
  );
}

export default App;