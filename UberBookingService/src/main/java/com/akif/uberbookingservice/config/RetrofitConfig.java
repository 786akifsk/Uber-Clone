package com.akif.uberbookingservice.config;

import com.akif.uberbookingservice.apis.LocationApi;
import com.akif.uberbookingservice.apis.SocketServiceApi;
import com.netflix.discovery.EurekaClient;
import okhttp3.OkHttpClient;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import retrofit2.Retrofit;
import retrofit2.converter.jackson.JacksonConverterFactory;

@Configuration
public class RetrofitConfig {

    @Autowired
    private EurekaClient eurekaClient;

    public String getServiceUrl(String serviceName){
        return eurekaClient.getNextServerFromEureka(serviceName,false).getHomePageUrl();
    }

    @Bean
    public LocationApi locationApi(){
        Retrofit retrofit = new Retrofit.Builder()
                .baseUrl(getServiceUrl("UBERSERVICE-LOCATIONSERVICE"))
                .addConverterFactory(JacksonConverterFactory.create())
                .client(new OkHttpClient.Builder().build())
                .build();

        return retrofit.create(LocationApi.class);
    }

    @Bean
    public SocketServiceApi serviceApi(){
        Retrofit retrofit = new Retrofit.Builder()
                .baseUrl(getServiceUrl("UBERSOCKETSERVICE"))
                .addConverterFactory(JacksonConverterFactory.create())
                .client(new OkHttpClient.Builder().build())
                .build();

        return retrofit.create(SocketServiceApi.class);
    }
}
