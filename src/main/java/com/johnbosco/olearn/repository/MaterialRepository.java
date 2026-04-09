package com.johnbosco.olearn.repository;
import com.johnbosco.olearn.model.Material;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface MaterialRepository extends JpaRepository<Material, Long> {
    List<Material> findByCourseCourseId(Long courseId);
}
