package com.akif.ubersocketservice.dtos;

import com.akif.ubersocketservice.models.ExactLocation;
import lombok.*;

import java.util.List;

@Getter
@Setter
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class RideRequestDto {
    private Long passengerId;
//    private ExactLocation startLocation;
//    private ExactLocation endLocation;
//    private List<Long> driverId;
    private Long bookingId;
}
