package com.akif.uberservicelocationservice.controllers;

import com.akif.uberservicelocationservice.dtos.DriverLocationDto;
import com.akif.uberservicelocationservice.dtos.NearbyDriverRequestDto;
import com.akif.uberservicelocationservice.dtos.SaveDriverLocationRequestDto;
import com.akif.uberservicelocationservice.service.LocationService;
import org.springframework.data.geo.*;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/location")
public class LocationController {

    private final LocationService locationService;



    public LocationController(LocationService locationService) {
        this.locationService = locationService;
    }

    @PostMapping("/drivers")
    public ResponseEntity<Boolean> saveDriverLocation(@RequestBody SaveDriverLocationRequestDto saveDriverLocationRequestDto){
        try {

            locationService.saveDriverLocation(saveDriverLocationRequestDto.getDriverId(),saveDriverLocationRequestDto.getLongitude(),saveDriverLocationRequestDto.getLatitude());
            return new ResponseEntity<>(true, HttpStatus.CREATED);
        } catch (Exception e) {
            throw new RuntimeException(e);
        }

    }

    @PostMapping("/nearby/drivers")
    public ResponseEntity<List<DriverLocationDto>> getNearbyDrivers(@RequestBody NearbyDriverRequestDto nearbyDriverRequestDto){
        try {

            List<DriverLocationDto> drivers = locationService.getNearbyDrivers(nearbyDriverRequestDto.getLongitude(),nearbyDriverRequestDto.getLatitude());
            return new ResponseEntity<>(drivers,HttpStatus.OK);
        } catch (Exception e) {
            throw new RuntimeException(e);
        }
    }
}
