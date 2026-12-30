package com.akif.uberbookingservice.controller;

import com.akif.uberbookingservice.dtos.*;
import com.akif.uberbookingservice.service.BookingService;
import com.akif.uberprojectentityservice.model.Booking;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/booking")
public class BookingController {

    private final BookingService bookingService;

    public BookingController(BookingService bookingService) {
        this.bookingService = bookingService;
    }

    @PostMapping
    public ResponseEntity<CreateBookingResponseDto> createBooking(@RequestBody CreateBookingDto createBookingDto){

        return new ResponseEntity<>(bookingService.createBooking(createBookingDto), HttpStatus.CREATED);
    }

    @PatchMapping("{bookingId}")
    public ResponseEntity<UpdateBookingResponseDto> updateBooking(@RequestBody UpdateBookingRequestDto updateBookingRequestDto, @PathVariable Long bookingId){
        return new ResponseEntity<>(bookingService.updateBooking(updateBookingRequestDto,bookingId), HttpStatus.OK);
    }

    @PostMapping("{bookingId}/accept")
    public ResponseEntity<?> acceptRide(@PathVariable Long bookingId, @RequestBody AcceptRideRequestDto requestDto){
        boolean accepted = bookingService.acceptRide(bookingId,requestDto.getDriverId());

        if(accepted){
            return ResponseEntity.ok("Ride successfully assigned to driver.");
        }

        return ResponseEntity.status(HttpStatus.CONFLICT)
                .body("Sorry, this ride has already been accepted.");
    }


}
