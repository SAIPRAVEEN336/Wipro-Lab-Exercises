import { useState } from 'react';

function StudentList({ students, onDelete, onEdit }) {
  const [editingId, setEditingId] = useState(null);

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this student?')) {
      onDelete(id);
    }
  };

  const handleEdit = (id) => {
    setEditingId(id);
    if (onEdit) onEdit(id);
  };

  if (!students || students.length === 0) {
    return (
      <div className="student-list empty">
        <p>No students found. Add a new student using the registration form.</p>
      </div>
    );
  }

  return (
    <section className="student-list" id="students">
      <h2>Student List</h2>
      <table className="students-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Email</th>
            <th>Age</th>
            <th>Course</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {students.map((student) => (
            <tr key={student.id}>
              <td>{student.id}</td>
              <td>{student.name}</td>
              <td>{student.email}</td>
              <td>{student.age}</td>
              <td>{student.course}</td>
              <td>
                <button className="btn btn-edit" onClick={() => handleEdit(student.id)} disabled={editingId !== null && editingId !== student.id}>
                  Edit
                </button>
                <button className="btn btn-delete" onClick={() => handleDelete(student.id)} disabled={editingId !== null && editingId !== student.id}>
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

export default StudentList;
