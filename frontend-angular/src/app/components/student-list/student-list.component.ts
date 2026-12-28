import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { StudentService } from '../../services/student.service';
import { Student } from '../../models/student';

@Component({
  imports: [CommonModule],
  selector: 'app-student-list',
  styleUrl: './student-list.css',
  templateUrl: './student-list.html',
})
export class StudentListComponent {
  students = signal<Student[]>([]);
  loading = signal(true);
  editingId = signal<number | null>(null);

  constructor(private studentService: StudentService, private router: Router) {}

  ngOnInit(): void {
    this.loadStudents();
  }

  loadStudents(): void {
    this.loading.set(true);
    this.studentService.getStudents().subscribe({
      next: (data) => {
        this.students.set(data);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
      },
    });
  }

  onEdit(id: number): void {
    this.editingId.set(id);
    this.router.navigate(['/register', id]);
  }

  onDelete(id: number): void {
    if (!window.confirm('Are you sure you want to delete this student?')) {
      return;
    }
    this.studentService.deleteStudent(id).subscribe({
      next: () => this.loadStudents(),
    });
  }

  trackById = (_index: number, student: Student): number => student.id ?? _index;
}
