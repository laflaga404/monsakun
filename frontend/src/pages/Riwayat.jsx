import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { getHistory } from '../services/api';

function formatTanggal(iso) {
  return new Date(iso).toLocaleString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function Riwayat() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getHistory()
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
        <div className="container">Memuat riwayat...</div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="container">
        <h1>Riwayat Pengerjaan 📖</h1>
        <p className="muted">Daftar soal yang pernah kamu kerjakan (terbaru di atas).</p>

        {data.history.length === 0 && (
          <div className="panel">
            Belum ada riwayat. <Link to="/kelas">Mulai belajar sekarang</Link>
          </div>
        )}

        {data.history.map((h) => (
          <div className="panel" key={h.id}>
            <p className="muted" style={{ margin: 0 }}>
              Kelas {h.grade_number} · Level {h.level_number}: {h.level_title} ·{' '}
              {formatTanggal(h.created_at)}
            </p>
            <h3 style={{ marginTop: 8 }}>{h.instruction}</h3>

            <p style={{ fontWeight: 700, color: h.is_correct ? 'var(--green)' : '#c0392b' }}>
              {h.is_correct ? '✅ Benar' : '❌ Belum tepat'} · Skor {h.score}
              {h.used_hint ? ' · memakai petunjuk 💡' : ''}
            </p>

            <p style={{ marginBottom: 4 }}>Susunanmu:</p>
            <ol style={{ marginTop: 0 }}>
              {h.submitted_cards.map((c, i) => (
                <li key={i}>{c && c.card_text ? c.card_text : '(kartu sudah tidak tersedia)'}</li>
              ))}
            </ol>

            {h.explanation && <div className="feedback">📖 {h.explanation}</div>}
          </div>
        ))}

        <div className="actions">
          <Link className="btn" to="/dashboard">Ke Dashboard</Link>
        </div>
      </div>
    </>
  );
}

export default Riwayat;