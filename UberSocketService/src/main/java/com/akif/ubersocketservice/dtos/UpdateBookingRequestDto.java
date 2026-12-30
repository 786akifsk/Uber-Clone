package com.akif.ubersocketservice.dtos;


import com.akif.uberprojectentityservice.enums.BookingStatus;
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
