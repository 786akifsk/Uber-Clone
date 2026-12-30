package com.akif.ubersocketservice.dtos;

import lombok.*;

@Getter
@Setter
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class RideResponseDto {
    private String response;
    private Long bookingId;
}
