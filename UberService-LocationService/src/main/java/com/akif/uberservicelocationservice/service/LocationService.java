package com.akif.uberservicelocationservice.service;


import com.akif.uberservicelocationservice.dtos.DriverLocationDto;

import java.util.List;

public interface LocationService {

    Boolean saveDriverLocation(String driverId, Double longitude,Double latitude);

    List<DriverLocationDto> getNearbyDrivers(Double longitude,Double latitude);

}
