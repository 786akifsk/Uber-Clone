package com.akif.uberauthservice.service;


import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.util.Date;
import java.util.HashMap;
import java.util.Map;

@Service
public class JwtService{

    private final long expiry;

    private final SecretKey key;

    public JwtService(@Value("${jwt.expiry}") long expiry,@Value("${jwt.secret}") String secret) {
        this.expiry = expiry;
        this.key = Keys.hmacShaKeyFor(Decoders.BASE64.decode(secret));
    }

    public String createToken(Map<String,Object> payload, String userName){
        Date now = new Date();
        Date expiryDate = new Date(now.getTime() + expiry * 1000L);

        return Jwts.builder()
                .claims(payload)
                .issuedAt(now)
                .expiration(expiryDate)
                .subject(userName)
                .signWith(key)
                .compact();
    }

    public Claims extractAllClaims(String token){
        return Jwts.parser()
                .verifyWith(key)
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }

    public String extractUsername(String token){
        return extractAllClaims(token).getSubject();
    }

    public Boolean isTokenValid(String token,String userName){
        try{
            String extractUserName = extractUsername(token);

            return extractUserName.equals(userName);
        }catch (JwtException | IllegalArgumentException exception){
            return false;
        }
    }

}
