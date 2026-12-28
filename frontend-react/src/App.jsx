import { useState, useEffect } from 'react';
import Header from './components/Header';
import Footer from './components/Footer';
import StudentList from './components/StudentList';
import StudentRegistrationForm from './components/StudentRegistrationForm';
import { getStudents, createStudent, deleteStudent } from './api';

function App() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingStudent, setEditingStudent] = useState(null);

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    try {
      const response = await getStudents();
      setStudents(response.data);
    } catch (err) {
      console.error('Failed to load students', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (student) => {
    try {
      await createStudent(student);
      await fetchStudents();
    } catch (err) {
      console.error('Failed to create student', err);
    }
  };

  const handleEdit = (id) => {
    const student = students.find((s) => s.id === id);
    setEditingStudent(student || null);
  };

  const handleUpdate = async (id, updated) => {
    try {
      const response = await fetch(`${'http://localhost:8080/api/students'}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updated),
      });
      if (!response.ok) throw new Error('Update failed');
      await fetchStudents();
      setEditingStudent(null);
    } catch (err) {
      console.error('Failed to update student', err);
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteStudent(id);
      await fetchStudents();
    } catch (err) {
      console.error('Failed to delete student', err);
    }
  };

  const handleCancel = () => setEditingStudent(null);

  return (
    <div className="app">
      <Header />
      <main className="container">
        {loading ? (
          <div className="loading">Loading students...</div>
        ) : (
          <>
            <StudentList students={students} onDelete={handleDelete} onEdit={handleEdit} />
            <StudentRegistrationForm
              initialStudent={editingStudent}
              onSuccess={() => {
                setEditingStudent(null);
                fetchStudents();
              }}
              onCancel={handleCancel}
            />
          </>
        )}
      </main>
      <Footer />
    </div>
  );
}

export default App;
