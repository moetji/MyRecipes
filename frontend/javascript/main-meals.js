const API_BASE_URL = "https://myrecipesb.onrender.com";
const MAIN_MEALS_CATEGORY_ID = 1;

const recipeContainer = document.getElementById("recipeContainer");
const recipeSearch    = document.getElementById("recipeSearch");
const recipeCount     = document.getElementById("recipeCount");
const loadingMessage  = document.getElementById("loadingMessage");
const errorMessage    = document.getElementById("errorMessage");
const emptyMessage    = document.getElementById("emptyMessage");

let mainMealRecipes = [];

document.addEventListener("DOMContentLoaded", () => {
    const yearElement = document.getElementById("currentYear");
    if (yearElement) {
        yearElement.textContent = new Date().getFullYear();
    }

    loadMainMealRecipes();

    if (recipeSearch) {
        recipeSearch.addEventListener("input", searchRecipes);
    }
});

async function loadMainMealRecipes() {
    try {
        if (loadingMessage) loadingMessage.hidden = false;
        if (errorMessage)   errorMessage.hidden  = true;
        if (emptyMessage)   emptyMessage.hidden  = true;

        const response = await fetch(`${API_BASE_URL}/api/recipes`);

        if (!response.ok) {
            throw new Error(`Server returned status ${response.status}`);
        }

        const recipes = await response.json();

        if (!Array.isArray(recipes)) {
            throw new Error("The recipes API did not return a list.");
        }

        mainMealRecipes = recipes.filter(recipe =>
            Number(recipe.category?.id) === MAIN_MEALS_CATEGORY_ID
        );

        if (loadingMessage) loadingMessage.hidden = true;

        displayRecipes(mainMealRecipes);

    } catch (error) {
        console.error("Error loading main meal recipes:", error);

        if (loadingMessage) loadingMessage.hidden = true;
        if (recipeCount)    recipeCount.textContent = "Unable to load";

        if (errorMessage) {
            errorMessage.textContent =
                "We couldn't load the recipes. Please check your connection and try again.";
            errorMessage.hidden = false;
        }
    }
}

function displayRecipes(recipes) {
    recipeContainer.innerHTML = "";

    if (recipeCount) {
        recipeCount.textContent =
            `${recipes.length} recipe${recipes.length === 1 ? "" : "s"}`;
    }

    if (recipes.length === 0) {
        if (emptyMessage) emptyMessage.hidden = false;
        return;
    }

    if (emptyMessage) emptyMessage.hidden = true;

    recipes.forEach(recipe => {
        const card = document.createElement("article");
        card.className = "recipe-card";

        const image = document.createElement("img");
        image.className = "recipe-image";
        image.alt = recipe.name || "Main meal recipe";
        image.loading = "lazy";

        if (recipe.image) {
            image.src = getImageUrl(recipe.image);
            image.onerror = function () { this.style.display = "none"; };
        } else {
            image.style.display = "none";
        }

        const content = document.createElement("div");
        content.className = "recipe-content";

        const category = document.createElement("span");
        category.className = "recipe-category";
        category.textContent = "MAIN MEALS";

        const title = document.createElement("h3");
        title.textContent = recipe.name || "Untitled Recipe";

        const description = document.createElement("p");
        description.className = "recipe-description";
        description.textContent =
            recipe.description || "Discover this delicious homemade recipe.";

        const details = document.createElement("div");
        details.className = "recipe-details";

        const prepTime = document.createElement("span");
        prepTime.textContent = `Prep: ${recipe.prepTime ?? "-"} min`;

        const cookTime = document.createElement("span");
        cookTime.textContent = `Cook: ${recipe.cookTime ?? "-"} min`;

        details.append(prepTime, cookTime);

        const viewLink = document.createElement("a");
        viewLink.className = "view-recipe";
        viewLink.textContent = "View Recipe →";

        if (recipe.id) {
            viewLink.href =
                `recipe-details.html?id=${encodeURIComponent(recipe.id)}&from=mainmeals`;
        } else {
            viewLink.textContent = "Recipe unavailable";
        }

        content.append(category, title, description, details, viewLink);
        card.append(image, content);
        recipeContainer.appendChild(card);
    });
}

function getImageUrl(imagePath) {
    if (imagePath.startsWith("http://") ||
        imagePath.startsWith("https://")) {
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

function searchRecipes() {
    if (!recipeSearch) return;

    const searchTerm = recipeSearch.value.toLowerCase().trim();

    const filteredRecipes = mainMealRecipes.filter(recipe => {
        const name = (recipe.name || "").toLowerCase();
        const description = (recipe.description || "").toLowerCase();
        return name.includes(searchTerm) || description.includes(searchTerm);
    });

    displayRecipes(filteredRecipes);
}