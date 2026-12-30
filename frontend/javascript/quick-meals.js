const API_BASE_URL = "https://myrecipesb.onrender.com";
const QUICK_MEALS_CATEGORY_ID = 5;

const recipeContainer = document.getElementById("recipeContainer");
const recipeCount = document.getElementById("recipeCount");

document.addEventListener("DOMContentLoaded", () => {
    loadQuickRecipes();
});

async function loadQuickRecipes() {
    try {
        recipeContainer.innerHTML = `
            <div class="loading-message">
                Loading quick and easy recipes...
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

        const quickRecipes = recipes.filter(recipe =>
            Number(recipe.category?.id) === QUICK_MEALS_CATEGORY_ID
        );

        displayRecipes(quickRecipes);

    } catch (error) {
        console.error("Error loading quick recipes:", error);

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
                <h3>No Quick & Easy Recipes Yet</h3>
                <p>
                    We are preparing delicious quick recipes.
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
        image.alt = recipe.name || "Quick and easy recipe";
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
        category.textContent = "QUICK & EASY";

        const title = document.createElement("h3");
        title.textContent = recipe.name || "Untitled Recipe";

        const description = document.createElement("p");
        description.textContent =
            recipe.description ||
            "Discover this delicious quick and easy recipe.";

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
    `recipe-details.html?id=${encodeURIComponent(recipe.id)}&from=quickmeals`;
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