package com.akif.dtos;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class ReviewDto {

    private String content;;
    private Double rating;;
    private Long bookingId;

}