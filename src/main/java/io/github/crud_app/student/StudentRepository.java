package io.github.crud_app.student;

import org.springframework.data.jpa.repository.JpaRepository;

public interface StudentRepository extends JpaRepository<Student, Long> {
    boolean existsByStudentCodeIgnoreCase(String studentCode);
    boolean existsByEmailIgnoreCase(String email);
    boolean existsByStudentCodeIgnoreCaseAndIdNot(String studentCode, Long id);
    boolean existsByEmailIgnoreCaseAndIdNot(String email, Long id);
}
