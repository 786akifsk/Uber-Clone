package com.akif.uberauthservice.service;

import com.akif.uberauthservice.helper.AuthPassengerDetails;
import com.akif.uberprojectentityservice.model.Passenger;
import com.akif.uberauthservice.repository.PassengerRepository;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
public class MyUserDetailsService implements UserDetailsService {

    private final PassengerRepository passengerRepository;

    public MyUserDetailsService(PassengerRepository passengerRepository) {
        this.passengerRepository = passengerRepository;
    }

    @Override
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {

        Optional<Passenger> passenger = passengerRepository.findPassengerByEmail(username);
        if(passenger.isPresent()){
            return new AuthPassengerDetails(passenger.get());
        }else {
            throw new UsernameNotFoundException("Can't find the Passenger by the given Email.");
        }

    }
}
