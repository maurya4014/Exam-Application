import { Container, Row, Col, Card } from 'react-bootstrap';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Result() {
  const location = useLocation();
  const navigate = useNavigate();
  const { attemptId } = useParams();
  const { role } = useAuth();
  const result = location.state;

  if (!result) {
    return (
      <Container className="mt-5 text-center">
        <p>No result data available for attempt #{attemptId}.</p>
        <button className="btn btn-primary" onClick={() => navigate(role === 'ADMIN' ? '/admin' : '/student')}>
          Back to Dashboard
        </button>
      </Container>
    );
  }

  const { score, totalMarks, status } = result;
  const percentage = totalMarks > 0 ? Math.round((score / totalMarks) * 100) : 0;
  const passed = percentage >= 40;

  const radius = 80;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percentage / 100) * circumference;

  return (
    <Container className="mt-5 d-flex justify-content-center">
      <Card className="shadow-sm border-0 p-4" style={{ borderRadius: '24px', maxWidth: '480px', width: '100%' }}>
        <Card.Body className="text-center">
          <h4 className="mb-1">Exam Result</h4>
          <p className="text-muted mb-4">Status: {status}</p>

          <svg width="200" height="200" viewBox="0 0 200 200">
            <circle cx="100" cy="100" r={radius} fill="none" stroke="#e9ecef" strokeWidth="16" />
            <circle
              cx="100" cy="100" r={radius} fill="none"
              stroke={passed ? '#28a745' : '#dc3545'}
              strokeWidth="16"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              strokeLinecap="round"
              transform="rotate(-90 100 100)"
            />
            <text x="100" y="95" textAnchor="middle" fontSize="32" fontWeight="700" fill="#212529">
              {percentage}%
            </text>
            <text x="100" y="120" textAnchor="middle" fontSize="14" fill="#6c757d">
              {passed ? 'Passed' : 'Failed'}
            </text>
          </svg>

          <Row className="mt-4 g-3">
            <Col xs={6}>
              <Card className="bg-light border-0 p-3" style={{ borderRadius: '14px' }}>
                <div className="text-muted small">Score</div>
                <div className="fs-4 fw-bold">{score}</div>
              </Card>
            </Col>
            <Col xs={6}>
              <Card className="bg-light border-0 p-3" style={{ borderRadius: '14px' }}>
                <div className="text-muted small">Total Marks</div>
                <div className="fs-4 fw-bold">{totalMarks}</div>
              </Card>
            </Col>
          </Row>

          <button
            className="btn btn-primary w-100 mt-4"
            style={{ borderRadius: '999px' }}
            onClick={() => navigate('/student')}
          >
            Back to Dashboard
          </button>
        </Card.Body>
      </Card>
    </Container>
  );
}

export default Result;