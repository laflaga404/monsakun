import { useParams, Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { levels } from '../data/curriculum';

const warna = ['yellow', 'orange', 'green'];

function PilihLevel() {
  const { grade } = useParams();
  const navigate = useNavigate();
  const daftarLevel = levels[grade] || [];

  return (
    <>
      <Navbar />
      <div className="container page-center">
        <div className="center">
          <h1>Kelas {grade}: Pilih Level</h1>
          <p className="muted">Selesaikan level satu per satu, ya!</p>
        </div>
        {daftarLevel.length === 0 && <p className="center">Kelas tidak ditemukan.</p>}

        <div className="photo-grid">
          {daftarLevel.map((lv, i) => (
            <button
              key={lv.number}
              className={`photo-card level-card ${warna[i % 3]}`}
              onClick={() => navigate(`/main/${grade}/${lv.number}`)}
            >
              <div className="photo-text">
                <div className="level-badge">Level {lv.number}</div>
                <h2>{lv.title}</h2>
              </div>
              <div className="level-number">{lv.number}</div>
            </button>
          ))}
        </div>

        <p className="center">
          <Link to="/kelas">← Kembali pilih kelas</Link>
        </p>
      </div>
    </>
  );
}

export default PilihLevel;