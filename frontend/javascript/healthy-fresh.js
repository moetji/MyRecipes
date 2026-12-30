const API_BASE_URL = "https://myrecipesb.onrender.com";
const HEALTHY_FRESH_CATEGORY_ID = 2;

const recipeContainer = document.getElementById("recipeContainer");
const recipeCount = document.getElementById("recipeCount");

document.addEventListener("DOMContentLoaded", () => {
    loadHealthyRecipes();
});

async function loadHealthyRecipes() {
    try {
        recipeContainer.innerHTML = `
            <div class="loading-message">
                Loading healthy recipes...
            </div>
        `;

        const response = await fetch(`${API_BASE_URL}/api/recipes`);

        if (!response.ok) {
            throw new Error(`Server returned status ${response.status}`);
        }

        const recipes = await response.json();

        if (!Array.isArray(recipes)) {
            throw new Error("The recipes API did not return a list.");
        }

        const healthyRecipes = recipes.filter(recipe =>
            Number(recipe.category?.id) === HEALTHY_FRESH_CATEGORY_ID
        );

        displayRecipes(healthyRecipes);

    } catch (error) {
        console.error("Error loading healthy recipes:", error);

        recipeCount.textContent = "Unable to load";

        recipeContainer.innerHTML = `
            <div class="error-message">
                We couldn't load the recipes.
                Please check your internet connection and try again.
            </div>
        `;
    }
}

function displayRecipes(recipes) {
    recipeContainer.innerHTML = "";

    recipeCount.textContent =
        `${recipes.length} recipe${recipes.length === 1 ? "" : "s"}`;

    if (recipes.length === 0) {
        recipeContainer.innerHTML = `
            <div class="empty-message">
                <h3>No Healthy & Fresh Recipes Yet</h3>
                <p>
                    We are preparing delicious healthy recipes.
                    Please check back soon!
                </p>
            </div>
        `;
        return;
    }

    recipes.forEach(recipe => {
        const card = document.createElement("article");
        card.className = "recipe-card";

        const image = document.createElement("img");
        image.className = "recipe-image";
        image.alt = recipe.name || "Healthy recipe";
        image.loading = "lazy";

        if (recipe.image) {
            image.src = getImageUrl(recipe.image);

            image.onerror = function () {
                this.style.display = "none";
            };
        } else {
            image.style.display = "none";
        }

        const content = document.createElement("div");
        content.className = "recipe-info";

        const category = document.createElement("span");
        category.className = "recipe-category";
        category.textContent = "HEALTHY & FRESH";

        const title = document.createElement("h3");
        title.textContent = recipe.name || "Untitled Recipe";

        const description = document.createElement("p");
        description.textContent =
            recipe.description ||
            "Discover this delicious healthy recipe.";

        const meta = document.createElement("div");
        meta.className = "recipe-meta";

        const prepTime = document.createElement("span");
        prepTime.textContent = `Prep: ${recipe.prepTime ?? "-"} min`;

        const cookTime = document.createElement("span");
        cookTime.textContent = `Cook: ${recipe.cookTime ?? "-"} min`;

        meta.append(prepTime, cookTime);

        // View Recipe link
        const viewLink = document.createElement("a");
        viewLink.className = "view-recipe";
        viewLink.textContent = "View Recipe →";

        if (recipe.id) {
            viewLink.href =
    `recipe-details.html?id=${encodeURIComponent(recipe.id)}&from=healthy`;
        } else {
            viewLink.textContent = "Recipe unavailable";
        }

        content.append(category, title, description, meta, viewLink);
        card.append(image, content);

        recipeContainer.appendChild(card);
    });
}

function getImageUrl(imagePath) {
    if (
        imagePath.startsWith("http://") ||
        imagePath.startsWith("https://")
    ) {
        return imagePath;
    }

    if (imagePath.startsWith("/")) {
        return `${API_BASE_URL}${imagePath}`;
    }

    if (imagePath.startsWith("images/")) {
        return `${API_BASE_URL}/${imagePath}`;
    }

    return `${API_BASE_URL}/images/${imagePath}`;
}