package com.akif.uberbookingservice.dtos;

import lombok.*;

@Getter
@Setter
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class NearbyDriverRequestDto {
    private Double latitude;
    private Double longitude;
}
