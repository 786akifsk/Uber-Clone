package com.akif.uberbookingservice.service;

import com.akif.uberbookingservice.apis.LocationApi;
import com.akif.uberbookingservice.apis.SocketServiceApi;
import com.akif.uberbookingservice.dtos.*;
import com.akif.uberbookingservice.repository.BookingRepository;
import com.akif.uberbookingservice.repository.DriverRepository;
import com.akif.uberbookingservice.repository.PassengerRepository;
import com.akif.uberprojectentityservice.enums.BookingStatus;
import com.akif.uberprojectentityservice.model.Booking;
import com.akif.uberprojectentityservice.model.Driver;
import com.akif.uberprojectentityservice.model.Passenger;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
//import org.springframework.core.ParameterizedTypeReference;
//import org.springframework.http.MediaType;
//import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestClient;
import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;


import java.util.List;
import java.util.Optional;

@Service
public class BookingServiceImpl implements BookingService{

    private final BookingRepository bookingRepository;
    private final PassengerRepository passengerRepository;
    private final LocationApi locationApi;
    private final SocketServiceApi socketServiceApi;
//    private final RestClient restClient;
//    private static final String LOCATION_SERVICE = "http://localhost:8083";
    private static final Logger log = LoggerFactory.getLogger(BookingServiceImpl.class);
    private final DriverRepository driverRepository;

    public BookingServiceImpl(BookingRepository bookingRepository,
                              PassengerRepository passengerRepository,
                              LocationApi locationApi,
//                              RestClient restClient,
                              SocketServiceApi socketServiceApi,
                              DriverRepository driverRepository) {
        this.bookingRepository = bookingRepository;
        this.passengerRepository = passengerRepository;
        this.locationApi = locationApi;
//        this.restClient = restClient;
        this.socketServiceApi = socketServiceApi;
        this.driverRepository = driverRepository;
    }

    @Override
    public CreateBookingResponseDto createBooking(CreateBookingDto bookingDetails) {

        Optional<Passenger> passenger = passengerRepository.findById(bookingDetails.getPassengerId());


        Booking booking = Booking.builder()
                .bookingStatus(BookingStatus.ASSIGNING_DRIVER)
                .startLocation(bookingDetails.getStartLocation())
                .endLocation(bookingDetails.getEndLocation())
                .passenger(passenger.get())
                .build();
        Booking newBooking = bookingRepository.save(booking);

        NearbyDriverRequestDto request = NearbyDriverRequestDto.builder()
                .longitude(bookingDetails.getStartLocation().getLongitude())
                .latitude(bookingDetails.getStartLocation().getLatitude())
                .build();

        processNearByDriverAsync(request,bookingDetails.getPassengerId(),newBooking.getId());

//        ResponseEntity<List<DriverLocationDto>> response = restClient.post()
//                .uri(LOCATION_SERVICE + "/api/location/nearby/drivers")
//                .contentType(MediaType.APPLICATION_JSON)
//                .body(request)
//                .retrieve()
//                .toEntity(new ParameterizedTypeReference<List<DriverLocationDto>>() {});
//
//        if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
//
//            List<DriverLocationDto> driverLocations = response.getBody();
//
//            driverLocations.forEach(driverLocationDto -> {
//                System.out.println(
//                        driverLocationDto.getDriverId() +
//                                " lat: " + driverLocationDto.getLatitude()
//                );
//            });
//        }

        return CreateBookingResponseDto.builder()
                .bookingId(newBooking.getId())
                .bookingStatus(newBooking.getBookingStatus().toString())
                .driver(Optional.ofNullable(newBooking.getDriver()))
                .build();
    }

    @Override
    public UpdateBookingResponseDto updateBooking(UpdateBookingRequestDto updateBookingRequestDto, Long bookingId) {

        Optional<Driver> driver = driverRepository.findById(updateBookingRequestDto.getDriverId().get());

        bookingRepository.updateBookingStatusAndDriverById(bookingId,updateBookingRequestDto.getBookingStatus(),driver.get());

        Optional<Booking> booking = bookingRepository.findById(bookingId);
        return UpdateBookingResponseDto.builder()
                .bookingId(bookingId)
                .bookingStatus(booking.get().getBookingStatus())
                .driver(Optional.ofNullable(booking.get().getDriver()))
                .build();
    }

    @Override
    @Transactional
    public boolean acceptRide(Long bookingId, Long driverId) {

        Driver driver = driverRepository.findById(driverId).orElseThrow(() -> new RuntimeException("Driver not found"));

        int updatedRows = bookingRepository
                .assignDriverIfAvailable(
                        bookingId,
                        driver,
                        BookingStatus.SCHEDULED,
                        BookingStatus.ASSIGNING_DRIVER
                );
        return updatedRows == 1;
    }

    private void processNearByDriverAsync(NearbyDriverRequestDto request,Long passengerId,Long bookingId){
        Call<List<DriverLocationDto>> call = locationApi.findNearByDriver(request);

        call.enqueue(new Callback<List<DriverLocationDto>>() {
            @Override
            public void onResponse(Call<List<DriverLocationDto>> call, Response<List<DriverLocationDto>> response) {
                if(response.isSuccessful() && response.body() != null){
                    List<DriverLocationDto> driverLocations = response.body();
                    log.info("Nearby drivers fetched successfully");
                    log.info("Number of nearby drivers: {}", driverLocations.size());
                    riseRideRequestAsync(RideRequestDto.builder()
                            .passengerId(passengerId)
                            .bookingId(bookingId)
                            .build());
                }else {
                    log.warn("Location service returned status: {}",
                            response.code());
                }
            }

            @Override
            public void onFailure(Call<List<DriverLocationDto>> call, Throwable throwable) {
                log.error("Error occurred", throwable);
            }
        });
    }

    private void riseRideRequestAsync(RideRequestDto rideRequestDto) {

        Call<String> call = socketServiceApi.raiseRideRequest(rideRequestDto);

        call.enqueue(new Callback<String>() {

            @Override
            public void onResponse(Call<String> call, Response<String> response) {
                if (response.isSuccessful() && response.body() != null) {
                    String result = response.body();
                    log.info("Socket service response: {}", result);
                } else {
                    log.error("Ride request failed: {}", response.message());
                }
            }

            @Override
            public void onFailure(Call<String> call, Throwable throwable) {
                log.error("Failed to send ride request to SocketService", throwable);
            }
        });
    }

}
