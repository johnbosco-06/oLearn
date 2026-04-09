package com.johnbosco.olearn.controller;

import com.johnbosco.olearn.model.Enrollment;
import com.johnbosco.olearn.model.EnrollmentState;
import com.johnbosco.olearn.model.Instructor;
import com.johnbosco.olearn.model.Student;
import com.johnbosco.olearn.repository.CourseRepository;
import com.johnbosco.olearn.repository.EnrollmentRepository;
import com.johnbosco.olearn.repository.InstructorRepository;
import com.johnbosco.olearn.repository.StudentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    @Autowired
    private StudentRepository studentRepository;
    @Autowired
    private InstructorRepository instructorRepository;
    @Autowired
    private CourseRepository courseRepository;
    @Autowired
    private EnrollmentRepository enrollmentRepository;

    // UC-TR-09: Manage Users (View all Students)
    @GetMapping("/students")
    public List<Student> getAllStudents() {
        return studentRepository.findAll();
    }

    // UC-TR-09: Manage Users (View all Instructors)
    @GetMapping("/instructors")
    public List<Instructor> getAllInstructors() {
        return instructorRepository.findAll();
    }

    // UC-TR-10: Generate Reports / Analytics
    @GetMapping("/analytics")
    public Map<String, Object> getSystemAnalytics() {
        Map<String, Object> analytics = new HashMap<>();
        
        long totalStudents = studentRepository.count();
        long totalCourses = courseRepository.count();
        long totalEnrollments = enrollmentRepository.count();
        
        // Calculate total platform revenue from successful enrollments
        List<Enrollment> enrollments = enrollmentRepository.findAll();
        double totalRevenue = 0.0;
        for (Enrollment e : enrollments) {
            if (e.getState() == EnrollmentState.COURSE_UNLOCKED || 
                e.getState() == EnrollmentState.LEARNING_IN_PROGRESS || 
                e.getState() == EnrollmentState.COURSE_COMPLETED) {
                if (e.getCourse() != null && e.getCourse().getPrice() != null) {
                    totalRevenue += e.getCourse().getPrice();
                }
            }
        }

        analytics.put("totalStudents", totalStudents);
        analytics.put("totalCourses", totalCourses);
        analytics.put("totalEnrollments", totalEnrollments);
        analytics.put("totalRevenue", totalRevenue);

        return analytics;
    }
}
