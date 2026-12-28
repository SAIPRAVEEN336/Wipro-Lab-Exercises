import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { StudentService } from '../../services/student.service';
import { Student } from '../../models/student';

@Component({
  imports: [CommonModule, FormsModule],
  selector: 'app-student-form',
  styleUrl: './student-form.css',
  templateUrl: './student-form.html',
})
export class StudentFormComponent {
  student = signal<Student>({ name: '', email: '', age: 0, course: '' });
  mode = signal<'add' | 'edit'>('add');
  errors = signal<Record<string, string>>({});
  submitting = signal(false);
  message = signal('');

  constructor(
    private studentService: StudentService,
    private route: ActivatedRoute,
    private router: Router,
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.mode.set('edit');
      this.studentService.getStudent(Number(id)).subscribe({
        next: (data) => this.student.set(data),
      });
    }
  }

  setField(field: keyof Student, value: string): void {
    this.student.update((s) => ({ ...s, [field]: value }));
    const errs = { ...this.errors() };
    delete errs[field];
    this.errors.set(errs);
    this.message.set('');
  }

  validate(): boolean {
    const s = this.student();
    const newErrors: Record<string, string> = {};
    if (!s.name.trim()) newErrors['name'] = 'Name is required';
    if (!s.email.trim()) newErrors['email'] = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(s.email)) newErrors['email'] = 'Invalid email';
    if (!s.age) newErrors['age'] = 'Age is required';
    else if (isNaN(Number(s.age)) || Number(s.age) <= 0) newErrors['age'] = 'Age must be positive';
    if (!s.course.trim()) newErrors['course'] = 'Course is required';
    this.errors.set(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  onSubmit(event: Event): void {
    event.preventDefault();
    if (!this.validate()) return;
    this.submitting.set(true);
    const s = this.student();
    const payload: Student = {
      name: s.name,
      email: s.email,
      age: Number(s.age),
      course: s.course,
    };
    const request = this.mode() === 'edit' && s.id
      ? this.studentService.updateStudent(s.id, payload)
      : this.studentService.createStudent(payload);
    request.subscribe({
      next: () => {
        this.message.set(this.mode() === 'edit' ? 'Student updated successfully!' : 'Student registered successfully!');
        this.submitting.set(false);
        this.router.navigate(['/students']);
      },
      error: (err) => {
        this.submitting.set(false);
        this.message.set('Error: ' + (err.error?.message || err.message));
      },
    });
  }

  onCancel(): void {
    this.router.navigate(['/students']);
  }
}
