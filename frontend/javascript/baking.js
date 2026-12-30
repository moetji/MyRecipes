
const API_BASE_URL = "https://myrecipesb.onrender.com";
const BAKING_CATEGORY_ID = 6;

const recipeContainer = document.getElementById("recipeContainer");
const recipeCount = document.getElementById("recipeCount");

document.addEventListener("DOMContentLoaded", loadBakingRecipes);

async function loadBakingRecipes() {
    try {
        recipeContainer.innerHTML = `
            <div class="loading-message">
                Loading baking recipes...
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

        const bakingRecipes = recipes.filter(recipe =>
            Number(recipe.category?.id) === BAKING_CATEGORY_ID
        );

        displayRecipes(bakingRecipes);

    } catch (error) {
        console.error("Error loading baking recipes:", error);

        recipeCount.textContent = "Unable to load";

        recipeContainer.innerHTML = `
            <div class="error-message">
                Unable to load baking recipes.
                Please try again later.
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
                No baking recipes have been added yet.
                Please check back soon!
            </div>
        `;
        return;
    }

    recipes.forEach(recipe => {
        const card = document.createElement("article");
        card.className = "recipe-card";

        // Recipe image
        const image = document.createElement("img");
        image.className = "recipe-image";
        image.alt = recipe.name || "Baking recipe";
        image.loading = "lazy";

        if (recipe.image) {
            image.src = getImageUrl(recipe.image);

            image.onerror = function () {
                this.style.display = "none";
            };
        } else {
            image.style.display = "none";
        }

        // Recipe information
        const content = document.createElement("div");
        content.className = "recipe-info";

        const category = document.createElement("span");
        category.className = "recipe-category";
        category.textContent = "BAKING";

        const title = document.createElement("h3");
        title.textContent = recipe.name || "Untitled Recipe";

        const description = document.createElement("p");
        description.textContent =
            recipe.description || "Discover this delicious baking recipe.";

        // Preparation and cooking times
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
        viewLink.textContent = "View Recipe";

        if (recipe.id) {
            viewLink.href =
    `recipe-details.html?id=${encodeURIComponent(recipe.id)}&from=baking`;
        } else {
            viewLink.textContent = "Recipe unavailable";
        }

        content.append(
            category,
            title,
            description,
            meta,
            viewLink
        );

        card.append(image, content);
        recipeContainer.appendChild(card);
    });
}

function getImageUrl(imagePath) {
    if (/^https?:\/\//i.test(imagePath)) {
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
