# Correcciones para el Backend - Refresh Token

## 1. JWTDetailsService.java - Separar tiempos de expiración

```java
package com.agendalo.services.auth;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.ExpiredJwtException;
import io.jsonwebtoken.Jwts;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.util.Base64;
import java.util.Date;
import java.util.HashMap;
import java.util.function.Function;

@Component
public class JWTDetailsService {

    private final SecretKey secretKey;

    // Access token: 24 horas (86400000 ms)
    private static final long ACCESS_TOKEN_EXPIRATION_TIME = 86400000; // 24 horas
    
    // Refresh token: 7 días (604800000 ms)
    private static final long REFRESH_TOKEN_EXPIRATION_TIME = 604800000; // 7 días

    public JWTDetailsService() {
        String secreteString = "843567893696976453275974432697R634976R738467TR678T34865R6834R8763T478378637664538745673865783678548735687R3";
        byte[] keyBytes = Base64.getDecoder().decode(secreteString.getBytes(StandardCharsets.UTF_8));
        this.secretKey = new SecretKeySpec(keyBytes, "HmacSHA256");
    }

    public String generateToken(UserDetails userDetails){
        return Jwts.builder()
                .subject(userDetails.getUsername())
                .issuedAt(new Date(System.currentTimeMillis()))
                .expiration(new Date(System.currentTimeMillis() + ACCESS_TOKEN_EXPIRATION_TIME))
                .signWith(secretKey)
                .compact();
    }

    public String generateRefreshToken(HashMap<String, Object> claims, UserDetails userDetails){
        return Jwts.builder()
                .claims(claims)
                .subject(userDetails.getUsername())
                .issuedAt(new Date(System.currentTimeMillis()))
                .expiration(new Date(System.currentTimeMillis() + REFRESH_TOKEN_EXPIRATION_TIME))
                .signWith(secretKey)
                .compact();
    }

    public String extractUsernameFromToken(String token) {
        return extractClaims(token, Claims::getSubject);
    }

    // Método que permite extraer claims incluso si el token está expirado
    // Útil para refresh tokens que pueden estar expirados pero aún válidos para refresh
    public String extractUsernameFromTokenEvenIfExpired(String token) {
        try {
            return extractClaims(token, Claims::getSubject);
        } catch (ExpiredJwtException e) {
            // Si está expirado, aún podemos extraer el username del token
            return e.getClaims().getSubject();
        }
    }

    private <T> T extractClaims(String token, Function<Claims, T> claimsTFunction){
        return claimsTFunction.apply(Jwts.parser().verifyWith(secretKey).build().parseSignedClaims(token).getPayload());
    }

    public boolean isTokenValid(String token, UserDetails userDetails){
        final String username = extractUsernameFromToken(token);
        return (username.equals(userDetails.getUsername()) && !isTokenExpired(token));
    }

    // Nuevo método: Valida refresh token SIN verificar expiración
    // Solo verifica formato, firma y que pertenezca al usuario
    public boolean isRefreshTokenValid(String token, UserDetails userDetails){
        try {
            final String username = extractUsernameFromTokenEvenIfExpired(token);
            return username.equals(userDetails.getUsername());
        } catch (Exception e) {
            // Si hay algún error de formato o firma, el token no es válido
            return false;
        }
    }

    public boolean isTokenExpired(String token) {
        try {
            return extractClaims(token, Claims::getExpiration).before(new Date());
        } catch (ExpiredJwtException e) {
            return true;
        }
    }
}
```

## 2. UserService.java - Modificar refreshToken para usar validación sin expiración

```java
public UserResponse refreshToken(UserRequest refreshTokenRequest) {
    log.info("Iniciando refresh de token");

    try {
        // Extraer email del token (incluso si está expirado)
        String email;
        try {
            email = jwtDetailsService.extractUsernameFromToken(refreshTokenRequest.getToken());
        } catch (Exception e) {
            // Si falla la extracción normal, intentar extraer incluso si está expirado
            email = jwtDetailsService.extractUsernameFromTokenEvenIfExpired(refreshTokenRequest.getToken());
        }
        log.debug("Email extraído del token: {}", email);

        // Buscar usuario
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> {
                    log.warn("Intento de refresh token para usuario no existente: {}", email);
                    return new ResourceNotFoundException("Usuario no encontrado");
                });

        // IMPORTANTE: Para refresh token, NO verificar expiración
        // Solo verificar que el token sea válido (formato, firma, pertenece al usuario)
        if (!jwtDetailsService.isRefreshTokenValid(refreshTokenRequest.getToken(), user)) {
            log.warn("Intento de refresh con token inválido para usuario: {}", email);
            throw new CustomException("Refresh token inválido o corrupto", HttpStatus.UNAUTHORIZED);
        }

        // Generar nuevo access token
        var jwt = jwtDetailsService.generateToken(user);
        log.info("Token refrescado exitosamente para usuario: {}", email);

        return UserResponse.builder()
                .statusCode(200)
                .token(jwt) // Nuevo access token
                .refreshToken(refreshTokenRequest.getToken()) // Mantener el mismo refresh token
                .expirationTime("24Hr")
                .message("Token actualizado exitosamente")
                .build();

    } catch (CustomException | ResourceNotFoundException e) {
        throw e;
    } catch (Exception e) {
        log.error("Error al refrescar token: {}", e.getMessage());
        throw new CustomException("Error al refrescar token: " + e.getMessage(), HttpStatus.INTERNAL_SERVER_ERROR);
    }
}
```

