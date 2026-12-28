package com.wipro.capstone.backend.service;

import com.wipro.capstone.backend.model.Student;
import com.wipro.capstone.backend.repository.StudentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;

@Service
public class StudentService {

    @Autowired
    private StudentRepository studentRepository;

    @Autowired
    private KafkaTemplate<String, Object> kafkaTemplate;

    private static final String TOPIC = "student-events";

    public List<Student> getAllStudents() {
        return studentRepository.findAll();
    }

    public Student getStudentById(Long id) {
        return studentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Student not found with id: " + id));
    }

    @Transactional
    public Student createStudent(Student student) {
        Student saved = studentRepository.save(student);
        sendStudentEvent("STUDENT_CREATED", saved);
        return saved;
    }

    @Transactional
    public Student updateStudent(Long id, Student studentDetails) {
        Student student = getStudentById(id);
        student.setName(studentDetails.getName());
        student.setEmail(studentDetails.getEmail());
        student.setAge(studentDetails.getAge());
        student.setCourse(studentDetails.getCourse());
        Student saved = studentRepository.save(student);
        sendStudentEvent("STUDENT_UPDATED", saved);
        return saved;
    }

    @Transactional
    public void deleteStudent(Long id) {
        Student student = getStudentById(id);
        studentRepository.delete(student);
        sendStudentEvent("STUDENT_DELETED", Map.of("id", id));
    }

    private void sendStudentEvent(String action, Object payload) {
        try {
            Map<String, Object> event = Map.of(
                    "action", action,
                    "timestamp", System.currentTimeMillis(),
                    "payload", payload
            );
            kafkaTemplate.send(TOPIC, action, event);
        } catch (Exception e) {
            System.err.println("Failed to send Kafka event: " + e.getMessage());
        }
    }
}
