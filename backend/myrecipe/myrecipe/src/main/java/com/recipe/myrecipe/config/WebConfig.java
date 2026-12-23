
package com.recipe.myrecipe.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import java.nio.file.Paths;

@Configuration
public class WebConfig implements WebMvcConfigurer {

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {

        String imageLocation = Paths.get("images")
                .toAbsolutePath()
                .normalize()
                .toUri()
                .toString();

        if (!imageLocation.endsWith("/")) {
            imageLocation += "/";
        }

        registry.addResourceHandler("/images/**")
                .addResourceLocations(imageLocation);
    }
}
