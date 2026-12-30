package com.akif.ubersocketservice.dtos;

import lombok.*;

@Getter
@Setter
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class RideAcceptanceResultDto {
    private Long bookingId;

    private String status;

    private String message;
}
