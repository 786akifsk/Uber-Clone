package com.akif.ubersocketservice.controller;

import com.akif.uberprojectentityservice.enums.BookingStatus;
import com.akif.ubersocketservice.dtos.*;
import lombok.extern.slf4j.Slf4j;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.messaging.handler.annotation.DestinationVariable;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestClient;


@Slf4j
@RestController
@RequestMapping("/api/socket")
public class DriverRequestController {
    private final SimpMessagingTemplate messagingTemplate;
    private final RestClient restClient;
    private static final String BOOKING_SERVICE = "http://localhost:8085";


    public DriverRequestController(SimpMessagingTemplate messagingTemplate, RestClient restClient) {
        this.messagingTemplate = messagingTemplate;
        this.restClient = restClient;
    }

    @PostMapping("/newride")
    public ResponseEntity<String> riseRideRequest(@RequestBody RideRequestDto requestDto){
        sendDriverNewRequest(requestDto);
        return new ResponseEntity<>("\"Ride request sent successfully\"", HttpStatus.OK);
    }

    public void sendDriverNewRequest(RideRequestDto requestDto){
        messagingTemplate.convertAndSend("/topic/rideRequest",requestDto);
    }


    @MessageMapping("/rideResponse/{driverId}")
    public void rideResponseHandler(
            @DestinationVariable Long driverId,
            RideResponseDto rideResponseDto) {

        System.out.println(rideResponseDto.getResponse() + " " + driverId);

        // Only update booking when the driver accepts
        if ("ACCEPT".equals(rideResponseDto.getResponse())) {

            Boolean accepted = acceptRide(driverId,rideResponseDto.getBookingId());

            if(accepted){

                log.info("Congratulations! You have successfully accepted this ride.");
                messagingTemplate.convertAndSend( "/topic/driver/" + driverId + "/ride-result",
                        RideAcceptanceResultDto.builder()
                                .bookingId(rideResponseDto.getBookingId())
                                .status("ACCEPTED")
                                .message("Congratulations! You have successfully accepted this ride.")
                                .build());
            }else {


                log.info("Sorry! Another driver has already accepted this ride.");
                messagingTemplate.convertAndSend(
                        "/topic/driver/" + driverId + "/ride-result",

                        RideAcceptanceResultDto.builder()
                                .bookingId(rideResponseDto.getBookingId())
                                .status("ALREADY_ASSIGNED")
                                .message("Sorry! Another driver has already accepted this ride.")
                                .build());
            }

        } else if ("REJECT".equals(rideResponseDto.getResponse())) {

            System.out.println("Driver rejected the ride");
            System.out.println("Driver ID: " + driverId);
            System.out.println("Booking ID: " + rideResponseDto.getBookingId());
        }
    }

    private Boolean acceptRide(Long driverId, Long bookingId){
        try {
            AcceptRideRequestDto requestDto = AcceptRideRequestDto.builder()
                    .driverId(driverId)
                    .build();

            restClient.post()
                    .uri(BOOKING_SERVICE + "/api/v1/booking/{bookingId}/accept",bookingId)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(requestDto)
                    .retrieve()
                    .toBodilessEntity();
            return true;
        }catch (HttpClientErrorException.Conflict exception){
            return false;
        }
    }
}
