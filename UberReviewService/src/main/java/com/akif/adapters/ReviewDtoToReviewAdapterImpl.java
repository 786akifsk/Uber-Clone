package com.akif.adapters;

import com.akif.dtos.ReviewDto;
import com.akif.model.Booking;
import com.akif.model.Review;
import com.akif.repository.BookingRepository;
import org.springframework.stereotype.Component;

@Component
public class ReviewDtoToReviewAdapterImpl implements ReviewDtoToReviewAdapter{

    private final BookingRepository bookingRepository;

    public ReviewDtoToReviewAdapterImpl(BookingRepository bookingRepository) {
        this.bookingRepository = bookingRepository;
    }

    @Override
    public Review convertDto(ReviewDto reviewDto) {
        Booking booking = bookingRepository.findById(reviewDto.getBookingId())
                .orElseThrow(() -> new RuntimeException("Booking not found"));

        return Review.builder()
                .content(reviewDto.getContent())
                .rating(reviewDto.getRating())
                .booking(booking)
                .build();

    }
}
