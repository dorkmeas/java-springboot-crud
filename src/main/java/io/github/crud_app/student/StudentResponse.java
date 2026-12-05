package io.github.crud_app.student;

import java.time.LocalDateTime;

public record StudentResponse(
        Long id,
        String studentCode,
        String fullName,
        String email,
        String gender,
        String major,
        Integer yearLevel,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {
    static StudentResponse from(Student student) {
        return new StudentResponse(
                student.getId(), student.getStudentCode(), student.getFullName(),
                student.getEmail(), student.getGender(), student.getMajor(),
                student.getYearLevel(), student.getCreatedAt(), student.getUpdatedAt()
        );
    }
}
