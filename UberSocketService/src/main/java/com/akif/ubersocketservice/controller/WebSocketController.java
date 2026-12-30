package com.akif.ubersocketservice.controller;

import com.akif.ubersocketservice.dtos.WebSocketRequest;
import com.akif.ubersocketservice.dtos.WebSocketResponse;
import org.springframework.messaging.converter.SimpleMessageConverter;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.SendTo;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Controller;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeFormatterBuilder;

@Controller
public class WebSocketController {

    private final SimpMessagingTemplate messagingTemplate;


    public WebSocketController(SimpMessagingTemplate messagingTemplate) {
        this.messagingTemplate = messagingTemplate;
    }

    @MessageMapping("/ping")
    @SendTo("/topic/ping")
    public WebSocketResponse pingCheck(WebSocketRequest message){
        return new WebSocketResponse("PONG");
    }

    @Scheduled(fixedDelay = 5000)
    public void scheduledMessage(){

        DateTimeFormatter formatter = new DateTimeFormatterBuilder()
                .appendPattern("dd-MM-yyyy hh:mm:ss a")
                .toFormatter();

        String formattedTime = LocalDateTime.now().format(formatter);

        messagingTemplate.convertAndSend("/topic/scheduled","Schedule time "+ formattedTime);
    }
}
