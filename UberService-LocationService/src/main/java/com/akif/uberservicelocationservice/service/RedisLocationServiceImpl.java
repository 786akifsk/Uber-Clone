package com.akif.uberservicelocationservice.service;

import com.akif.uberservicelocationservice.dtos.DriverLocationDto;
import org.springframework.data.geo.*;
import org.springframework.data.redis.connection.RedisGeoCommands;
import org.springframework.data.redis.core.GeoOperations;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
public class RedisLocationServiceImpl implements LocationService{

    private static final String DRIVER_GEO_OPS_KEY = "drivers";
    private static final Double SEARCH_RADIUS = 0.5;

    private final StringRedisTemplate redisTemplate;



    public RedisLocationServiceImpl(StringRedisTemplate redisTemplate) {
        this.redisTemplate = redisTemplate;
    }

    @Override
    public Boolean saveDriverLocation(String driverId, Double longitude, Double latitude) {
        GeoOperations<String,String> geoOps = redisTemplate.opsForGeo();
        geoOps.add(DRIVER_GEO_OPS_KEY,new RedisGeoCommands.GeoLocation<>(driverId,new Point(
                longitude,
                latitude
        )));

        return true;
    }

    @Override
    public List<DriverLocationDto> getNearbyDrivers(Double longitude, Double latitude) {
        GeoOperations<String,String> geoOps = redisTemplate.opsForGeo();

        Distance radius = new Distance(SEARCH_RADIUS, Metrics.KILOMETERS);

        Circle within = new Circle(new Point(
                longitude,
                latitude),radius);

        GeoResults<RedisGeoCommands.GeoLocation<String>> results = geoOps.radius(DRIVER_GEO_OPS_KEY,within);
        List<DriverLocationDto> drivers = new ArrayList<>();

        for (GeoResult<RedisGeoCommands.GeoLocation<String>> result : results) {

            Point point = geoOps.position(
                    DRIVER_GEO_OPS_KEY,
                    result.getContent().getName()
            ).getFirst();

            DriverLocationDto driverLocation = DriverLocationDto.builder()
                    .driverId(result.getContent().getName())
                    .longitude(point.getX())
                    .latitude(point.getY())
                    .build();

            drivers.add(driverLocation);
        }

        return drivers;
    }
}
