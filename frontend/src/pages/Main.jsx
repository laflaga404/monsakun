import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { DndContext, MouseSensor, TouchSensor, pointerWithin, useDraggable, useDroppable, useSensor, useSensors } from '@dnd-kit/core';
import { SortableContext, useSortable, arrayMove, rectSortingStrategy } from '@dnd-kit/sortable';
import { getQuestions, checkAnswer } from '../services/api';

function dragStyle({ transform, transition, isDragging }) {
  return {
    transform: transform ? `translate3d(${transform.x}px, ${transform.y}px, 0)` : undefined,
    transition,
    position: 'relative',
    zIndex: isDragging ? 10 : undefined,
    touchAction: 'manipulation',
  };
}

function DragCard({ id, disabled, className, onClick, children }) {
  const drag = useDraggable({ id, disabled });
  return (
    <button ref={drag.setNodeRef} style={dragStyle(drag)} {...drag.listeners} className={className} onClick={onClick}>
      {children}
    </button>
  );
}

function SortCard({ id, disabled, className, onClick, children }) {
  const sort = useSortable({ id, disabled });
  return (
    <button ref={sort.setNodeRef} style={dragStyle(sort)} {...sort.listeners} className={className} onClick={onClick}>
      {children}
    </button>
  );
}

function DropZone({ id, children }) {
  const { setNodeRef } = useDroppable({ id });
  return <div ref={setNodeRef} className="cards" style={{ minHeight: 60 }}>{children}</div>;
}

function Main() {
  const { grade, level } = useParams();

  const [data, setData] = useState(null);       // data soal dari backend
  const [error, setError] = useState('');
  const [index, setIndex] = useState(0);        // soal ke berapa
  const [answer, setAnswer] = useState([]);     // daftar ID kartu yang dipilih
  const [result, setResult] = useState(null);   // hasil pengecekan
  const [showHint, setShowHint] = useState(false);
  const [totalScore, setTotalScore] = useState(0);
  const [checking, setChecking] = useState(false);
  const [finished, setFinished] = useState(false);

  // geser sedikit (mouse) atau tahan sebentar (HP) baru dianggap drag, jadi klik tetap jalan
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 8 } }),
  );

  useEffect(() => {
    getQuestions(grade, level)
      .then(setData)
      .catch((err) => setError(err.message));
  }, [grade, level]);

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
        <div className="container">Memuat soal...</div>
      </>
    );
  }

  const questions = data.questions;

  if (questions.length === 0) {
    return (
      <>
        <Navbar />
        <div className="container">Belum ada soal untuk level ini.</div>
      </>
    );
  }

  if (finished) {
    const rata = Math.round(totalScore / questions.length);
    return (
      <>
        <Navbar />
        <div className="container center">
          <h1>Selesai! 🎉</h1>
          <p>Skor rata-ratamu: <b>{rata}</b> dari 100</p>
          <div className="actions" style={{ justifyContent: 'center' }}>
            <Link className="btn" to={`/kelas/${grade}/level`}>Pilih level lain</Link>
          </div>
        </div>
      </>
    );
  }

  const q = questions[index];
  const availableCards = q.cards.filter((c) => !answer.includes(c.id));
  const chosenCards = answer.map((id) => q.cards.find((c) => c.id === id));

  function pickCard(id) {
    if (result) return;
    setAnswer([...answer, id]);
  }

  function removeCard(id) {
    if (result) return;
    setAnswer(answer.filter((x) => x !== id));
  }

  function handleDragEnd({ active, over }) {
    if (result || !over) return;
    const from = answer.indexOf(active.id);

    if (over.id === 'bank') {
      if (from !== -1) removeCard(active.id);
      return;
    }

    const to = over.id === 'answer' ? answer.length : answer.indexOf(over.id);
    if (to === -1) return;

    if (from === -1) {
      setAnswer([...answer.slice(0, to), active.id, ...answer.slice(to)]);
    } else {
      setAnswer(arrayMove(answer, from, Math.min(to, answer.length - 1)));
    }
  }

  async function handleCheck() {
    setChecking(true);
    try {
      const res = await checkAnswer(q.id, answer, showHint);
      setResult(res);
      setTotalScore((s) => s + res.score);
    } catch (err) {
      setError(err.message);
    } finally {
      setChecking(false);
    }
  }

  function handleRetry() {
    setAnswer([]);
    setResult(null);
  }

  function handleNext() {
    if (index + 1 >= questions.length) {
      setFinished(true);
      return;
    }
    setIndex(index + 1);
    setAnswer([]);
    setResult(null);
    setShowHint(false);
  }

  return (
    <>
      <Navbar />
      <div className="container">
        <p className="progress-text">
          Kelas {grade} · Level {level} · Soal {index + 1} dari {questions.length}
        </p>
        <h2>{q.instruction}</h2>

        <DndContext key={q.id} sensors={sensors} collisionDetection={pointerWithin} onDragEnd={handleDragEnd}>
        <div className="panel">
          <h3>Pilih kartu kalimat:</h3>
          <DropZone id="bank">
            {availableCards.map((c) => (
              <DragCard key={c.id} id={c.id} disabled={!!result} className="sentence" onClick={() => pickCard(c.id)}>
                {c.card_text}
              </DragCard>
            ))}
            {availableCards.length === 0 && <div className="slot-empty">Semua kartu sudah dipakai</div>}
          </DropZone>
        </div>

        <div className="panel">
          <h3>Susunan soal ceritamu:</h3>
          <SortableContext items={answer} strategy={rectSortingStrategy}>
          <DropZone id="answer">
            {chosenCards.map((c, i) => (
              <SortCard key={c.id} id={c.id} disabled={!!result} className="sentence chosen" onClick={() => removeCard(c.id)}>
                {i + 1}. {c.card_text}
              </SortCard>
            ))}
            {chosenCards.length === 0 && <div className="slot-empty">Klik atau seret kartu ke sini</div>}
          </DropZone>
          </SortableContext>

          {showHint && q.hint && <div className="feedback">💡 {q.hint}</div>}

          {result && (
            <div className={`feedback ${result.is_correct ? 'ok' : 'no'}`}>
              <div>{result.is_correct ? '✅ Benar!' : '❌ Belum tepat'} (skor {result.score})</div>
              <div>{result.feedback_message}</div>
              {result.explanation && <div style={{ marginTop: 8 }}>📖 {result.explanation}</div>}
            </div>
          )}

          <div className="actions">
            {!result && (
              <>
                <button className="btn" onClick={handleCheck} disabled={answer.length === 0 || checking}>
                  {checking ? 'Memeriksa...' : 'Periksa'}
                </button>
                <button className="btn btn-outline" onClick={() => setShowHint(true)}>Petunjuk</button>
                <button className="btn btn-outline" onClick={() => setAnswer([])}>Ulangi susunan</button>
              </>
            )}
            {result && !result.is_correct && (
              <button className="btn btn-outline" onClick={handleRetry}>Coba lagi</button>
            )}
            {result && (
              <button className="btn btn-green" onClick={handleNext}>
                {index + 1 >= questions.length ? 'Lihat hasil' : 'Soal berikutnya'}
              </button>
            )}
          </div>
        </div>
        </DndContext>
      </div>
    </>
  );
}

export default Main;
