"use strict";

// API URLs
const API_BASE_URL = "https://myrecipesb.onrender.com";
const RECIPES_API_URL = API_BASE_URL + "/api/recipes";
const CATEGORIES_API_URL = API_BASE_URL + "/api/categories";
const INGREDIENTS_API_URL = `${API_BASE_URL}/api/ingredients`;

// Holds the ingredients chosen for the recipe being created
let selectedRecipeIngredients = [];

// Run when the dashboard has loaded
document.addEventListener("DOMContentLoaded", function () {

    loadCategories();
    loadRecipes();

    const recipeForm = document.getElementById("recipeForm");
    const recipeImage = document.getElementById("recipeImage");

    // Save recipe
    recipeForm.addEventListener("submit", saveRecipe);

    // Show selected image before uploading
    recipeImage.addEventListener("change", showImagePreview);

    // Wire up the Add Ingredient button
    const addIngredientButton = document.getElementById("addIngredientButton");
    if (addIngredientButton) {
        addIngredientButton.addEventListener("click", addIngredientToRecipe);
    }

    // Clear image preview and ingredient list when form is reset
    recipeForm.addEventListener("reset", function () {
        const preview = document.getElementById("imagePreview");

        if (preview.dataset.objectUrl) {
            URL.revokeObjectURL(preview.dataset.objectUrl);
            delete preview.dataset.objectUrl;
        }

        preview.removeAttribute("src");
        preview.style.display = "none";

        selectedRecipeIngredients = [];
        renderSelectedIngredients();
    });
});


/* 
   AUTHENTICATION
 */

function getAdminToken() {
    return sessionStorage.getItem("adminToken");
}

function getAuthHeaders() {
    const token = getAdminToken();

    return token
        ? { Authorization: "Bearer " + token }
        : {};
}

function logout() {

    if (confirm("Are you sure you want to logout?")) {

        sessionStorage.removeItem("adminToken");

        window.location.href = "admin.html";
    }
}


/* 
   IMAGE PREVIEW
 */

function showImagePreview(event) {

    const file = event.target.files[0];
    const preview = document.getElementById("imagePreview");

    if (!file) {
        preview.style.display = "none";
        return;
    }

    if (!file.type.startsWith("image/")) {

        alert("Please select a valid image.");

        event.target.value = "";
        preview.style.display = "none";

        return;
    }

    if (preview.dataset.objectUrl) {
        URL.revokeObjectURL(preview.dataset.objectUrl);
    }

    const imageUrl = URL.createObjectURL(file);

    preview.dataset.objectUrl = imageUrl;
    preview.src = imageUrl;
    preview.style.display = "block";
}


/* 
   LOAD CATEGORIES FROM DATABASE
 */

async function loadCategories() {

    const categoryDropdown = document.getElementById("category");
    const totalCategories = document.getElementById("totalCategories");

    try {

        const response = await fetch(CATEGORIES_API_URL);

        if (!response.ok) {
            throw new Error("Could not load categories.");
        }

        const categories = await response.json();

        categoryDropdown.innerHTML =
            '<option value="">Select a category</option>';

        categories.forEach(function (category) {

            const option = document.createElement("option");

            option.value = category.id;
            option.textContent = category.name;

            categoryDropdown.appendChild(option);

        });

        totalCategories.textContent = categories.length;

    } catch (error) {

        console.error("Category loading error:", error);

        categoryDropdown.innerHTML =
            '<option value="">Error loading categories</option>';

    }
}


/* 
   LOAD RECIPES FROM DATABASE
 */

async function loadRecipes() {

    const recipeList = document.getElementById("recipeList");
    const totalRecipes = document.getElementById("totalRecipes");

    recipeList.innerHTML = `
        <tr>
            <td colspan="4" class="empty-message">
                Loading recipes...
            </td>
        </tr>
    `;

    try {

        // Request all recipes from Spring Boot
        const response = await fetch(RECIPES_API_URL, {
            method: "GET",
            headers: {
                "Accept": "application/json"
            }
        });

        if (!response.ok) {
            throw new Error(
                "Failed to retrieve recipes. Status: " + response.status
            );
        }

        const recipes = await response.json();

        console.log("Recipes received from database:", recipes);

        if (!Array.isArray(recipes)) {
            throw new Error("The recipes API did not return a list.");
        }

        // Update total recipes
        totalRecipes.textContent = recipes.length;

        // Display recipes in the table
        displayRecipes(recipes);

    } catch (error) {

        console.error("Recipe loading error:", error);

        recipeList.innerHTML = `
            <tr>
                <td colspan="4" class="empty-message">
                    Unable to load recipes. Please check the browser Console.
                </td>
            </tr>
        `;

        totalRecipes.textContent = "0";
    }
}


