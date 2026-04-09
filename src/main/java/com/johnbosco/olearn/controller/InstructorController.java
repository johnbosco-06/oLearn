package com.johnbosco.olearn.controller;

import com.johnbosco.olearn.model.Course;
import com.johnbosco.olearn.model.Material;
import com.johnbosco.olearn.repository.CourseRepository;
import com.johnbosco.olearn.repository.MaterialRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/instructors")
public class InstructorController {

    @Autowired
    private MaterialRepository materialRepository;
    
    @Autowired
    private CourseRepository courseRepository;

    @PostMapping("/courses/{courseId}/materials")
    public Material uploadMaterial(@PathVariable Long courseId, @RequestBody Material material) {
        Course course = courseRepository.findById(courseId).orElseThrow();
        material.setCourse(course);
        return materialRepository.save(material);
    }

    @GetMapping("/courses/{courseId}/materials")
    public List<Material> getCourseMaterials(@PathVariable Long courseId) {
        return materialRepository.findByCourseCourseId(courseId);
    }
}
