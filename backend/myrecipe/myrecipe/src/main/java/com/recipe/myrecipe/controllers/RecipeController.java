
package com.recipe.myrecipe.controllers;

import com.recipe.myrecipe.entity.Recipe;
import com.recipe.myrecipe.services.RecipeService;
import com.recipe.myrecipe.services.ImageStorageService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.security.Principal;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/recipes")
@CrossOrigin
public class RecipeController {

    private final RecipeService recipeService;
    private final ImageStorageService imageStorageService;

    public RecipeController(
            RecipeService recipeService,
            ImageStorageService imageStorageService) {

        this.recipeService = recipeService;
        this.imageStorageService = imageStorageService;
    }

    @GetMapping
    public ResponseEntity<List<Recipe>> getAllRecipes() {
        return ResponseEntity.ok(recipeService.getAllRecipes());
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getRecipeById(@PathVariable Integer id) {
        return recipeService.getRecipeById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // Create recipe with ingredients - ADMIN ONLY
    @PostMapping(consumes = "multipart/form-data")
    public ResponseEntity<?> createRecipe(
            @RequestPart("recipe") RecipeRequest request,
            @RequestPart("image") MultipartFile image,
            Principal principal) {

        String imageName = null;

        try {
            if (principal == null) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body("Please log in as an administrator.");
            }

            imageName = imageStorageService.store(image);

            Recipe recipe = new Recipe();

            recipe.setName(request.getName());
            recipe.setDescription(request.getDescription());
            recipe.setInstructions(request.getInstructions());
            recipe.setPrepTime(request.getPrepTime());
            recipe.setCookTime(request.getCookTime());
            recipe.setServings(request.getServings());
            recipe.setImage("/images/" + imageName);

            // Save recipe AND its selected ingredients.
            Recipe savedRecipe = recipeService.createRecipe(
                    recipe,
                    request.getCategoryId(),
                    principal.getName(),
                    request.getIngredients()
            );

            Map<String, Object> response = new HashMap<>();
            response.put("message", "Recipe and ingredients saved successfully");
            response.put("id", savedRecipe.getId());
            response.put("name", savedRecipe.getName());
            response.put("image", savedRecipe.getImage());
            response.put("ingredientCount",
                    savedRecipe.getRecipeIngredients().size());

            return ResponseEntity.status(HttpStatus.CREATED).body(response);

        } catch (IOException | RuntimeException e) {

            if (imageName != null) {
                imageStorageService.delete(imageName);
            }

            Map<String, String> error = new HashMap<>();
            error.put("message", e.getMessage());

            return ResponseEntity.badRequest().body(error);
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateRecipe(
            @PathVariable Integer id,
            @RequestBody Recipe recipe) {

        try {
            return ResponseEntity.ok(
                    recipeService.updateRecipe(id, recipe)
            );

        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteRecipe(@PathVariable Integer id) {

        try {
            recipeService.deleteRecipe(id);
            return ResponseEntity.ok("Recipe deleted successfully");

        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @GetMapping("/search")
    public ResponseEntity<List<Recipe>> searchRecipes(
            @RequestParam String name) {

        return ResponseEntity.ok(recipeService.searchRecipes(name));
    }

    @GetMapping("/category/{categoryId}")
    public ResponseEntity<List<Recipe>> getRecipesByCategory(
            @PathVariable Integer categoryId) {

        return ResponseEntity.ok(
                recipeService.getRecipesByCategory(categoryId)
        );
    }

    // Data received from the dashboard.
    public static class RecipeRequest {

        private String name;
        private String description;
        private String instructions;
        private Integer prepTime;
        private Integer cookTime;
        private Integer servings;
        private Integer categoryId;

        private List<RecipeService.IngredientSelection> ingredients;

        public RecipeRequest() {
        }

        public String getName() {
            return name;
        }

        public void setName(String name) {
            this.name = name;
        }

        public String getDescription() {
            return description;
        }

        public void setDescription(String description) {
            this.description = description;
        }

        public String getInstructions() {
            return instructions;
        }

        public void setInstructions(String instructions) {
            this.instructions = instructions;
        }

        public Integer getPrepTime() {
            return prepTime;
        }

        public void setPrepTime(Integer prepTime) {
            this.prepTime = prepTime;
        }

        public Integer getCookTime() {
            return cookTime;
        }

        public void setCookTime(Integer cookTime) {
            this.cookTime = cookTime;
        }

        public Integer getServings() {
            return servings;
        }

        public void setServings(Integer servings) {
            this.servings = servings;
        }

        public Integer getCategoryId() {
            return categoryId;
        }

        public void setCategoryId(Integer categoryId) {
            this.categoryId = categoryId;
        }

        public List<RecipeService.IngredientSelection> getIngredients() {
            return ingredients;
        }

        public void setIngredients(
                List<RecipeService.IngredientSelection> ingredients) {
            this.ingredients = ingredients;
        }
    }
}
