import { useState, useEffect } from 'react';
import { Container, Tabs, Tab, Table, Button, Modal, Form, Badge, Alert, Spinner } from 'react-bootstrap';
import AppNavbar from '../components/AppNavbar';
import {
  getAllQuestions, createQuestion, updateQuestion, deleteQuestion,
} from '../services/questionService';
import {
  getAllExams, createExam, deleteExam, publishExam,
  assignQuestions, getExamQuestions, removeQuestionFromExam,
} from '../services/examService';

const emptyQuestion = {
  questionText: '', optionA: '', optionB: '', optionC: '', optionD: '', correctOption: 'A', marks: 1,
};

function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('questions');
  const [questions, setQuestions] = useState([]);
  const [exams, setExams] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const [showQModal, setShowQModal] = useState(false);
  const [editingQ, setEditingQ] = useState(null);
  const [qForm, setQForm] = useState(emptyQuestion);

  const [showExamModal, setShowExamModal] = useState(false);
  const [examForm, setExamForm] = useState({ title: '', durationMinutes: 30 });

  const [showAssignModal, setShowAssignModal] = useState(false);
  const [activeExam, setActiveExam] = useState(null);
  const [examQuestionIds, setExamQuestionIds] = useState([]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [qRes, eRes] = await Promise.all([getAllQuestions(), getAllExams()]);
      setQuestions(qRes.data);
      setExams(eRes.data);
    } catch (err) {
      setError(err.response?.data || 'Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  // --- Question handlers ---
  const openNewQuestion = () => {
    setEditingQ(null);
    setQForm(emptyQuestion);
    setShowQModal(true);
  };

  const openEditQuestion = (q) => {
    setEditingQ(q);
    setQForm({ ...q });
    setShowQModal(true);
  };

  const saveQuestion = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (editingQ) {
        await updateQuestion(editingQ.id, qForm);
      } else {
        await createQuestion(qForm);
      }
      setShowQModal(false);
      loadData();
    } catch (err) {
      setError(err.response?.data || 'Failed to save question');
    }
  };

  const removeQuestion = async (id) => {
    if (!window.confirm('Delete this question?')) return;
    try {
      await deleteQuestion(id);
      loadData();
    } catch (err) {
      setError(err.response?.data || 'Failed to delete question');
    }
  };

  // --- Exam handlers ---
  const saveExam = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await createExam(examForm);
      setShowExamModal(false);
      setExamForm({ title: '', durationMinutes: 30 });
      loadData();
    } catch (err) {
      setError(err.response?.data || 'Failed to create exam');
    }
  };

  const removeExam = async (id) => {
    if (!window.confirm('Delete this exam?')) return;
    try {
      await deleteExam(id);
      loadData();
    } catch (err) {
      setError(err.response?.data || 'Failed to delete exam');
    }
  };

  const handlePublish = async (id) => {
    setError('');
    try {
      await publishExam(id);
      loadData();
    } catch (err) {
      setError(err.response?.data || 'Cannot publish — make sure questions are assigned');
    }
  };

  const openAssignModal = async (exam) => {
    setActiveExam(exam);
    try {
      const res = await getExamQuestions(exam.id);
      setExamQuestionIds(res.data.map((q) => q.id));
    } catch {
      setExamQuestionIds([]);
    }
    setShowAssignModal(true);
  };

  const toggleQuestionInExam = async (questionId, currentlyAssigned) => {
    setError('');
    try {
      if (currentlyAssigned) {
        await removeQuestionFromExam(activeExam.id, questionId);
        setExamQuestionIds((prev) => prev.filter((id) => id !== questionId));
      } else {
        await assignQuestions(activeExam.id, [questionId]);
        setExamQuestionIds((prev) => [...prev, questionId]);
      }
    } catch (err) {
      setError(err.response?.data || 'Failed to update assignment');
    }
  };

  return (
    <>
      <AppNavbar />
      <Container className="mt-4 mb-5">
        <h3 className="mb-4">Admin Dashboard</h3>
        {error && <Alert variant="danger" onClose={() => setError('')} dismissible>{String(error)}</Alert>}

        {loading ? (
          <div className="text-center mt-5"><Spinner animation="border" /></div>
        ) : (
          <Tabs activeKey={activeTab} onSelect={setActiveTab} className="mb-3">
            <Tab eventKey="questions" title={`Question Bank (${questions.length})`}>
              <div className="d-flex justify-content-end mb-3">
                <Button onClick={openNewQuestion}>+ New Question</Button>
              </div>
              <Table striped hover responsive bordered>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Question</th>
                    <th>Correct</th>
                    <th>Marks</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {questions.map((q) => (
                    <tr key={q.id}>
                      <td>{q.id}</td>
                      <td>{q.questionText}</td>
                      <td><Badge bg="success">{q.correctOption}</Badge></td>
                      <td>{q.marks}</td>
                      <td>
                        <Button size="sm" variant="outline-primary" className="me-2" onClick={() => openEditQuestion(q)}>Edit</Button>
                        <Button size="sm" variant="outline-danger" onClick={() => removeQuestion(q.id)}>Delete</Button>
                      </td>
                    </tr>
                  ))}
                  {questions.length === 0 && (
                    <tr><td colSpan={5} className="text-center text-muted">No questions yet</td></tr>
                  )}
                </tbody>
              </Table>
            </Tab>

            <Tab eventKey="exams" title={`Exams (${exams.length})`}>
              <div className="d-flex justify-content-end mb-3">
                <Button onClick={() => setShowExamModal(true)}>+ New Exam</Button>
              </div>
              <Table striped hover responsive bordered>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Title</th>
                    <th>Duration</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {exams.map((ex) => (
                    <tr key={ex.id}>
                      <td>{ex.id}</td>
                      <td>{ex.title}</td>
                      <td>{ex.durationMinutes} min</td>
                      <td>
                        <Badge bg={ex.status === 'PUBLISHED' ? 'success' : 'secondary'}>{ex.status}</Badge>
                      </td>
                      <td>
                        <Button size="sm" variant="outline-primary" className="me-2" onClick={() => openAssignModal(ex)}>
                          Questions
                        </Button>
                        {ex.status === 'DRAFT' && (
                          <Button size="sm" variant="outline-success" className="me-2" onClick={() => handlePublish(ex.id)}>
                            Publish
                          </Button>
                        )}
                        <Button size="sm" variant="outline-danger" onClick={() => removeExam(ex.id)}>Delete</Button>
                      </td>
                    </tr>
                  ))}
                  {exams.length === 0 && (
                    <tr><td colSpan={5} className="text-center text-muted">No exams yet</td></tr>
                  )}
                </tbody>
              </Table>
            </Tab>
          </Tabs>
        )}
      </Container>

      {/* Question create/edit modal */}
      <Modal show={showQModal} onHide={() => setShowQModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>{editingQ ? 'Edit Question' : 'New Question'}</Modal.Title>
        </Modal.Header>
        <Form onSubmit={saveQuestion}>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label>Question text</Form.Label>
              <Form.Control
                as="textarea" rows={2} required
                value={qForm.questionText}
                onChange={(e) => setQForm({ ...qForm, questionText: e.target.value })}
              />
            </Form.Group>
            {['optionA', 'optionB', 'optionC', 'optionD'].map((field, i) => (
              <Form.Group className="mb-2" key={field}>
                <Form.Label>Option {String.fromCharCode(65 + i)}</Form.Label>
                <Form.Control
                  required
                  value={qForm[field]}
                  onChange={(e) => setQForm({ ...qForm, [field]: e.target.value })}
                />
              </Form.Group>
            ))}
            <div className="d-flex gap-3 mt-3">
              <Form.Group>
                <Form.Label>Correct option</Form.Label>
                <Form.Select
                  value={qForm.correctOption}
                  onChange={(e) => setQForm({ ...qForm, correctOption: e.target.value })}
                >
                  <option value="A">A</option>
                  <option value="B">B</option>
                  <option value="C">C</option>
                  <option value="D">D</option>
                </Form.Select>
              </Form.Group>
              <Form.Group>
                <Form.Label>Marks</Form.Label>
                <Form.Control
                  type="number" min={1} required
                  value={qForm.marks}
                  onChange={(e) => setQForm({ ...qForm, marks: Number(e.target.value) })}
                />
              </Form.Group>
            </div>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowQModal(false)}>Cancel</Button>
            <Button type="submit">Save</Button>
          </Modal.Footer>
        </Form>
      </Modal>

      {/* New exam modal */}
      <Modal show={showExamModal} onHide={() => setShowExamModal(false)}>
        <Modal.Header closeButton><Modal.Title>New Exam</Modal.Title></Modal.Header>
        <Form onSubmit={saveExam}>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label>Title</Form.Label>
              <Form.Control
                required
                value={examForm.title}
                onChange={(e) => setExamForm({ ...examForm, title: e.target.value })}
              />
            </Form.Group>
            <Form.Group>
              <Form.Label>Duration (minutes)</Form.Label>
              <Form.Control
                type="number" min={1} required
                value={examForm.durationMinutes}
                onChange={(e) => setExamForm({ ...examForm, durationMinutes: Number(e.target.value) })}
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowExamModal(false)}>Cancel</Button>
            <Button type="submit">Create</Button>
          </Modal.Footer>
        </Form>
      </Modal>

      {/* Assign questions modal */}
      <Modal show={showAssignModal} onHide={() => setShowAssignModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Questions for "{activeExam?.title}"</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {questions.length === 0 && <p className="text-muted">Create questions in the Question Bank first.</p>}
          <Table hover responsive>
            <thead>
              <tr><th></th><th>Question</th><th>Marks</th></tr>
            </thead>
            <tbody>
              {questions.map((q) => {
                const assigned = examQuestionIds.includes(q.id);
                return (
                  <tr key={q.id} style={{ cursor: 'pointer' }} onClick={() => toggleQuestionInExam(q.id, assigned)}>
                    <td>
                      <Form.Check type="checkbox" checked={assigned} readOnly />
                    </td>
                    <td>{q.questionText}</td>
                    <td>{q.marks}</td>
                  </tr>
                );
              })}
            </tbody>
          </Table>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowAssignModal(false)}>Done</Button>
        </Modal.Footer>
      </Modal>
    </>
  );
}

export default AdminDashboard;