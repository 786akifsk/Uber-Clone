package com.akif.uberauthservice.controller;

import com.akif.uberauthservice.dtos.AuthRequestDto;
import com.akif.uberauthservice.dtos.PassengerDto;
import com.akif.uberauthservice.dtos.PassengerSignupRequestDto;
import com.akif.uberauthservice.service.AuthService;
import com.akif.uberauthservice.service.JwtService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.AuthenticationException;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {

    @Value("${cookie.expiry}")
    private int cookieExpiry;

    private final AuthService authService;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;

    public AuthController(AuthService authService,AuthenticationManager authenticationManager,JwtService jwtService) {
        this.authService = authService;
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
    }

    @PostMapping("/passenger/signup")
    public ResponseEntity<PassengerDto> signUpPassenger(@RequestBody PassengerSignupRequestDto passengerSignupRequestDto){

        PassengerDto response = authService.signUpPassenger(passengerSignupRequestDto);

        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    @PostMapping("/passenger/signin")
    public ResponseEntity<?> signInPassenger(@RequestBody AuthRequestDto authRequestDto){

        try {
            Authentication authentication = authenticationManager.authenticate(new UsernamePasswordAuthenticationToken(authRequestDto.getEmail(),authRequestDto.getPassword()));

            String token = jwtService.createToken(
                    Map.of(),
                    authentication.getName()
            );

            ResponseCookie responseCookie = ResponseCookie
                    .from("JwtToken",token)
                    .httpOnly(true)
                    .secure(false)
                    .path("/")
                    .maxAge(cookieExpiry)
                    .build();

            return ResponseEntity.ok()
                    .header(HttpHeaders.SET_COOKIE,responseCookie.toString())
                    .body("Login Successfully");
        }catch (AuthenticationException exception){
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("Invalid email or password");
        }

    }

    @GetMapping("/validate")
    public ResponseEntity<?> validate(Authentication authentication) {

        return ResponseEntity.ok(
                "Authenticated successfully: " + authentication.getName()
        );
    }



}
