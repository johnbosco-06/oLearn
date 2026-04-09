package com.johnbosco.olearn.repository;
import com.johnbosco.olearn.model.Course;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CourseRepository extends JpaRepository<Course, Long> {}
