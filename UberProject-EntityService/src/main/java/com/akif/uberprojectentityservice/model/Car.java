package com.akif.uberprojectentityservice.model;

import com.akif.uberprojectentityservice.enums.CarType;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Car extends BaseModel {

    @Column(nullable = false,unique = true)
    private String plateNumber;

    private String brand;

    private String model;

    @Enumerated(EnumType.STRING)
    private CarType carType;

    @ManyToOne
    private Color color;

    @OneToOne
    private Driver driver;
}
