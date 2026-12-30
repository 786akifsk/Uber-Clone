package com.akif.uberbookingservice.apis;

import com.akif.uberbookingservice.dtos.DriverLocationDto;
import com.akif.uberbookingservice.dtos.NearbyDriverRequestDto;
import com.akif.uberbookingservice.dtos.RideRequestDto;
import retrofit2.Call;
import retrofit2.http.Body;
import retrofit2.http.POST;


public interface SocketServiceApi {
    @POST("api/socket/newride")
    Call<String> raiseRideRequest(@Body RideRequestDto request);
}
