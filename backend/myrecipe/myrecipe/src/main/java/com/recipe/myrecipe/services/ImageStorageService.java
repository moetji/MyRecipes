
package com.recipe.myrecipe.services;

import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.Locale;
import java.util.UUID;

@Service
public class ImageStorageService {

    private final Path imageDirectory =
            Paths.get("images").toAbsolutePath().normalize();

    public String store(MultipartFile file) throws IOException {

        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Please select an image.");
        }

        String contentType = file.getContentType();

        if (contentType == null || !contentType.startsWith("image/")) {
            throw new IllegalArgumentException("Only image files are allowed.");
        }

        String originalName = file.getOriginalFilename();

        String extension = "";

        if (originalName != null && originalName.contains(".")) {
            extension = originalName.substring(
                    originalName.lastIndexOf(".")
            ).toLowerCase(Locale.ROOT);
        }

        if (!extension.matches("\\.(jpg|jpeg|png|gif|webp)")) {
            throw new IllegalArgumentException(
                    "Supported image formats: JPG, JPEG, PNG, GIF and WEBP."
            );
        }

        Files.createDirectories(imageDirectory);

        String imageName = UUID.randomUUID() + extension;

        Path destination = imageDirectory.resolve(imageName).normalize();

        if (!destination.startsWith(imageDirectory)) {
            throw new IOException("Invalid image path.");
        }

        Files.copy(
                file.getInputStream(),
                destination,
                StandardCopyOption.REPLACE_EXISTING
        );

        return imageName;
    }

    public void delete(String imageName) {

        if (imageName == null || imageName.isBlank()) {
            return;
        }

        try {
            Path file = imageDirectory.resolve(imageName).normalize();

            if (file.startsWith(imageDirectory)) {
                Files.deleteIfExists(file);
            }

        } catch (IOException e) {
            System.err.println("Could not delete image: " + e.getMessage());
        }
    }
}
