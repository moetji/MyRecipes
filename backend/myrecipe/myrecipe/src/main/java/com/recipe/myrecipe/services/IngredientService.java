
package com.recipe.myrecipe.services;

import com.recipe.myrecipe.entity.Ingredient;
import com.recipe.myrecipe.repository.IngredientRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class IngredientService {

    private final IngredientRepository ingredientRepository;

    public IngredientService(IngredientRepository ingredientRepository) {
        this.ingredientRepository = ingredientRepository;
    }

    public List<Ingredient> getAllIngredients() {
        return ingredientRepository.findAll();
    }

    public Ingredient getIngredientById(Integer id) {
        return ingredientRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Ingredient not found"));
    }

    @Transactional
    public Ingredient saveIngredient(Ingredient ingredient) {

        String name = ingredient.getName().trim();

        if (ingredientRepository.existsByNameIgnoreCase(name)) {
            throw new RuntimeException(
                    "An ingredient with this name already exists");
        }

        ingredient.setName(name);

        return ingredientRepository.save(ingredient);
    }
}
