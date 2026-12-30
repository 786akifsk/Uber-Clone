package com.akif.uberbookingservice.service;

import com.akif.uberbookingservice.dtos.*;


public interface BookingService {

    CreateBookingResponseDto createBooking(CreateBookingDto bookingDetails);
    UpdateBookingResponseDto updateBooking(UpdateBookingRequestDto updateBookingRequestDto,Long bookingId);

    boolean acceptRide(Long bookingId, Long driverId);
}
