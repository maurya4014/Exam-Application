import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { Container, Row, Col, Card, Button, Badge, Alert, Spinner } from 'react-bootstrap';
import { submitAttempt } from '../services/attemptService';

function TakeExam() {
  const { attemptId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const attempt = location.state;

  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [timeLeft, setTimeLeft] = useState(0);

  const hasSubmittedRef = useRef(false);
  const answersRef = useRef(answers);
  useEffect(() => { answersRef.current = answers; }, [answers]);

  if (!attempt) {
    return (
      <Container className="mt-5">
        <Alert variant="warning">
          No active attempt found. Please start the exam from your dashboard.
        </Alert>
        <Button onClick={() => navigate('/student')}>Back to Dashboard</Button>
      </Container>
    );
  }

  const questions = attempt.questions;
  const currentQuestion = questions[currentIndex];

  const buildPayload = (answersObj) =>
    Object.entries(answersObj).map(([questionId, selectedOption]) => ({
      questionId: Number(questionId),
      selectedOption,
    }));

  const doSubmit = useCallback(async (auto = false) => {
    if (hasSubmittedRef.current) return;
    if (submitting) return;
    setSubmitting(true);
    setError('');
    hasSubmittedRef.current = true;
    const payload = buildPayload(answers);
    try {
      const res = await submitAttempt(attemptId, payload);
      navigate(`/result/${attemptId}`, { state: res.data });
    } catch (err) {
      hasSubmittedRef.current = false;
      setError(err.response?.data || 'Submission failed');
      setSubmitting(false);
    }
  }, [answers, attemptId, navigate, submitting]);

  // Warn the student before they accidentally close/refresh the tab.
  // This does NOT submit anything — it just gives them a chance to cancel.
  // The browser shows a generic built-in message; custom text is ignored by modern browsers.
  useEffect(() => {
    const warnBeforeUnload = (e) => {
      if (hasSubmittedRef.current) return;
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', warnBeforeUnload);
    return () => window.removeEventListener('beforeunload', warnBeforeUnload);
  }, []);

  // In-app navigation away (back button, route change, etc.) — this DOES
  // submit, since it's a normal component unmount and goes through the
  // authenticated api.js instance correctly.
  useEffect(() => {
  return () => {
    if (!hasSubmittedRef.current && Object.keys(answersRef.current).length > 0) {
      const payload = buildPayload(answersRef.current);
      hasSubmittedRef.current = true;
      submitAttempt(attemptId, payload).catch(() => {});
    }
  };
}, [attemptId]);

  useEffect(() => {
    const endTime = new Date(attempt.endTime).getTime();
    const tick = () => {
      const remaining = Math.max(0, Math.floor((endTime - Date.now()) / 1000));
      setTimeLeft(remaining);
      if (remaining === 0) {
        doSubmit(true);
      }
    };
    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [attempt.endTime, doSubmit]);

  const formatTime = (totalSeconds) => {
    const m = Math.floor(totalSeconds / 60).toString().padStart(2, '0');
    const s = (totalSeconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const selectOption = (option) => {
    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: option }));
  };

  const answeredCount = Object.keys(answers).length;
  const isLowTime = timeLeft <= 60;

  const options = useMemo(() => ([
    { key: 'A', text: currentQuestion.optionA },
    { key: 'B', text: currentQuestion.optionB },
    { key: 'C', text: currentQuestion.optionC },
    { key: 'D', text: currentQuestion.optionD },
  ]), [currentQuestion]);

  return (
    <Container fluid className="mt-4 mb-5" style={{ maxWidth: '1100px' }}>
      <Row className="align-items-center mb-3">
        <Col><h4 className="mb-0">{attempt.examTitle}</h4></Col>
        <Col xs="auto">
          <Badge bg={isLowTime ? 'danger' : 'dark'} style={{ fontSize: '1.1rem', padding: '0.6rem 1rem' }}>
            ⏱ {formatTime(timeLeft)}
          </Badge>
        </Col>
      </Row>

      {error && <Alert variant="danger">{String(error)}</Alert>}

      <Row className="g-4">
        <Col md={8}>
          <Card className="shadow-sm border-0" style={{ borderRadius: '16px' }}>
            <Card.Body>
              <div className="d-flex justify-content-between mb-3">
                <Badge bg="primary">Question {currentIndex + 1} of {questions.length}</Badge>
                <Badge bg="secondary">{currentQuestion.marks ? `${currentQuestion.marks} marks` : ''}</Badge>
              </div>
              <Card.Text style={{ fontSize: '1.1rem' }}>{currentQuestion.questionText}</Card.Text>

              <div className="d-flex flex-column gap-2 mt-4">
                {options.map((opt) => {
                  const selected = answers[currentQuestion.id] === opt.key;
                  return (
                    <Button
                      key={opt.key}
                      variant={selected ? 'primary' : 'outline-secondary'}
                      className="text-start"
                      style={{ borderRadius: '12px' }}
                      onClick={() => selectOption(opt.key)}
                    >
                      <strong>{opt.key}.</strong> {opt.text}
                    </Button>
                  );
                })}
              </div>

              <div className="d-flex justify-content-between mt-4">
                <Button
                  variant="outline-dark"
                  disabled={currentIndex === 0}
                  onClick={() => setCurrentIndex((i) => i - 1)}
                >
                  ← Previous
                </Button>
                {currentIndex < questions.length - 1 ? (
                  <Button onClick={() => setCurrentIndex((i) => i + 1)}>Next →</Button>
                ) : (
                  <Button variant="success" onClick={() => doSubmit(false)} disabled={submitting}>
                    {submitting ? <Spinner size="sm" animation="border" /> : 'Submit Exam'}
                  </Button>
                )}
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col md={4}>
          <Card className="shadow-sm border-0" style={{ borderRadius: '16px' }}>
            <Card.Body>
              <div className="d-flex justify-content-between mb-3">
                <span className="text-muted">Progress</span>
                <span>{answeredCount} / {questions.length} answered</span>
              </div>
              <div className="d-flex flex-wrap gap-2 mb-4">
                {questions.map((q, idx) => {
                  const isAnswered = answers[q.id] !== undefined;
                  const isCurrent = idx === currentIndex;
                  return (
                    <Button
                      key={q.id}
                      size="sm"
                      style={{ width: '40px', height: '40px', borderRadius: '10px' }}
                      variant={isCurrent ? 'primary' : isAnswered ? 'success' : 'outline-secondary'}
                      onClick={() => setCurrentIndex(idx)}
                    >
                      {idx + 1}
                    </Button>
                  );
                })}
              </div>
              <Button
                variant="success"
                className="w-100"
                onClick={() => doSubmit(false)}
                disabled={submitting}
              >
                {submitting ? 'Submitting…' : 'Submit Exam'}
              </Button>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
}

export default TakeExam;