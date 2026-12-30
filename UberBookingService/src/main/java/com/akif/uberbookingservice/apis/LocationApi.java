package com.akif.uberbookingservice.apis;

import com.akif.uberbookingservice.dtos.DriverLocationDto;
import com.akif.uberbookingservice.dtos.NearbyDriverRequestDto;
import retrofit2.Call;
import retrofit2.http.Body;
import retrofit2.http.POST;

import java.util.List;

public interface LocationApi {
    @POST("api/location/nearby/drivers")
    Call<List<DriverLocationDto>> findNearByDriver(@Body NearbyDriverRequestDto request);
}
