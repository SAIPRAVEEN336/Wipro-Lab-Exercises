import { useState } from 'react';
import { createStudent, updateStudent } from '../api';

function StudentRegistrationForm({ initialStudent, onSuccess, onCancel }) {
  const [student, setStudent] = useState(initialStudent || {
    name: '',
    email: '',
    age: '',
    course: '',
  });
  const [mode, setMode] = useState(initialStudent ? 'edit' : 'add');
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');

  const validate = () => {
    const newErrors = {};
    if (!student.name.trim()) newErrors.name = 'Name is required';
    if (!student.email.trim()) newErrors.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(student.email)) newErrors.email = 'Invalid email';
    if (!student.age) newErrors.age = 'Age is required';
    else if (isNaN(student.age) || student.age <= 0) newErrors.age = 'Age must be a positive number';
    if (!student.course.trim()) newErrors.course = 'Course is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setStudent((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => { const n = { ...prev }; delete n[name]; return n; });
    setMessage('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      const payload = {
        name: student.name,
        email: student.email,
        age: parseInt(student.age, 10),
        course: student.course,
      };
      if (mode === 'edit' && student.id) {
        await updateStudent(student.id, payload);
        setMessage('Student updated successfully!');
      } else {
        await createStudent(payload);
        setMessage('Student registered successfully!');
      }
      setSubmitting(false);
      if (onSuccess) onSuccess();
    } catch (err) {
      setSubmitting(false);
      setMessage('Error: ' + (err.response?.data?.message || err.message));
    }
  };

  return (
    <section className="registration-form" id="register">
      <h2>{mode === 'edit' ? 'Edit Student' : 'Student Registration Form'}</h2>
      {message && <div className={`alert ${message.startsWith('Error') ? 'alert-error' : 'alert-success'}`}>{message}</div>}
      <form onSubmit={handleSubmit} className="form">
        <div className="form-group">
          <label>Name</label>
          <input
            type="text"
            name="name"
            value={student.name}
            onChange={handleChange}
            placeholder="Enter full name"
          />
          {errors.name && <span className="error">{errors.name}</span>}
        </div>
        <div className="form-group">
          <label>Email</label>
          <input
            type="email"
            name="email"
            value={student.email}
            onChange={handleChange}
            placeholder="Enter email address"
          />
          {errors.email && <span className="error">{errors.email}</span>}
        </div>
        <div className="form-group">
          <label>Age</label>
          <input
            type="number"
            name="age"
            value={student.age}
            onChange={handleChange}
            placeholder="Enter age"
          />
          {errors.age && <span className="error">{errors.age}</span>}
        </div>
        <div className="form-group">
          <label>Course</label>
          <input
            type="text"
            name="course"
            value={student.course}
            onChange={handleChange}
            placeholder="Enter course"
          />
          {errors.course && <span className="error">{errors.course}</span>}
        </div>
        <div className="form-actions">
          <button type="submit" className="btn btn-submit" disabled={submitting}>
            {submitting ? 'Saving...' : mode === 'edit' ? 'Update Student' : 'Register Student'}
          </button>
          {mode === 'edit' && (
            <button type="button" className="btn btn-cancel" onClick={onCancel}>Cancel</button>
          )}
        </div>
      </form>
    </section>
  );
}

export default StudentRegistrationForm;
