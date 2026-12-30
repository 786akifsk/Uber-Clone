package com.akif.adapters;

import com.akif.dtos.ReviewDto;
import com.akif.model.Review;

public interface ReviewDtoToReviewAdapter {

    Review convertDto(ReviewDto reviewDto);
}
