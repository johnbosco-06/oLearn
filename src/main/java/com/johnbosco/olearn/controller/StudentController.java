package com.johnbosco.olearn.controller;

import com.johnbosco.olearn.model.Enrollment;
import com.johnbosco.olearn.repository.EnrollmentRepository;
import com.johnbosco.olearn.service.EnrollmentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/students")
public class StudentController {
    
    @Autowired private EnrollmentRepository enrollmentRepository;
    @Autowired private EnrollmentService enrollmentService;

    // View Student Dashboard (All enrolled courses)
    @GetMapping("/{studentId}/enrollments")
    public List<Enrollment> getStudentDashboard(@PathVariable Long studentId) {
        return enrollmentRepository.findByStudentStudentId(studentId);
    }

    // Trigger state: LEARNING_IN_PROGRESS
    @PostMapping("/enrollments/{enrollmentId}/start")
    public Enrollment startLearning(@PathVariable Long enrollmentId) {
        return enrollmentService.startCourse(enrollmentId);
    }

    // Trigger state: COURSE_COMPLETED
    @PostMapping("/enrollments/{enrollmentId}/complete")
    public Enrollment completeLearning(@PathVariable Long enrollmentId) {
        return enrollmentService.completeCourse(enrollmentId);
    }
}
