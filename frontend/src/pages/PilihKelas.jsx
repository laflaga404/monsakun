import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { grades } from '../data/curriculum';
import siswa1 from '../assets/siswa/siswa1.png';
import siswa2 from '../assets/siswa/siswa2.png';
import siswa3 from '../assets/siswa/siswa3.png';

const warna = ['orange', 'green', 'blue'];
const foto = [siswa1, siswa2, siswa3];
const slogan = ['Mulai petualangan berhitungmu', 'Imajinasi adalah kekuatan', 'Raih sayapmu sendiri'];

function PilihKelas() {
  const navigate = useNavigate();

  return (
    <>
      <Navbar />
      <div className="container page-center">
        <div className="center">
          <h1>
            Smart and clever kids, <span style={{ color: 'var(--orange)' }}>ready to fly high!</span>
          </h1>
          <p className="muted">Pilih kelasmu untuk mulai belajar menyusun soal cerita.</p>
        </div>

        <div className="photo-grid">
          {grades.map((g, i) => (
            <button
              key={g.id}
              className={`photo-card ${warna[i]}`}
              onClick={() => navigate(`/kelas/${g.number}/level`)}
            >
              <div className="photo-text">
                <h2>{g.name}</h2>
                <p>{slogan[i]}</p>
              </div>
              <img src={foto[i]} alt={g.name} className="photo-img" />
            </button>
          ))}
        </div>
      </div>
    </>
  );
}

export default PilihKelas;