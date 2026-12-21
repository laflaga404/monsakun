import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import {
  getUser,
  adminGetQuestions,
  adminCreateQuestion,
  adminUpdateQuestion,
  adminDeleteQuestion,
} from '../services/api';

const FORM_KOSONG = {
  grade: '4',
  level: '1',
  instruction: '',
  hint: '',
  explanation: '',
  is_published: true,
};

const KARTU_KOSONG = [
  { card_text: '', is_distractor: false },
  { card_text: '', is_distractor: false },
];

function Admin() {
  const user = getUser();

  const [questions, setQuestions] = useState([]);
  const [filterGrade, setFilterGrade] = useState('4');
  const [filterLevel, setFilterLevel] = useState('1');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null); // null = tambah, angka = ubah
  const [form, setForm] = useState(FORM_KOSONG);
  const [cards, setCards] = useState(KARTU_KOSONG);
  const [combos, setCombos] = useState(['']);
  const [saving, setSaving] = useState(false);

  function loadQuestions() {
    setError('');
    adminGetQuestions(filterGrade, filterLevel)
      .then(setQuestions)
      .catch((err) => setError(err.message));
  }

  useEffect(() => {
    loadQuestions();
  }, [filterGrade, filterLevel]);

  if (!user || user.role !== 'admin') {
    return (
      <>
        <Navbar />
        <div className="container">
          <p className="error">Halaman ini hanya untuk admin. Silakan login sebagai admin.</p>
          <Link to="/login">Ke halaman login</Link>
        </div>
      </>
    );
  }

  function setField(name, value) {
    setForm({ ...form, [name]: value });
  }

  // ----- kartu -----
  function changeCard(i, changes) {
    setCards(cards.map((c, idx) => (idx === i ? { ...c, ...changes } : c)));
  }
  function addCard() {
    setCards([...cards, { card_text: '', is_distractor: false }]);
  }
  function removeCard(i) {
    setCards(cards.filter((_, idx) => idx !== i));
  }

  // ----- kombinasi jawaban -----
  function changeCombo(i, value) {
    setCombos(combos.map((c, idx) => (idx === i ? value : c)));
  }
  function addCombo() {
    setCombos([...combos, '']);
  }
  function removeCombo(i) {
    setCombos(combos.filter((_, idx) => idx !== i));
  }

  // ----- buka / tutup form -----
  function openNewForm() {
    setEditingId(null);
    setForm({ ...FORM_KOSONG, grade: filterGrade, level: filterLevel });
    setCards(KARTU_KOSONG);
    setCombos(['']);
    setShowForm(true);
  }

  function startEdit(q) {
    setError('');
    setMessage('');
    setEditingId(q.id);
    setForm({
      grade: String(q.grade_number),
      level: String(q.level_number),
      instruction: q.instruction,
      hint: q.hint || '',
      explanation: q.explanation || '',
      is_published: q.is_published,
    });
    setCards(
      q.cards.map((c) => ({ card_text: c.card_text, is_distractor: c.is_distractor }))
    );
    // ID kartu diterjemahkan menjadi nomor kartu (mulai 1)
    setCombos(
      q.answer_combinations.map((combo) =>
        combo.card_sequence
          .map((cardId) => q.cards.findIndex((c) => c.id === cardId) + 1)
          .join(',')
      )
    );
    setShowForm(true);
    window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
  }

  function closeForm() {
    setShowForm(false);
    setEditingId(null);
  }

  async function handleSave(e) {
    e.preventDefault();
    setError('');
    setMessage('');

    // "1,2,3" (nomor kartu mulai 1) diubah menjadi [0,1,2] (indeks mulai 0)
    const correct_combinations = combos
      .filter((c) => c.trim() !== '')
      .map((c) => ({
        card_indices: c.split(',').map((n) => Number(n.trim()) - 1),
      }));

    const body = {
      grade: Number(form.grade),
      level: Number(form.level),
      instruction: form.instruction,
      hint: form.hint || null,
      explanation: form.explanation || null,
      is_published: form.is_published,
      cards,
      correct_combinations,
    };

    setSaving(true);
    try {
      if (editingId) {
        await adminUpdateQuestion(editingId, body);
        setMessage('Soal berhasil diperbarui.');
      } else {
        await adminCreateQuestion(body);
        setMessage('Soal berhasil ditambahkan.');
      }
      closeForm();
      setFilterGrade(form.grade);
      setFilterLevel(form.level);
      loadQuestions();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm('Yakin hapus soal ini?')) return;
    setError('');
    setMessage('');
    try {
      await adminDeleteQuestion(id);
      setMessage('Soal berhasil dihapus.');
      loadQuestions();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <>
      <Navbar />
      <div className="container">
        <section className="board">
          <div>
            <h1>Halo, {user.name}</h1>
            <p>Susun soal cerita untuk Kelas {filterGrade}, Level {filterLevel}.</p>
          </div>
          <dl className="board-stats">
            <div><dt>Soal</dt><dd>{questions.length}</dd></div>
            <div><dt>Tampil</dt><dd>{questions.filter((q) => q.is_published).length}</dd></div>
            <div><dt>Disembunyikan</dt><dd>{questions.filter((q) => !q.is_published).length}</dd></div>
          </dl>
        </section>

        {error && <p className="error">{error}</p>}
        {message && <p style={{ color: 'var(--green)', fontWeight: 700 }}>{message}</p>}

        <div className="panel">
          <h3>Daftar soal</h3>
          <div className="row">
            <select value={filterGrade} onChange={(e) => setFilterGrade(e.target.value)}>
              <option value="4">Kelas 4</option>
              <option value="5">Kelas 5</option>
              <option value="6">Kelas 6</option>
            </select>
            <select value={filterLevel} onChange={(e) => setFilterLevel(e.target.value)}>
              <option value="1">Level 1</option>
              <option value="2">Level 2</option>
              <option value="3">Level 3</option>
            </select>
            <button
              className="btn btn-small"
              onClick={() => (showForm ? closeForm() : openNewForm())}
            >
              {showForm ? 'Tutup form' : '+ Tambah soal'}
            </button>
          </div>

          {questions.length === 0 && (
            <div className="slot-empty">Belum ada soal di sini. Klik “+ Tambah soal” untuk membuat yang pertama.</div>
          )}

          {questions.map((q) => (
            <article className={q.is_published ? 'q-card' : 'q-card hidden'} key={q.id}>
              <div className="q-head">
                <p><b>{q.instruction}</b></p>
                <span className="q-tag">{q.is_published ? 'Tampil' : 'Disembunyikan'}</span>
              </div>
              <ul className="q-chips">
                {q.cards.map((c, i) => (
                  <li key={c.id} className={c.is_distractor ? 'decoy' : ''}>
                    {i + 1}. {c.card_text}{c.is_distractor && ' (pengecoh)'}
                  </li>
                ))}
              </ul>
              <div className="row q-actions">
                <button className="btn btn-outline btn-small" onClick={() => startEdit(q)}>Ubah</button>
                <button className="btn btn-red btn-small" onClick={() => handleDelete(q.id)}>Hapus</button>
              </div>
            </article>
          ))}
        </div>

        {showForm && (
          <form className="panel" onSubmit={handleSave}>
            <h3>{editingId ? `Ubah soal #${editingId}` : 'Tambah soal baru'}</h3>

            <div className="row">
              <select value={form.grade} onChange={(e) => setField('grade', e.target.value)}>
                <option value="4">Kelas 4</option>
                <option value="5">Kelas 5</option>
                <option value="6">Kelas 6</option>
              </select>
              <select value={form.level} onChange={(e) => setField('level', e.target.value)}>
                <option value="1">Level 1</option>
                <option value="2">Level 2</option>
                <option value="3">Level 3</option>
              </select>
            </div>

            <div className="field">
              <label>Instruksi soal</label>
              <textarea
                rows="2"
                value={form.instruction}
                onChange={(e) => setField('instruction', e.target.value)}
                required
              />
            </div>
            <div className="field">
              <label>Petunjuk (opsional)</label>
              <input value={form.hint} onChange={(e) => setField('hint', e.target.value)} />
            </div>
            <div className="field">
              <label>Pembahasan (opsional)</label>
              <textarea
                rows="2"
                value={form.explanation}
                onChange={(e) => setField('explanation', e.target.value)}
              />
            </div>
            <div className="field">
              <label>
                <input
                  type="checkbox"
                  checked={form.is_published}
                  onChange={(e) => setField('is_published', e.target.checked)}
                  style={{ width: 'auto' }}
                />{' '}
                Tampilkan soal ke siswa
              </label>
            </div>

            <h3>Kartu kalimat</h3>
            {cards.map((c, i) => (
              <div className="row" key={i}>
                <b className="row-num">{i + 1}.</b>
                <input
                  type="text"
                  placeholder="Isi kalimat"
                  value={c.card_text}
                  onChange={(e) => changeCard(i, { card_text: e.target.value })}
                  required
                />
                <label className="check-label">
                  <input
                    type="checkbox"
                    checked={c.is_distractor}
                    onChange={(e) => changeCard(i, { is_distractor: e.target.checked })}
                  />{' '}
                  Pengecoh
                </label>
                {cards.length > 2 && (
                  <button type="button" className="btn btn-red btn-small" onClick={() => removeCard(i)}>
                    X
                  </button>
                )}
              </div>
            ))}
            <button type="button" className="btn btn-outline btn-small" onClick={addCard}>
              + Tambah kartu
            </button>

            <h3 style={{ marginTop: 20 }}>Susunan jawaban benar</h3>
            <p className="muted">
              Tulis nomor kartu sesuai urutan, dipisah koma. Contoh: <b>1,2,3</b>. Boleh lebih dari
              satu susunan benar.
            </p>
            {combos.map((c, i) => (
              <div className="row" key={i}>
                <input
                  type="text"
                  placeholder="Contoh: 1,2,3"
                  value={c}
                  onChange={(e) => changeCombo(i, e.target.value)}
                />
                {combos.length > 1 && (
                  <button type="button" className="btn btn-red btn-small" onClick={() => removeCombo(i)}>
                    X
                  </button>
                )}
              </div>
            ))}
            <button type="button" className="btn btn-outline btn-small" onClick={addCombo}>
              + Tambah susunan benar
            </button>

            <div className="actions">
              <button className="btn" type="submit" disabled={saving}>
                {saving ? 'Menyimpan...' : editingId ? 'Simpan perubahan' : 'Simpan soal'}
              </button>
              <button type="button" className="btn btn-outline" onClick={closeForm}>
                Batal
              </button>
            </div>
          </form>
        )}
      </div>
    </>
  );
}

export default Admin;
