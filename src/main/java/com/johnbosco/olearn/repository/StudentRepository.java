package com.johnbosco.olearn.repository;
import com.johnbosco.olearn.model.Student;
import org.springframework.data.jpa.repository.JpaRepository;

public interface StudentRepository extends JpaRepository<Student, Long> {}
