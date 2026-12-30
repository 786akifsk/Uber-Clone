package com.akif.ubersocketservice;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.persistence.autoconfigure.EntityScan;

@SpringBootApplication
@EntityScan(basePackages = {
        "com.akif.uberprojectentityservice.model"
})
public class UberSocketServiceApplication {

    public static void main(String[] args) {
        SpringApplication.run(UberSocketServiceApplication.class, args);
    }

}
