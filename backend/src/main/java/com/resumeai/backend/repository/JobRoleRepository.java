package com.resumeai.backend.repository;

import com.resumeai.backend.model.JobRole;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface JobRoleRepository extends JpaRepository<JobRole, Long> {
    Optional<JobRole> findByRoleName(String roleName);
}
