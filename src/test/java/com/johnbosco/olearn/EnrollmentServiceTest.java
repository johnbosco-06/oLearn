package com.johnbosco.olearn;

import com.johnbosco.olearn.model.Course;
import com.johnbosco.olearn.model.Enrollment;
import com.johnbosco.olearn.model.EnrollmentState;
import com.johnbosco.olearn.model.Student;
import com.johnbosco.olearn.repository.CourseRepository;
import com.johnbosco.olearn.repository.StudentRepository;
import com.johnbosco.olearn.service.EnrollmentService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;

@SpringBootTest
class EnrollmentServiceTest {

    @Autowired
    private EnrollmentService enrollmentService;

    @Autowired
    private StudentRepository studentRepository;

    @Autowired
    private CourseRepository courseRepository;

    @Test
    void testEnrollmentLifecycle() {
        // 1. Setup mock data
        Student student = new Student();
        student.setName("Jane Doe");
        student = studentRepository.save(student);

        Course course = new Course();
        course.setCourseName("Testing with JUnit");
        course = courseRepository.save(course);

        // 2. Trigger Initial State -> Enrollment Initiated
        Enrollment enrollment = enrollmentService.initiateEnrollment(student.getStudentId(), course.getCourseId());
        assertNotNull(enrollment.getEnrollmentId());
        assertEquals(EnrollmentState.ENROLLMENT_INITIATED, enrollment.getState());

        // 3. Trigger Payment -> Course Unlocked
        enrollment = enrollmentService.processPayment(enrollment.getEnrollmentId());
        assertEquals(EnrollmentState.COURSE_UNLOCKED, enrollment.getState());
        
        System.out.println("SUCCESS: UML State Transitions verified!");
    }
}
