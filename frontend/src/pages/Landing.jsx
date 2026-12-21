import { Link, Navigate } from 'react-router-dom';
import { getUser } from '../services/api';
import siswa1 from '../assets/siswa/siswa1.png';
import siswa2 from '../assets/siswa/siswa2.png';

function Landing() {
  const user = getUser();

  // Kalau sudah login, langsung ke halaman utamanya
  if (user) {
    return <Navigate to={user.role === 'admin' ? '/admin' : '/kelas'} replace />;
  }

  return (
    <div className="landing">
      <header className="landing-nav">
        <div className="logo">
          Monsakun<span>.</span>
        </div>
        <div className="landing-nav-right">
          <Link to="/login" className="btn btn-outline btn-small">Masuk</Link>
          <Link to="/register" className="btn btn-small">Daftar</Link>
        </div>
      </header>

      <section className="hero">
        <span className="deco deco-left">🎈</span>
        <span className="deco deco-right">🎾</span>

        <div className="hero-side hero-left">
          <div className="blob blob-green"></div>
          <img src={siswa1} alt="Siswa SD" />
        </div>

        <div className="hero-center">
          <h1 className="hero-title">
            Belajar menyusun <b>soal cerita</b>
            <br />
            jadi lebih <span style={{ color: 'var(--orange)' }}>seru!</span>
            </h1>

          <div className="hero-checks">
            <span>✔ Gratis</span>
            <span>✔ Untuk kelas 4, 5, dan 6</span>
            <span>✔ Dengan petunjuk</span>
          </div>

          <Link to="/register" className="btn btn-big">Mulai Belajar ↗</Link>

          <p className="hero-sub">
            Susun kartu kalimat menjadi soal cerita matematika yang tepat,
            dan lihat langsung hasilnya.
          </p>
          
        </div>

        <div className="hero-side hero-right">
          <div className="blob blob-yellow"></div>
          <img src={siswa2} alt="Siswi SD" />
        </div>
      </section>

      <section className="stats">
        <div className="stat"><b>3</b><span>Tingkat kelas</span></div>
        <div className="stat"><b>9</b><span>Level belajar</span></div>
        <div className="stat"><b>90+</b><span>Soal latihan</span></div>
      </section>
    </div>
  );
}

export default Landing;