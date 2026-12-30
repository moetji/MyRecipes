
package com.recipe.myrecipe.controllers;

import com.recipe.myrecipe.entity.Ingredient;
import com.recipe.myrecipe.services.IngredientService;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.*;
import java.util.List;

@RestController
@RequestMapping("/api/ingredients")
@CrossOrigin(origins = {
        "http://localhost:5500",
        "https://myrecipes-k6a5.onrender.com"
})
public class IngredientController {

    private final IngredientService ingredientService;

    private final Path uploadDirectory =
            Paths.get("images/ingredients").toAbsolutePath().normalize();

    public IngredientController(IngredientService ingredientService) {
        this.ingredientService = ingredientService;
    }

    @GetMapping
    public ResponseEntity<List<Ingredient>> getAllIngredients() {
        return ResponseEntity.ok(
                ingredientService.getAllIngredients());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Ingredient> getIngredient(
            @PathVariable Integer id) {

        return ResponseEntity.ok(
                ingredientService.getIngredientById(id));
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<?> addIngredient(
            @RequestPart("name") String name,
            @RequestPart("image") MultipartFile image) {

        try {
            if (image.isEmpty()) {
                return ResponseEntity.badRequest()
                        .body("Ingredient image is required");
            }

            String contentType = image.getContentType();

            if (contentType == null ||
                    !contentType.startsWith("image/")) {
                return ResponseEntity.badRequest()
                        .body("Please upload a valid image");
            }

            Files.createDirectories(uploadDirectory);

            String extension = getExtension(
                    image.getOriginalFilename());

            String filename = java.util.UUID.randomUUID()
                    + extension;

            Path destination = uploadDirectory.resolve(filename)
                    .normalize();

            if (!destination.startsWith(uploadDirectory)) {
                return ResponseEntity.badRequest().body("Invalid file");
            }

            Files.copy(image.getInputStream(), destination,
                    StandardCopyOption.REPLACE_EXISTING);

            Ingredient ingredient = new Ingredient();
            ingredient.setName(name.trim());
            ingredient.setImage("/images/ingredients/" + filename);

            Ingredient saved =
                    ingredientService.saveIngredient(ingredient);

            return ResponseEntity.ok(saved);

        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());

        } catch (IOException e) {
            return ResponseEntity.internalServerError()
                    .body("Could not save ingredient image");
        }
    }

    private String getExtension(String originalFilename) {
        if (originalFilename == null ||
                !originalFilename.contains(".")) {
            throw new IllegalArgumentException("Invalid image filename");
        }

        String extension = originalFilename.substring(
                originalFilename.lastIndexOf(".")).toLowerCase();

        if (!List.of(".jpg", ".jpeg", ".png", ".webp").contains(extension)) {
            throw new IllegalArgumentException("Unsupported image format");
        }

        return extension;
    }
}
