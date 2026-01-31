let recipesData = [];

// Load recipes
fetch("recipes.json")
  .then(response => response.json())
  .then(data => recipesData = data);

function findRecipes() {
  const inputText = document.getElementById("ingredientInput").value;

  // Ingredients from text input
  const inputIngredients = inputText
    .split(",")
    .map(i => i.trim().toLowerCase())
    .filter(i => i !== "");

  // Ingredients from checkboxes
  const checkboxIngredients = Array.from(
    document.querySelectorAll("input[type=checkbox]:checked")
  ).map(cb => cb.value);

  // Merge both (remove duplicates)
  const selected = [...new Set([...inputIngredients, ...checkboxIngredients])];

  const resultsDiv = document.getElementById("results");
  resultsDiv.innerHTML = "";

  if (selected.length === 0) {
    resultsDiv.innerHTML = "<p>Please enter or select ingredients.</p>";
    return;
  }

  let results = [];

  recipesData.forEach(recipe => {
    const matched = recipe.ingredients.filter(i =>
      selected.includes(i)
    );

    const missing = recipe.ingredients.filter(i =>
      !selected.includes(i)
    );

    const matchPercent = Math.round(
      (matched.length / recipe.ingredients.length) * 100
    );

    if (matched.length > 0) {
      results.push({
        name: recipe.name,
        matched,
        missing,
        steps: recipe.steps,
        matchPercent
      });
    }
  });

  if (results.length === 0) {
    resultsDiv.innerHTML = "<p>No recipes found.</p>";
    return;
  }

  // Best match first
  results.sort((a, b) => b.matchPercent - a.matchPercent);

  results.forEach(recipe => {
    const div = document.createElement("div");
    div.className = "recipe";
    div.innerHTML = `
      <h3>${recipe.name} (${recipe.matchPercent}%)</h3>
      <p><strong>Matched:</strong> ${recipe.matched.join(", ")}</p>
      <p><strong>Missing:</strong> ${recipe.missing.join(", ") || "None"}</p>
      <p><strong>Steps:</strong> ${recipe.steps}</p>
    `;
    resultsDiv.appendChild(div);
  });

  // Unused ingredients
  const used = results.flatMap(r => r.matched);
  const unused = selected.filter(i => !used.includes(i));

  if (unused.length > 0) {
    resultsDiv.innerHTML += `
      <p><strong>Unused ingredients:</strong> ${unused.join(", ")}</p>
    `;
  }
}

/* RESET */
function resetApp() {
  document.getElementById("ingredientInput").value = "";
  document.getElementById("results").innerHTML = "";
}
