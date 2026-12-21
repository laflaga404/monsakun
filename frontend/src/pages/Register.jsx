import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { registerUser, saveSession } from '../services/api';

function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [gradeId, setGradeId] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await registerUser({
        name,
        email,
        password,
        grade_id: gradeId || null,
      });
      saveSession(data);
      navigate('/kelas');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container">
      <div className="center">
        <div className="logo logo-center" style={{ fontSize: '2.2rem' }}>
          Monsakun<span>.</span>
        </div>
      </div>
      <form className="auth-card" onSubmit={handleSubmit}>
        <h2>Daftar Akun Siswa</h2>
        <div className="field">
          <label>Nama</label>
          <input value={name} onChange={(e) => setName(e.target.value)} required />
        </div>
        <div className="field">
          <label>Email</label>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </div>
        <div className="field">
          <label>Password (minimal 6 karakter)</label>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </div>
        <div className="field">
          <label>Kelas</label>
          <select value={gradeId} onChange={(e) => setGradeId(e.target.value)}>
            <option value="">Pilih nanti</option>
            <option value="1">Kelas 4</option>
            <option value="2">Kelas 5</option>
            <option value="3">Kelas 6</option>
          </select>
        </div>
        {error && <p className="error">{error}</p>}
        <button className="btn" type="submit" disabled={loading} style={{ width: '100%' }}>
          {loading ? 'Memproses...' : 'Daftar'}
        </button>
        <p className="center">
          Sudah punya akun? <Link to="/login">Masuk</Link>
        </p>
      </form>
    </div>
  );
}

export default Register;