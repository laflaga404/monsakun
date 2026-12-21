import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { getProgress, getUser } from '../services/api';

function Dashboard() {
  const user = getUser();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getProgress()
      .then(setData)
      .catch((err) => setError(err.message));
  }, []);

  if (error) {
    return (
      <>
        <Navbar />
        <div className="container">
          <p className="error">{error}</p>
          <Link to="/login">Kembali ke halaman login</Link>
        </div>
      </>
    );
  }

  if (!data) {
    return (
      <>
        <Navbar />
        <div className="container">Memuat progres...</div>
      </>
    );
  }

  const s = data.summary;

  return (
    <>
      <Navbar />
      <div className="container">
        <h1>Halo, {user ? user.name : 'Siswa'}! 👋</h1>
        <p className="muted">Ini ringkasan belajarmu.</p>

        <div className="grid">
          <div className="tile orange">
            <div className="emoji">📈</div>
            <h2>{s.completion_percentage}%</h2>
            <p>Progres keseluruhan</p>
          </div>
          <div className="tile green">
            <div className="emoji">✅</div>
            <h2>{s.completed_questions} / {s.total_questions}</h2>
            <p>Soal dikerjakan</p>
          </div>
          <div className="tile blue">
            <div className="emoji">🏆</div>
            <h2>{s.completed_levels} / {s.total_levels}</h2>
            <p>Level selesai</p>
          </div>
        </div>

        <div className="panel">
          <h3>Progres per level</h3>
          {data.levels.map((l, i) => (
            <p key={i}>
              {l.is_completed ? '✅' : '🔸'}{' '}
              Kelas {l.grade_number} · Level {l.level_number}
              {l.level_title ? `: ${l.level_title}` : ''} —{' '}
              {l.completed_questions}/{l.total_questions} soal
            </p>
          ))}
          {data.levels.length === 0 && <p>Belum ada data level.</p>}
        </div>

        <div className="actions">
          <Link className="btn" to="/kelas">Mulai belajar</Link>
        </div>
      </div>
    </>
  );
}

export default Dashboard;