/* 
   DISPLAY RECIPES IN MANAGE RECIPES
 */

function displayRecipes(recipes) {

    const recipeList = document.getElementById("recipeList");

    // Clear previous table contents
    recipeList.innerHTML = "";

    // Check if database has recipes
    if (recipes.length === 0) {

        recipeList.innerHTML = `
            <tr>
                <td colspan="4" class="empty-message">
                    No recipes have been added yet.
                </td>
            </tr>
        `;

        return;
    }

    // Display every recipe
    recipes.forEach(function (recipe) {

        const row = document.createElement("tr");

        // IMAGE COLUMN
        const imageCell = document.createElement("td");

        const image = document.createElement("img");

        const imagePath = recipe.image;

        if (imagePath) {

            image.src = getImageUrl(imagePath);
            image.alt = recipe.name || "Recipe image";

            image.onerror = function () {
                imageCell.textContent = "Image unavailable";
            };

            imageCell.appendChild(image);

        } else {

            imageCell.textContent = "No image";

        }

        // RECIPE NAME COLUMN
        const nameCell = document.createElement("td");

        nameCell.textContent = recipe.name || "Unnamed recipe";

        // CATEGORY COLUMN
        const categoryCell = document.createElement("td");

        if (recipe.category && recipe.category.name) {

            categoryCell.textContent = recipe.category.name;

        } else if (recipe.categoryName) {

            categoryCell.textContent = recipe.categoryName;

        } else {

            categoryCell.textContent = "Uncategorised";

        }

        // ACTION COLUMN
        const actionCell = document.createElement("td");

        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";
        deleteButton.className = "btn";
        deleteButton.type = "button";

        deleteButton.style.padding = "8px 12px";

        deleteButton.addEventListener("click", function () {

            deleteRecipe(recipe.id);

        });

        actionCell.appendChild(deleteButton);

        // Add all columns to the row
        row.appendChild(imageCell);
        row.appendChild(nameCell);
        row.appendChild(categoryCell);
        row.appendChild(actionCell);

        // Add row to Manage Recipes table
        recipeList.appendChild(row);

    });
}


/* 
   IMAGE URL */

function getImageUrl(imagePath) {

    // If image path is already a complete URL
    if (imagePath.startsWith("http://") ||
        imagePath.startsWith("https://")) {

        return imagePath;
    }

    // Remove leading slash
    imagePath = imagePath.replace(/^\/+/, "");

    // Avoid adding images/ twice
    if (!imagePath.startsWith("images/")) {
        imagePath = "images/" + imagePath;
    }

    return API_BASE_URL + "/" + imagePath;
}


/* 
   SAVE RECIPE TO DATABASE
 */

async function saveRecipe(event) {

    event.preventDefault();

    const token = getAdminToken();

    // Check admin login
    if (!token) {

        alert("Please log in again.");

        window.location.href = "admin.html";

        return;
    }

    const imageFile =
        document.getElementById("recipeImage").files[0];

    if (!imageFile) {

        alert("Please select a recipe picture.");

        return;
    }

    // Get recipe information from form
    const recipe = {

        name: document.getElementById("recipeName").value.trim(),

        description: document.getElementById("description").value.trim(),

        instructions: document.getElementById("instructions").value.trim(),

        prepTime: Number(document.getElementById("prepTime").value),

        cookTime: Number(document.getElementById("cookTime").value),

        servings: Number(document.getElementById("servings").value),

        categoryId: Number(document.getElementById("category").value),

        // Include the selected ingredients in the recipe JSON
        ingredients: selectedRecipeIngredients.map(function (item) {
            return {
                ingredientId: item.ingredientId,
                quantity: item.quantity,
                unit: item.unit
            };
        })

    };

    if (!recipe.categoryId) {

        alert("Please select a category.");

        return;
    }

    // Create multipart request
    const formData = new FormData();

    formData.append(
        "recipe",
        new Blob(
            [JSON.stringify(recipe)],
            { type: "application/json" }
        )
    );

    formData.append("image", imageFile);

    const submitButton = document.querySelector(
        "#recipeForm button[type='submit']"
    );

    submitButton.disabled = true;
    submitButton.textContent = "Saving...";

    try {

        const response = await fetch(RECIPES_API_URL, {

            method: "POST",

            headers: {
                "Authorization": "Bearer " + token
            },

            body: formData

        });

        const responseText = await response.text();

        let result = {};

        if (responseText) {
            try {
                result = JSON.parse(responseText);
            } catch {
                result = { message: responseText };
            }
        }

        if (!response.ok) {

            throw new Error(
                result.message || "Could not save recipe."
            );

        }

        alert("Recipe saved successfully!");

        // Clear the form
        document.getElementById("recipeForm").reset();

        // Clear selected ingredients after reset
        selectedRecipeIngredients = [];
        renderSelectedIngredients();

        // Refresh the Manage Recipes table from database
        await loadRecipes();

    } catch (error) {

        console.error("Recipe saving error:", error);

        alert("Error saving recipe: " + error.message);

    } finally {

        submitButton.disabled = false;
        submitButton.textContent = "Save Recipe";

    }
}


