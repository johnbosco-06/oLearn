package com.johnbosco.olearn.controller;

import com.johnbosco.olearn.model.Enrollment;
import com.johnbosco.olearn.service.EnrollmentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/enrollments")
public class EnrollmentController {
    @Autowired
    private EnrollmentService enrollmentService;

    @PostMapping("/initiate")
    public Enrollment initiate(@RequestParam Long studentId, @RequestParam Long courseId) {
        return enrollmentService.initiateEnrollment(studentId, courseId);
    }

    @PostMapping("/{enrollmentId}/pay")
    public Enrollment pay(@PathVariable Long enrollmentId) {
        return enrollmentService.processPayment(enrollmentId);
    }
}
