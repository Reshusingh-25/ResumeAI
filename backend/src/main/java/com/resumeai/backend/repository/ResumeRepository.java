package com.resumeai.backend.repository;

import com.resumeai.backend.model.Resume;
import com.resumeai.backend.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface ResumeRepository extends JpaRepository<Resume, Long> {
    List<Resume> findByUserOrderByUploadDateDesc(User user);
    Optional<Resume> findFirstByUserOrderByUploadDateDesc(User user);
}
