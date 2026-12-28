package com.wipro.capstone.backend;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.kafka.KafkaAutoConfiguration;

@SpringBootApplication(exclude = KafkaAutoConfiguration.class)
public class StudentManagementCapstoneApplication {

    public static void main(String[] args) {
        SpringApplication.run(StudentManagementCapstoneApplication.class, args);
    }
}
