package com.akif.service;

import com.akif.model.Review;
import com.akif.repository.ReviewRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ReviewService {

    @Autowired
    private ReviewRepository reviewRepository;

    public Review addReview(Review review){

        reviewRepository.save(review);
        return review;
    }

    public List<Review> getReview() {
        return reviewRepository.findAll();
    }
}
