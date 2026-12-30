
const API_URL = "https://myrecipesb.onrender.com/api/recipes/category/4";
const API_BASE_URL = "https://myrecipesb.onrender.com";

const recipeContainer = document.getElementById("recipeContainer");
const recipeCount = document.getElementById("recipeCount");

document.addEventListener("DOMContentLoaded", loadBreakfastRecipes);

async function loadBreakfastRecipes() {
    try {
        recipeContainer.innerHTML = `
            <div class="loading-message">
                Loading breakfast recipes...
            </div>
        `;

        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Could not load breakfast recipes.");
        }

        const recipes = await response.json();

        if (!Array.isArray(recipes) || recipes.length === 0) {
            recipeCount.textContent = "0 recipes";

            recipeContainer.innerHTML = `
                <div class="empty-message">
                    <h3>No breakfast recipes yet</h3>
                    <p>Our kitchen is preparing something delicious.
                    Please check back soon!</p>
                </div>
            `;

            return;
        }

        recipeCount.textContent =
            `${recipes.length} ${recipes.length === 1 ? "recipe" : "recipes"}`;

        recipes.forEach(recipe => {
            const card = document.createElement("article");
            card.className = "recipe-card";

            const image = document.createElement("img");
            image.className = "recipe-image";
            image.alt = recipe.name || "Breakfast recipe";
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
            category.textContent = "BREAKFAST";

            const title = document.createElement("h3");
            title.textContent = recipe.name || "Untitled Recipe";

            const description = document.createElement("p");
            description.textContent =
                recipe.description ||
                "Discover how to prepare this delicious recipe.";

            const meta = document.createElement("div");
            meta.className = "recipe-meta";

            const prepTime = document.createElement("span");
            prepTime.textContent =
                `Prep: ${recipe.prepTime ?? "-"} min`;

            const cookTime = document.createElement("span");
            cookTime.textContent =
                `Cook: ${recipe.cookTime ?? "-"} min`;

            meta.append(prepTime, cookTime);

            // View Recipe link
            const viewLink = document.createElement("a");
            viewLink.className = "view-recipe";
            viewLink.textContent = "View Recipe →";

            if (recipe.id) {
                viewLink.href =
    `recipe-details.html?id=${encodeURIComponent(recipe.id)}&from=breakfast`;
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

    } catch (error) {
        console.error("Breakfast loading error:", error);

        recipeCount.textContent = "Unable to load";

        recipeContainer.innerHTML = `
            <div class="error-message">
                <h3>We couldn't load the recipes.</h3>
                <p>Please check that your Spring Boot backend is running
                and try again.</p>
            </div>
        `;
    }
}

function getImageUrl(imagePath) {
    if (/^https?:\/\//i.test(imagePath)) {
        return imagePath;
    }

    if (imagePath.startsWith("/")) {
        return `${API_BASE_URL}${imagePath}`;
    }

    return `${API_BASE_URL}/${imagePath}`;
}
