
package com.recipe.myrecipe.services;

import com.cloudinary.Cloudinary;
import com.cloudinary.utils.ObjectUtils;

import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;

@Service
public class ImageStorageService {

    private final Cloudinary cloudinary;

    public ImageStorageService(Cloudinary cloudinary) {
        this.cloudinary = cloudinary;
    }

    public String store(MultipartFile file) throws IOException {

        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException(
                    "Please select an image."
            );
        }

        String contentType = file.getContentType();

        if (contentType == null ||
                !contentType.startsWith("image/")) {

            throw new IllegalArgumentException(
                    "Only image files are allowed."
            );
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

        String publicId = "my-recipe-kitchen/" + UUID.randomUUID();

        Map<?, ?> result = cloudinary.uploader().upload(
                file.getBytes(),
                ObjectUtils.asMap(
                        "public_id", publicId,
                        "resource_type", "image",
                        "folder", "my-recipe-kitchen",
                        "overwrite", false
                )
        );

        Object secureUrl = result.get("secure_url");

        if (secureUrl == null) {
            throw new IOException(
                    "Cloudinary did not return an image URL."
            );
        }

        return secureUrl.toString();
    }

    public void delete(String imageUrl) {

        if (imageUrl == null || imageUrl.isBlank()) {
            return;
        }

        try {
            String publicId = extractPublicId(imageUrl);

            if (publicId != null) {
                cloudinary.uploader().destroy(
                        publicId,
                        ObjectUtils.asMap(
                                "resource_type", "image",
                                "invalidate", true
                        )
                );
            }

        } catch (Exception e) {
            System.err.println(
                    "Could not delete Cloudinary image: "
                            + e.getMessage()
            );
        }
    }

    private String extractPublicId(String imageUrl) {

        try {
            java.net.URI uri = java.net.URI.create(imageUrl);

            String path = uri.getPath();

            String marker = "/upload/";

            int uploadIndex = path.indexOf(marker);

            if (uploadIndex == -1) {
                return null;
            }

            String publicId = path.substring(
                    uploadIndex + marker.length()
            );

            // Remove version prefix, e.g. v1234567890/
            if (publicId.matches("^v\\d+/.*")) {
                publicId = publicId.substring(
                        publicId.indexOf("/") + 1
                );
            }

            // Remove file extension
            int extensionIndex = publicId.lastIndexOf(".");

            if (extensionIndex != -1) {
                publicId = publicId.substring(0, extensionIndex);
            }

            return publicId;

        } catch (Exception e) {
            return null;
        }
    }
}
