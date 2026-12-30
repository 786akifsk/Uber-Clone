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
public class UpdateBookingRequestDto {

    private BookingStatus bookingStatus;
    private Optional<Long> driverId;
}