/*
   DELETE RECIPE
 */

async function deleteRecipe(recipeId) {

    const token = getAdminToken();

    if (!token) {

        alert("Please log in again.");

        window.location.href = "admin.html";

        return;
    }

    if (!confirm("Are you sure you want to delete this recipe?")) {
        return;
    }

    try {

        const response = await fetch(
            RECIPES_API_URL + "/" + recipeId,
            {
                method: "DELETE",

                headers: {
                    "Authorization": "Bearer " + token
                }
            }
        );

        if (!response.ok) {

            throw new Error("Could not delete recipe.");

        }

        alert("Recipe deleted successfully!");

        // Refresh recipe table
        await loadRecipes();

    } catch (error) {

        console.error("Delete recipe error:", error);

        alert("Error deleting recipe: " + error.message);

    }
}

/* 
   INGREDIENT MANAGEMENT
 */

// Load ingredients when the dashboard opens
document.addEventListener("DOMContentLoaded", () => {

    loadIngredients();

    const ingredientForm = document.getElementById("ingredientForm");
    const ingredientImage = document.getElementById("ingredientImage");

    if (ingredientForm) {
        ingredientForm.addEventListener("submit", saveIngredient);
    }

    if (ingredientImage) {
        ingredientImage.addEventListener("change", previewIngredientImage);
    }

});


// Preview ingredient picture before uploading
function previewIngredientImage(event) {

    const file = event.target.files[0];
    const preview = document.getElementById("ingredientImagePreview");

    if (!file || !preview) return;

    if (!file.type.startsWith("image/")) {
        alert("Please select a valid image.");
        event.target.value = "";
        preview.style.display = "none";
        return;
    }

    preview.src = URL.createObjectURL(file);
    preview.style.display = "block";
}


// Retrieve ingredients from Spring Boot
async function loadIngredients() {

    const ingredientList = document.getElementById("ingredientList");

    if (!ingredientList) return;

    ingredientList.innerHTML = "<p>Loading ingredients...</p>";

    try {

        const response = await fetch(INGREDIENTS_API_URL);

        if (!response.ok) {
            throw new Error("Could not load ingredients. Status: " + response.status);
        }

        const ingredients = await response.json();

        if (!Array.isArray(ingredients)) {
            throw new Error("The ingredients API did not return a list.");
        }

        displayIngredients(ingredients);
        populateIngredientSelect(ingredients);

    } catch (error) {

        console.error("Ingredient loading error:", error);

        ingredientList.innerHTML =
            "<p class='empty-message'>Could not load ingredients.</p>";
    }
}


// Display saved ingredients
function displayIngredients(ingredients) {

    const ingredientList = document.getElementById("ingredientList");

    ingredientList.replaceChildren();

    if (ingredients.length === 0) {

        ingredientList.innerHTML =
            "<p class='empty-message'>No ingredients have been added yet.</p>";

        return;
    }

    ingredients.forEach(ingredient => {

        const card = document.createElement("div");
        card.className = "ingredient-card";

        const image = document.createElement("img");

        const imagePath = ingredient.image || ingredient.imageUrl;

        if (imagePath) {
            image.src = getImageUrl(imagePath);
            image.alt = ingredient.name || "Ingredient";

            image.onerror = () => {
                image.style.display = "none";
            };
        } else {
            image.alt = "No ingredient picture";
            image.style.display = "none";
        }

        const name = document.createElement("h3");
        name.textContent = ingredient.name || ingredient.i_name || "Unnamed ingredient";

        const id = document.createElement("p");
        id.textContent = "Ingredient ID: " + (ingredient.id ?? ingredient.i_id);

        card.append(image, name, id);

        ingredientList.appendChild(card);

    });
}


