package io.github.crud_app.student;

import java.time.LocalDateTime;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;

@Entity
@Table(name = "students")
public class Student {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "student_code", nullable = false, unique = true, length = 30)
    private String studentCode;

    @Column(name = "full_name", nullable = false, length = 120)
    private String fullName;

    @Column(nullable = false, unique = true, length = 150)
    private String email;

    @Column(nullable = false, length = 20)
    private String gender;

    @Column(nullable = false, length = 100)
    private String major;

    @Column(name = "year_level", nullable = false)
    private Integer yearLevel;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    protected Student() {
    }

    public Student(String studentCode, String fullName, String email, String gender, String major, Integer yearLevel) {
        this.studentCode = studentCode;
        this.fullName = fullName;
        this.email = email;
        this.gender = gender;
        this.major = major;
        this.yearLevel = yearLevel;
    }

    @PrePersist
    void onCreate() {
        LocalDateTime now = LocalDateTime.now();
        createdAt = now;
        updatedAt = now;
    }

    @PreUpdate
    void onUpdate() {
        updatedAt = LocalDateTime.now();
    }

    public void update(String studentCode, String fullName, String email, String gender, String major, Integer yearLevel) {
        this.studentCode = studentCode;
        this.fullName = fullName;
        this.email = email;
        this.gender = gender;
        this.major = major;
        this.yearLevel = yearLevel;
    }

    public Long getId() { return id; }
    public String getStudentCode() { return studentCode; }
    public String getFullName() { return fullName; }
    public String getEmail() { return email; }
    public String getGender() { return gender; }
    public String getMajor() { return major; }
    public Integer getYearLevel() { return yearLevel; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
}
