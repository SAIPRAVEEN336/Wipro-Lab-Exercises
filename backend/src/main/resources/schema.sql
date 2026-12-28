-- MySQL schema for Student Management System
CREATE DATABASE IF NOT EXISTS student_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE student_db;

CREATE TABLE IF NOT EXISTS students (
    id BIGINT NOT NULL AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL,
    age INT NOT NULL,
    course VARCHAR(100) NOT NULL,
    PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Sample data
INSERT INTO students (name, email, age, course) VALUES
('Alice Johnson', 'alice@example.com', 20, 'Computer Science'),
('Bob Smith', 'bob@example.com', 22, 'Mathematics'),
('Charlie Brown', 'charlie@example.com', 21, 'Physics');
