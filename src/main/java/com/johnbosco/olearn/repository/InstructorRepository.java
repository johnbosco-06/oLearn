package com.johnbosco.olearn.repository;
import com.johnbosco.olearn.model.Instructor;
import org.springframework.data.jpa.repository.JpaRepository;

public interface InstructorRepository extends JpaRepository<Instructor, Long> {}
