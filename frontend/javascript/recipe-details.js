
const API_BASE = "https://myrecipesb.onrender.com";

document.addEventListener("DOMContentLoaded", loadRecipeDetails);

async function loadRecipeDetails() {
    const params = new URLSearchParams(window.location.search);
    const recipeId = params.get("id");
    const fromPage = params.get("from");

    setBackLink(fromPage);

    const loading = document.getElementById("loadingMessage");
    const error = document.getElementById("errorMessage");
    const content = document.getElementById("recipeContent");

    if (!recipeId || !/^\d+$/.test(recipeId)) {
        showError();
        return;
    }

    try {
        const response = await fetch(
            `${API_BASE}/api/recipes/${encodeURIComponent(recipeId)}`
        );

        if (!response.ok) {
            throw new Error("Recipe could not be found.");
        }

        const recipe = await response.json();

        if (!recipe || !recipe.id) {
            throw new Error("Invalid recipe information.");
        }

        displayRecipe(recipe);

        loading.hidden = true;
        content.hidden = false;

    } catch (err) {
        console.error("Recipe details error:", err);
        showError();
    }
}

function setBackLink(fromPage) {
    const backLink = document.getElementById("backLink");
    if (!backLink) return;

    // Map the "from" key to the actual category HTML page.
    const categoryPages = {
        breakfast: "breakfast.html",
        baking: "baking.html",
        mainmeals: "mainmeals.html",
        healthy: "healthy.html",
        quickmeals: "quickmeals.html",
        dessert: "dessert.html"
    };

    //  labels per category
    const categoryLabels = {
        breakfast: "Back to Breakfast",
        baking: "Back to Baking",
        mainmeals: "Back to Main Meals",
        healthy: "Back to Healthy & Fresh",
        quickmeals: "Back to Quick & Easy",
        dessert: "Back to Desserts"
    };

    if (fromPage && categoryPages[fromPage]) {
        backLink.href = categoryPages[fromPage];
        backLink.textContent = `← ${categoryLabels[fromPage] || "Back to Recipes"}`;
        return;
    }

    // Fallback: use the browser referrer if it's a known category page.
    const referrer = document.referrer;
    const knownPages = Object.values(categoryPages);
    const matchedPage = knownPages.find(page => referrer.endsWith(page));

    if (matchedPage) {
        backLink.href = matchedPage;
        backLink.textContent = "← Back to Recipes";
    } else {
        // Final fallback: go to the home page recipes section.
        backLink.href = "index.html#recipes";
        backLink.textContent = "← Back to All Recipes";
    }
}

function displayRecipe(recipe) {
    document.title = `${recipe.name || "Recipe"} | My Recipe Kitchen`;

    document.getElementById("recipeName").textContent =
        recipe.name || "Untitled Recipe";

    document.getElementById("recipeDescription").textContent =
        recipe.description || "A delicious recipe from My Recipe Kitchen.";

    document.getElementById("prepTime").textContent =
        formatMinutes(recipe.prepTime);

    document.getElementById("cookTime").textContent =
        formatMinutes(recipe.cookTime);

    document.getElementById("servings").textContent =
        recipe.servings ?? "-";

    document.getElementById("recipeCategory").textContent =
        recipe.category?.name || "RECIPE";
    setBreadcrumbCategory(recipe.category);

    
    // Main recipe image
    const recipeImage = document.getElementById("recipeImage");

    if (recipe.image) {
        recipeImage.src = getImageUrl(recipe.image);
        recipeImage.alt = recipe.name || "Recipe image";
    } else {
        recipeImage.style.display = "none";
    }

    displayIngredients(recipe);
    displayInstructions(recipe.instructions);
}

function displayIngredients(recipe) {
    const container = document.getElementById("ingredientsContainer");
    container.innerHTML = "";

    const ingredients = getIngredients(recipe);

    if (ingredients.length === 0) {
        container.innerHTML = `
            <div class="message">
                No ingredients were returned for this recipe.
            </div>
        `;
        return;
    }

    ingredients.forEach(item => {
        const ingredient = item.ingredient || item;
        const name =
            ingredient.name ||
            ingredient.ingredientName ||
            ingredient.iName ||
            ingredient.i_name ||
            item.name ||
            "Ingredient";

        const quantity = item.quantity ?? "";
        const unit = item.unit ?? "";

        const image = ingredient.image
            ? getImageUrl(ingredient.image)
            : "";

        const card = document.createElement("div");
        card.className = "ingredient-card";

        const imageElement = image
            ? `
                <img
                    class="ingredient-image"
                    src="${escapeHTML(image)}"
                    alt="${escapeHTML(name)}"
                    onerror="this.style.display='none'"
                >
              `
            : `
                <div class="ingredient-placeholder">Ingredient</div>
              `;

        card.innerHTML = `
            ${imageElement}

            <div class="ingredient-info">
                <h3>${escapeHTML(name)}</h3>
                <p>${escapeHTML(`${quantity} ${unit}`.trim() || "As needed")}</p>
            </div>
        `;

        container.appendChild(card);
    });
}

function getIngredients(recipe) {
    return Array.isArray(recipe.recipeIngredients)
        ? recipe.recipeIngredients
        : [];
}

function displayInstructions(instructions) {
    const container = document.getElementById("instructionsContainer");
    container.innerHTML = "";

    if (!instructions || !String(instructions).trim()) {
        container.innerHTML = `
            <div class="message">
                No cooking instructions are available for this recipe.
            </div>
        `;
        return;
    }

    // Split instructions into numbered steps when separated by new lines.
    const steps = String(instructions)
        .split(/\r?\n/)
        .map(step => step.trim())
        .filter(step => step.length > 0);

    steps.forEach((step, index) => {
        const stepElement = document.createElement("div");
        stepElement.className = "instruction-step";

        stepElement.innerHTML = `
            <div class="step-number">${index + 1}</div>
            <p>${escapeHTML(step)}</p>
        `;

        container.appendChild(stepElement);
    });
}

function formatMinutes(value) {
    if (value === null || value === undefined || value === "") {
        return "-";
    }

    return `${value} min`;
}

function getImageUrl(path) {
    if (/^https?:\/\//i.test(path)) {
        return path;
    }

    return `${API_BASE}${path.startsWith("/") ? "" : "/"}${path}`;
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

function showError() {
    document.getElementById("loadingMessage").hidden = true;
    document.getElementById("recipeContent").hidden = true;
    document.getElementById("errorMessage").hidden = false;
}

function setBreadcrumbCategory(category) {
    const breadcrumb = document.getElementById("breadcrumbCategory");
    if (!breadcrumb || !category) return;

    const categoryPages = {
        1: "mainmeals.html",
        2: "healthy.html",
        3: "dessert.html",
        4: "breakfast.html",
        5: "quickmeals.html",
        6: "baking.html"
    };

    const categoryNames = {
        1: "Main Meals",
        2: "Healthy & Fresh",
        3: "Desserts",
        4: "Breakfast",
        5: "Quick & Easy",
        6: "Baking"
    };

    const id = Number(category.id);

    breadcrumb.href = categoryPages[id] || "index.html#recipes";
    breadcrumb.textContent =
        categoryNames[id] || category.name || "Recipes";
}