package com.steve.budget.service;

import com.steve.budget.dto.AuthResponse;
import com.steve.budget.dto.LoginRequest;
import com.steve.budget.dto.RegisterRequest;
import com.steve.budget.model.User;
import com.steve.budget.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
public class AuthService {

    private final UserRepository userRepository;

    @Autowired
    public AuthService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    public AuthResponse register(RegisterRequest req) {

        if (!req.getPassword().equals(req.getConfirmPassword())) {
            return new AuthResponse(false, "Passwords do not match");
        }

        if (req.getPassword().length() < 6) {
            return new AuthResponse(false, "Password must be at least 6 characters");
        }

        if (userRepository.existsByUsername(req.getUsername())) {
            return new AuthResponse(false, "Username already taken");
        }

        if (userRepository.existsByEmail(req.getEmail())) {
            return new AuthResponse(false, "Email already registered");
        }

        User newUser = new User(
                req.getUsername(),
                req.getEmail(),
                req.getPassword(),
                req.getFirstName(),
                req.getLastName());

        User saved = userRepository.save(newUser);

        return new AuthResponse(
                true,
                "Registration successful",
                saved.getId(),
                saved.getUsername(),
                saved.getEmail(),
                saved.getFirstName(),
                saved.getLastName());
    }

    public AuthResponse login(LoginRequest req) {

        Optional<User> userOpt = userRepository.findByUsername(req.getUsername());

        if (userOpt.isEmpty()) {
            return new AuthResponse(false, "Username or password incorrect");
        }

        User user = userOpt.get();

        if (!user.getPassword().equals(req.getPassword())) {
            return new AuthResponse(false, "Username or password incorrect");
        }

        return new AuthResponse(
                true,
                "Login successful",
                user.getId(),
                user.getUsername(),
                user.getEmail(),
                user.getFirstName(),
                user.getLastName());
    }
}