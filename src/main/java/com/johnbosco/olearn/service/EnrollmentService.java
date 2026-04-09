package com.johnbosco.olearn.service;

import com.johnbosco.olearn.model.*;
import com.johnbosco.olearn.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class EnrollmentService {
    @Autowired private EnrollmentRepository enrollmentRepository;
    @Autowired private StudentRepository studentRepository;
    @Autowired private CourseRepository courseRepository;

    public Enrollment initiateEnrollment(Long studentId, Long courseId) {
        Student student = studentRepository.findById(studentId).orElseThrow();
        Course course = courseRepository.findById(courseId).orElseThrow();
        Enrollment enrollment = new Enrollment();
        enrollment.setStudent(student);
        enrollment.setCourse(course);
        enrollment.setState(EnrollmentState.ENROLLMENT_INITIATED);
        return enrollmentRepository.save(enrollment);
    }

    public Enrollment processPayment(Long enrollmentId) {
        Enrollment enrollment = enrollmentRepository.findById(enrollmentId).orElseThrow();
        enrollment.setState(EnrollmentState.COURSE_UNLOCKED);
        return enrollmentRepository.save(enrollment);
    }

    // NEW: Start the course
    public Enrollment startCourse(Long enrollmentId) {
        Enrollment enrollment = enrollmentRepository.findById(enrollmentId).orElseThrow();
        if(enrollment.getState() == EnrollmentState.COURSE_UNLOCKED) {
            enrollment.setState(EnrollmentState.LEARNING_IN_PROGRESS);
        }
        return enrollmentRepository.save(enrollment);
    }

    // NEW: Complete the course
    public Enrollment completeCourse(Long enrollmentId) {
        Enrollment enrollment = enrollmentRepository.findById(enrollmentId).orElseThrow();
        if(enrollment.getState() == EnrollmentState.LEARNING_IN_PROGRESS) {
            enrollment.setState(EnrollmentState.COURSE_COMPLETED);
        }
        return enrollmentRepository.save(enrollment);
    }
}
