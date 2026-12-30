package com.akif.controller;

import com.akif.adapters.ReviewDtoToReviewAdapter;
import com.akif.dtos.FullReviewDto;
import com.akif.dtos.ReviewDto;
import com.akif.model.Review;
import com.akif.service.ReviewService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.List;

@RestController
@RequestMapping("api/v1/reviews")
public class ReviewController {

    private final ReviewService reviewService;

    private final ReviewDtoToReviewAdapter reviewDtoToReviewAdapter;

    public ReviewController(ReviewService reviewService, ReviewDtoToReviewAdapter reviewDtoToReviewAdapter) {
        this.reviewService = reviewService;
        this.reviewDtoToReviewAdapter = reviewDtoToReviewAdapter;
    }

    @PostMapping
    public ResponseEntity<?> addReview(@RequestBody ReviewDto request){
        Review incomingRequest = reviewDtoToReviewAdapter.convertDto(request);

        Review review = reviewService.addReview(incomingRequest);
        FullReviewDto response = FullReviewDto.builder()
                .id(review.getId())
                .content(review.getContent())
                .bookingId(review.getBooking().getId())
                .rating(review.getRating())
                .createdAt(review.getCreatedAt())
                .updatedAt(review.getUpdatedAt())
                .build();
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping
    public ResponseEntity<List<FullReviewDto>> getReview(){
        List<Review> reviews = reviewService.getReview();
        List<FullReviewDto> response = new ArrayList<>();
        for(Review review : reviews){
            FullReviewDto dto = FullReviewDto.builder()
                    .id(review.getId())
                    .content(review.getContent())
                    .bookingId(review.getBooking().getId())
                    .rating(review.getRating())
                    .createdAt(review.getCreatedAt())
                    .updatedAt(review.getUpdatedAt())
                    .build();
            response.add(dto);

        }

        return ResponseEntity.ok(response);
    }
}
