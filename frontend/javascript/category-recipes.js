
const API_BASE_URL = "https://myrecipesb.onrender.com";

document.addEventListener("DOMContentLoaded", loadCategoryRecipes);

async function loadCategoryRecipes() {
    const container = document.getElementById("recipeContainer");

    if (!container) {
        console.error("recipeContainer was not found.");
        return;
    }

    // Read category ID from the page URL.
    const params = new URLSearchParams(window.location.search);
    const categoryId = params.get("categoryId");

    if (!categoryId) {
        container.textContent = "Category not specified.";
        return;
    }

    try {
        container.textContent = "Loading recipes...";

        const response = await fetch(
            `${API_BASE_URL}/api/recipes/category/${categoryId}`
        );

        if (!response.ok) {
            throw new Error("Unable to load category recipes.");
        }

        const recipes = await response.json();

        displayRecipes(recipes, container);

    } catch (error) {
        console.error(error);
        container.textContent = "Could not load recipes. Please try again.";
    }
}

function displayRecipes(recipes, container) {
    container.innerHTML = "";

    if (!recipes || recipes.length === 0) {
        container.textContent = "No recipes available in this category yet.";
        return;
    }

    recipes.forEach(recipe => {
        const card = document.createElement("div");
        card.className = "recipe-card";

        const image = document.createElement("img");
        const imagePath = recipe.image;

        image.src = imagePath.startsWith("http")
            ? imagePath
            : `${API_BASE_URL}${imagePath}`;

        image.alt = recipe.name;
        image.className = "recipe-image";

        const title = document.createElement("h3");
        title.textContent = recipe.name;

        const description = document.createElement("p");
        description.textContent = recipe.description;

        const button = document.createElement("button");
        button.textContent = "View Recipe";

        button.addEventListener("click", () => {
            window.location.href =
                `recipe-details.html?id=${recipe.id}`;
        });

        card.append(image, title, description, button);
        container.appendChild(card);
    });
}
