package com.johnbosco.olearn;

import com.johnbosco.olearn.model.Course;
import com.johnbosco.olearn.model.Student;
import com.johnbosco.olearn.repository.CourseRepository;
import com.johnbosco.olearn.repository.StudentRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class DataInitializer {

    @Bean
    CommandLineRunner initDatabase(StudentRepository studentRepository, CourseRepository courseRepository) {
        return args -> {
            // Create a mock student using setter methods
            Student student = new Student();
            student.setName("Test Student");
            student.setEmail("student@example.com");
            student.setLearningPath("Computer Science");
            studentRepository.save(student);
            
            // Create a mock course
            Course course = new Course();
            course.setCourseName("Advanced Java & Spring Boot");
            course.setDuration("40 Hours");
            course.setPrice(49.99);
            courseRepository.save(course);
            
            System.out.println("Mock database initialized successfully!");
        };
    }
}
