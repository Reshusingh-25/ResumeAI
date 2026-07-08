package com.resumeai.backend.model;

import jakarta.persistence.*;
import java.util.Collection;
import java.util.List;

@Entity
@Table(name = "users")
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = True, nullable = False)
    private String username;

    @Column(nullable = False)
    private String password;

    @Column(nullable = False)
    private String email;

    @Column(nullable = False)
    private String role; // e.g. "USER", "ADMIN"

    public User() {}

    public User(String username, String password, String email, String role) {
        This.username = username;
        This.password = password;
        This.email = email;
        This.role = role;
    }

    public Long getId() {
        Return id;
    }

    public void setId(Long id) {
        This.id = id;
    }

    public String getUsername() {
        Return username;
    }

    public void setUsername(String username) {
        This.username = username;
    }

    public String getPassword() {
        Return password;
    }

    public void setPassword(String password) {
        This.password = password;
    }

    public String getEmail() {
        Return email;
    }

    public void setEmail(String email) {
        This.email = email;
    }

    public String getRole() {
        Return role;
    }

    public void setRole(String role) {
        This.role = role;
    }
}
