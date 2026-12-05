package io.github.crud_app.student;

import java.util.List;

import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class StudentService {

    private final StudentRepository repository;

    public StudentService(StudentRepository repository) {
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public List<StudentResponse> findAll() {
        return repository.findAll(Sort.by(Sort.Direction.DESC, "id"))
                .stream().map(StudentResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public StudentResponse findById(Long id) {
        return StudentResponse.from(getStudent(id));
    }

    public StudentResponse create(StudentRequest request) {
        ensureUnique(request, null);
        Student student = new Student(
                request.studentCode().trim(), request.fullName().trim(), request.email().trim().toLowerCase(),
                request.gender(), request.major().trim(), request.yearLevel()
        );
        return StudentResponse.from(repository.save(student));
    }

    public StudentResponse update(Long id, StudentRequest request) {
        Student student = getStudent(id);
        ensureUnique(request, id);
        student.update(
                request.studentCode().trim(), request.fullName().trim(), request.email().trim().toLowerCase(),
                request.gender(), request.major().trim(), request.yearLevel()
        );
        return StudentResponse.from(repository.save(student));
    }

    public void delete(Long id) {
        repository.delete(getStudent(id));
    }

    private Student getStudent(Long id) {
        return repository.findById(id).orElseThrow(() -> new StudentNotFoundException(id));
    }

    private void ensureUnique(StudentRequest request, Long currentId) {
        boolean duplicateCode = currentId == null
                ? repository.existsByStudentCodeIgnoreCase(request.studentCode().trim())
                : repository.existsByStudentCodeIgnoreCaseAndIdNot(request.studentCode().trim(), currentId);
        if (duplicateCode) throw new DuplicateStudentException("student code");

        boolean duplicateEmail = currentId == null
                ? repository.existsByEmailIgnoreCase(request.email().trim())
                : repository.existsByEmailIgnoreCaseAndIdNot(request.email().trim(), currentId);
        if (duplicateEmail) throw new DuplicateStudentException("email");
    }
}
