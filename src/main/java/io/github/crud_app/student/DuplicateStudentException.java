package io.github.crud_app.student;

public class DuplicateStudentException extends RuntimeException {
    public DuplicateStudentException(String field) {
        super("A student with this " + field + " already exists.");
    }
}
