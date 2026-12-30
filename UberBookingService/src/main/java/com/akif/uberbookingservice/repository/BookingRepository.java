package com.akif.uberbookingservice.repository;

import com.akif.uberprojectentityservice.enums.BookingStatus;
import com.akif.uberprojectentityservice.model.Booking;
import com.akif.uberprojectentityservice.model.Driver;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

@Repository
public interface BookingRepository extends JpaRepository<Booking,Long> {

    @Modifying(clearAutomatically = true)
    @Transactional
    @Query("UPDATE Booking b set b.bookingStatus = :status,b.driver = :driver WHERE b.id = :id")
    void updateBookingStatusAndDriverById(@Param("id") Long id, @Param("status") BookingStatus status, @Param("driver")Driver driver);

    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query("update Booking b set b.bookingStatus = :bookingStatus,b.driver = :driver where b.id = :bookingId AND b.driver IS null AND b.bookingStatus = :currentBookingStatus")
    int assignDriverIfAvailable(@Param("bookingId") Long bookingId,@Param("driver") Driver driver,@Param("bookingStatus") BookingStatus bookingStatus,@Param("currentBookingStatus") BookingStatus currentBookingStatus);
}
