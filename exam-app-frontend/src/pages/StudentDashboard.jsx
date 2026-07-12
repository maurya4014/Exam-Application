import { useState, useEffect } from 'react';
import { Container, Card, Button, Badge, Alert, Spinner, Row, Col } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import AppNavbar from '../components/AppNavbar';
import api from '../services/api';
import { startAttempt } from '../services/attemptService';

function StudentDashboard() {
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [starting, setStarting] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/exams/published')
      .then((res) => setExams(res.data))
      .catch((err) => setError(err.response?.data || 'Failed to load exams'))
      .finally(() => setLoading(false));
  }, []);

  const handleStart = async (examId) => {
    setError('');
    setStarting(examId);
    try {
      const res = await startAttempt(examId);
      navigate(`/take-exam/${res.data.attemptId}`, { state: res.data });
    } catch (err) {
      setError(err.response?.data || 'Could not start exam');
      setStarting(null);
    }
  };

  return (
    <>
      <AppNavbar />
      <Container className="mt-4 mb-5">
        <h3 className="mb-4">Available Exams</h3>
        {error && <Alert variant="danger" onClose={() => setError('')} dismissible>{String(error)}</Alert>}

        {loading ? (
          <div className="text-center mt-5"><Spinner animation="border" /></div>
        ) : exams.length === 0 ? (
          <Alert variant="info">No exams are published yet. Check back later.</Alert>
        ) : (
          <Row className="g-3">
            {exams.map((exam) => (
              <Col md={4} key={exam.id}>
                <Card className="h-100 shadow-sm border-0" style={{ borderRadius: '16px' }}>
                  <Card.Body className="d-flex flex-column">
                    <Badge bg="success" className="align-self-start mb-2">Published</Badge>
                    <Card.Title>{exam.title}</Card.Title>
                    <Card.Text className="text-muted">
                      Duration: {exam.durationMinutes} minutes
                    </Card.Text>
                    <Button
                      className="mt-auto"
                      onClick={() => handleStart(exam.id)}
                      disabled={starting === exam.id}
                    >
                      {starting === exam.id ? 'Starting…' : 'Start Exam'}
                    </Button>
                  </Card.Body>
                </Card>
              </Col>
            ))}
          </Row>
        )}
      </Container>
    </>
  );
}

export default StudentDashboard;