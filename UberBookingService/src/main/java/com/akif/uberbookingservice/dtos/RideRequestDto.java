package com.akif.uberbookingservice.dtos;


import com.akif.uberprojectentityservice.model.ExactLocation;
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
