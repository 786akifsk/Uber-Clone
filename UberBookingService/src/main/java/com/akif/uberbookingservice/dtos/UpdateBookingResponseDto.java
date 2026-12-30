package com.akif.uberbookingservice.dtos;

import com.akif.uberprojectentityservice.enums.BookingStatus;
import com.akif.uberprojectentityservice.model.Driver;
import lombok.*;

import java.util.Optional;

@Getter
@Setter
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class UpdateBookingResponseDto {
    private Long bookingId;
    private BookingStatus bookingStatus;
    private Optional<Driver> driver;
}
