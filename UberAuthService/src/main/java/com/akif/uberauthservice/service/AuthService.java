package com.akif.uberauthservice.service;

import com.akif.uberauthservice.dtos.PassengerDto;
import com.akif.uberauthservice.dtos.PassengerSignupRequestDto;
import com.akif.uberprojectentityservice.model.Passenger;
import com.akif.uberauthservice.repository.PassengerRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {
    private final PassengerRepository passengerRepository;
    private final PasswordEncoder passwordEncoder;

    public AuthService(PassengerRepository passengerRepository,PasswordEncoder passwordEncoder) {
        this.passengerRepository = passengerRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public PassengerDto signUpPassenger(PassengerSignupRequestDto passengerSignupRequestDto){
        Passenger passenger = Passenger.builder()
                .email(passengerSignupRequestDto.getEmail())
                .name(passengerSignupRequestDto.getName())
                .password(passwordEncoder.encode(passengerSignupRequestDto.getPassword()))
                .phoneNumber(passengerSignupRequestDto.getPhoneNumber())
                .build();
        Passenger newPassenger = passengerRepository.save(passenger);

        return PassengerDto.from(newPassenger);

    }
}
