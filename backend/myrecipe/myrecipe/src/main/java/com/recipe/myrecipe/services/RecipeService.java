
package com.recipe.myrecipe.services;

import com.recipe.myrecipe.entity.Recipe;
import com.recipe.myrecipe.entity.Category;
import com.recipe.myrecipe.entity.Admin;
import com.recipe.myrecipe.entity.Ingredient;
import com.recipe.myrecipe.entity.RecipeIngredient;

import com.recipe.myrecipe.repository.RecipeRepository;
import com.recipe.myrecipe.repository.CategoryRepository;
import com.recipe.myrecipe.repository.AdminRepository;
import com.recipe.myrecipe.repository.IngredientRepository;
import com.recipe.myrecipe.repository.RecipeIngredientRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Service
public class RecipeService {

    private final RecipeRepository recipeRepository;
    private final CategoryRepository categoryRepository;
    private final AdminRepository adminRepository;
    private final IngredientRepository ingredientRepository;
    private final RecipeIngredientRepository recipeIngredientRepository;

    public RecipeService(
            RecipeRepository recipeRepository,
            CategoryRepository categoryRepository,
            AdminRepository adminRepository,
            IngredientRepository ingredientRepository,
            RecipeIngredientRepository recipeIngredientRepository) {

        this.recipeRepository = recipeRepository;
        this.categoryRepository = categoryRepository;
        this.adminRepository = adminRepository;
        this.ingredientRepository = ingredientRepository;
        this.recipeIngredientRepository = recipeIngredientRepository;
    }

    public List<Recipe> getAllRecipes() {
        return recipeRepository.findAll();
    }

    public java.util.Optional<Recipe> getRecipeById(Integer id) {
        return recipeRepository.findById(id);
    }

    // Save a recipe and all its ingredient relationships together.
    @Transactional
    public Recipe createRecipe(
            Recipe recipe,
            Integer categoryId,
            String adminEmail,
            List<IngredientSelection> ingredients) {

        Category category = categoryRepository.findById(categoryId)
                .orElseThrow(() ->
                        new RuntimeException("Selected category does not exist"));

        Admin admin = adminRepository.findByEmail(adminEmail)
                .orElseThrow(() ->
                        new RuntimeException("Logged-in admin was not found"));

        recipe.setCategory(category);
        recipe.setAdmin(admin);

        if (recipe.getDateCreated() == null) {
            recipe.setDateCreated(LocalDateTime.now());
        }

        // Save the recipe first so it has a database ID.
        Recipe savedRecipe = recipeRepository.save(recipe);

        List<RecipeIngredient> savedIngredients = new ArrayList<>();

        if (ingredients != null) {
            for (IngredientSelection selection : ingredients) {

                if (selection.getIngredientId() == null) {
                    throw new RuntimeException("An ingredient ID is missing");
                }

                if (selection.getQuantity() == null
                        || selection.getQuantity().compareTo(BigDecimal.ZERO) <= 0) {
                    throw new RuntimeException(
                            "Ingredient quantity must be greater than zero");
                }

                if (selection.getUnit() == null
                        || selection.getUnit().trim().isEmpty()) {
                    throw new RuntimeException("Ingredient unit is required");
                }

                Ingredient ingredient = ingredientRepository
                        .findById(selection.getIngredientId())
                        .orElseThrow(() -> new RuntimeException(
                                "Ingredient not found: " + selection.getIngredientId()));

                RecipeIngredient recipeIngredient = new RecipeIngredient(
                        savedRecipe,
                        ingredient,
                        selection.getQuantity(),
                        selection.getUnit().trim()
                );

                savedIngredients.add(recipeIngredient);
            }
        }

        // Save all recipe_ingredient rows.
        recipeIngredientRepository.saveAll(savedIngredients);

        savedRecipe.setRecipeIngredients(savedIngredients);

        return savedRecipe;
    }

    // Retain the original method for any existing code that calls it.
    @Transactional
    public Recipe createRecipe(
            Recipe recipe,
            Integer categoryId,
            String adminEmail) {

        return createRecipe(recipe, categoryId, adminEmail, new ArrayList<>());
    }

    @Transactional
    public Recipe updateRecipe(Integer id, Recipe recipeDetails) {

        Recipe recipe = recipeRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Recipe not found"));

        recipe.setName(recipeDetails.getName());
        recipe.setDescription(recipeDetails.getDescription());
        recipe.setInstructions(recipeDetails.getInstructions());
        recipe.setPrepTime(recipeDetails.getPrepTime());
        recipe.setCookTime(recipeDetails.getCookTime());
        recipe.setServings(recipeDetails.getServings());
        recipe.setImage(recipeDetails.getImage());

        if (recipeDetails.getCategory() != null) {
            recipe.setCategory(recipeDetails.getCategory());
        }

        return recipeRepository.save(recipe);
    }

    public void deleteRecipe(Integer id) {

        if (!recipeRepository.existsById(id)) {
            throw new RuntimeException("Recipe not found");
        }

        recipeRepository.deleteById(id);
    }

    public List<Recipe> searchRecipes(String name) {
        return recipeRepository.findByNameContainingIgnoreCase(name);
    }

    public List<Recipe> getRecipesByCategory(Integer categoryId) {
        return recipeRepository.findByCategory_Id(categoryId);
    }

    // Data for each ingredient selected on the dashboard.
    public static class IngredientSelection {

        private Integer ingredientId;
        private BigDecimal quantity;
        private String unit;

        public IngredientSelection() {
        }

        public Integer getIngredientId() {
            return ingredientId;
        }

        public void setIngredientId(Integer ingredientId) {
            this.ingredientId = ingredientId;
        }

        public BigDecimal getQuantity() {
            return quantity;
        }

        public void setQuantity(BigDecimal quantity) {
            this.quantity = quantity;
        }

        public String getUnit() {
            return unit;
        }

        public void setUnit(String unit) {
            this.unit = unit;
        }
    }
}