// Fill the "Choose Ingredient" dropdown in the Add Recipe form
function populateIngredientSelect(ingredients) {

    const select = document.getElementById("ingredientSelect");

    if (!select) return;

    // Remember the currently selected value so it isn't lost on refresh
    const currentValue = select.value;

    select.innerHTML = '<option value="">Select an ingredient</option>';

    ingredients.forEach(function (ingredient) {

        const option = document.createElement("option");

        option.value = ingredient.id ?? ingredient.i_id;
        option.textContent = ingredient.name || ingredient.i_name || "Unnamed ingredient";

        select.appendChild(option);
    });

    // Restore previous selection if it still exists
    if (currentValue) {
        select.value = currentValue;
    }
}


/* 
   RECIPE INGREDIENTS (Add Recipe form)
 */

// Add the chosen ingredient to the recipe's ingredient table
function addIngredientToRecipe() {

    const select = document.getElementById("ingredientSelect");
    const quantityInput = document.getElementById("ingredientQuantity");
    const unitInput = document.getElementById("ingredientUnit");

    const ingredientId = select.value;
    const quantity = parseFloat(quantityInput.value);
    const unit = unitInput.value.trim();

    if (!ingredientId) {
        alert("Please choose an ingredient.");
        return;
    }

    if (!quantity || quantity <= 0) {
        alert("Please enter a valid quantity.");
        return;
    }

    if (!unit) {
        alert("Please enter a unit (e.g. cups, grams, pieces).");
        return;
    }

    // Avoid adding the same ingredient twice
    if (selectedRecipeIngredients.some(item => item.ingredientId === Number(ingredientId))) {
        alert("That ingredient is already in the recipe.");
        return;
    }

    const ingredientName =
        select.options[select.selectedIndex].textContent;

    selectedRecipeIngredients.push({
        ingredientId: Number(ingredientId),
        name: ingredientName,
        quantity: quantity,
        unit: unit
    });

    renderSelectedIngredients();

    // Clear the inputs for the next entry
    select.value = "";
    quantityInput.value = "";
    unitInput.value = "";
}


// Render the recipe ingredient table
function renderSelectedIngredients() {

    const tbody = document.getElementById("selectedIngredients");

    if (!tbody) return;

    tbody.innerHTML = "";

    if (selectedRecipeIngredients.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="4" class="empty-message">
                    No ingredients added yet.
                </td>
            </tr>
        `;
        return;
    }

    selectedRecipeIngredients.forEach(function (item, index) {

        const row = document.createElement("tr");

        const nameCell = document.createElement("td");
        nameCell.textContent = item.name;

        const qtyCell = document.createElement("td");
        qtyCell.textContent = item.quantity;

        const unitCell = document.createElement("td");
        unitCell.textContent = item.unit;

        const actionCell = document.createElement("td");
        const removeButton = document.createElement("button");
        removeButton.textContent = "Remove";
        removeButton.type = "button";
        removeButton.className = "btn";
        removeButton.style.padding = "8px 12px";
        removeButton.addEventListener("click", function () {
            selectedRecipeIngredients.splice(index, 1);
            renderSelectedIngredients();
        });
        actionCell.appendChild(removeButton);

        row.append(nameCell, qtyCell, unitCell, actionCell);
        tbody.appendChild(row);
    });
}


// Save a new ingredient and its picture
async function saveIngredient(event) {

    event.preventDefault();

    const token = getAdminToken();

    if (!token) {
        alert("Please log in again.");
        window.location.href = "admin.html";
        return;
    }

    const name = document.getElementById("ingredientName").value.trim();

    const image = document.getElementById("ingredientImage").files[0];

    if (!name || !image) {
        alert("Please enter the ingredient name and select a picture.");
        return;
    }

    const formData = new FormData();

    formData.append("name", name);
    formData.append("image", image);

    const button = document.getElementById("saveIngredientButton");

    button.disabled = true;
    button.textContent = "Saving...";

    try {

        const response = await fetch(INGREDIENTS_API_URL, {

            method: "POST",

            headers: {
                Authorization: `Bearer ${token}`
            },

            body: formData
        });

        const responseText = await response.text();

        let result;

        try {
            result = responseText ? JSON.parse(responseText) : {};
        } catch {
            result = { message: responseText };
        }

        if (!response.ok) {
            throw new Error(
                result.message ||
                result.error ||
                `Ingredient could not be saved (${response.status}).`
            );
        }

        alert("Ingredient saved successfully!");

        document.getElementById("ingredientForm").reset();

        const preview = document.getElementById("ingredientImagePreview");

        preview.removeAttribute("src");
        preview.style.display = "none";

        await loadIngredients();

    } catch (error) {

        console.error("Ingredient saving error:", error);

        alert("Error saving ingredient: " + error.message);

    } finally {

        button.disabled = false;
        button.textContent = "Save Ingredient";

    }
}