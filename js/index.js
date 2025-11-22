// inputs
let rowData = document.getElementById("rowData");
let searchContainer = document.getElementById("searchContainer");
let submitBtn;

let loadingScreen = document.querySelector(".loading-screen");
let innerLoadingScreen = document.querySelector(".inner-loading-screen");
let sideNavMenu = document.querySelector(".side-nav-menu");
sideNavMenu.style.transition = "left 0.7s ease";

let openCloseIcons = document.querySelectorAll(".open-close-icon");
let linksListItems = document.querySelectorAll(".links li");

function setTransition(el, property, duration) {
  el.style.transition = property + " " + duration + "ms";
}
function animateElement(el, properties, duration) {
  return new Promise(function (resolve) {
    var props = Object.keys(properties);
    var propStr = props
      .map(function (p) {
        return p.replace(/([A-Z])/g, "-$1").toLowerCase();
      })
      .join(", ");
    el.style.transition = propStr + " " + duration + "ms";
    void el.offsetWidth;
    props.forEach(function (p) {
      el.style[p] = properties[p];
    });
    setTimeout(function () {
      resolve();
    }, duration);
  });
}
function fadeIn(el, duration) {
  return new Promise(function (resolve) {
    el.style.opacity = el.style.opacity || 0;
    el.style.display = el.style.display === "none" ? "" : el.style.display;
    setTransition(el, "opacity", duration);
    void el.offsetWidth;
    el.style.opacity = 1;
    setTimeout(function () {
      resolve();
    }, duration);
  });
}
function fadeOut(el, duration) {
  return new Promise(function (resolve) {
    el.style.opacity = el.style.opacity || 1;
    setTransition(el, "opacity", duration);
    void el.offsetWidth;
    el.style.opacity = 0;
    setTimeout(function () {
      el.style.display = "none";
      resolve();
    }, duration);
  });
}
function safeFadeOut(selectorOrEl, duration) {
  var el =
    typeof selectorOrEl === "string"
      ? document.querySelector(selectorOrEl)
      : selectorOrEl;
  if (!el) return Promise.resolve();
  return fadeOut(el, duration);
}
function safeFadeIn(selectorOrEl, duration) {
  var el =
    typeof selectorOrEl === "string"
      ? document.querySelector(selectorOrEl)
      : selectorOrEl;
  if (!el) return Promise.resolve();
  if (el.style.display === "none" || getComputedStyle(el).display === "none") {
    el.style.display = "";
    el.style.opacity = 0;
  }
  return fadeIn(el, duration);
}
window.addEventListener("DOMContentLoaded", function () {
  searchByName("").then(function () {
    safeFadeOut(loadingScreen, 500).then(function () {
      document.body.style.overflow = "visible";
    });
  });
});

// side vav
function openSideNav() {
  if (!sideNavMenu) return;
  sideNavMenu.style.left = "0px";
  openCloseIcons.forEach(function (icon) {
    icon.classList.remove("fa-align-justify");
    icon.classList.add("fa-x");
  });
  for (let i = 0; i < Math.min(linksListItems.length, 5); i++) {
    (function (idx) {
      setTimeout(function () {
        linksListItems[idx].style.top = "0px";
        linksListItems[idx].style.transition = "top " + (idx + 5) * 200 + "ms";
      }, 0);
    })(i);
  }
}
function closeSideNav() {
  if (!sideNavMenu) return;
  var navTab = sideNavMenu.querySelector(".nav-tab");
  var boxWidth = navTab ? navTab.offsetWidth : sideNavMenu.offsetWidth;
  sideNavMenu.style.left = -boxWidth + "px";
  openCloseIcons.forEach(function (icon) {
    icon.classList.add("fa-align-justify");
    icon.classList.remove("fa-x");
  });
  linksListItems.forEach(function (li) {
    li.style.top = "300px";
    li.style.transition = "top 500ms";
  });
}

closeSideNav();
var sideNavOpenCloseEls = document.querySelectorAll(
  ".side-nav-menu i.open-close-icon"
);
sideNavOpenCloseEls.forEach(function (el) {
  el.addEventListener("click", function () {
    var left = getComputedStyle(sideNavMenu).left;
    if (left === "0px") closeSideNav();
    else openSideNav();
  });
});

// display neals
function displayMeals(arr) {
  var cartoona = "";
  for (var i = 0; i < arr.length; i++) {
    cartoona +=
      '\n        <div class="p-2">\n                <div onclick="getMealDetails(\'' +
      arr[i].idMeal +
      '\')" class="meal relative overflow-hidden rounded-md cursor-pointer group">\n                    <img class="w-full" src="' +
      arr[i].strMealThumb +
      '" alt="">\n                    <div class="meal-layer absolute inset-0 flex items-center justify-center bg-white/80 text-black p-2 translate-y-full group-hover:translate-y-0 transition-all duration-500">\n                        <h3 class="text-center text-xl font-semibold">' +
      arr[i].strMeal +
      "</h3>\n                    </div>\n                </div>\n        </div>\n        ";
  }
  rowData.innerHTML = cartoona;
}

// getCategories
async function getCategories() {
  rowData.classList.remove("w-full", "max-w-4xl", "mx-auto");

  rowData.classList.add(
    "grid",
    "grid-cols-1",
    "md:grid-cols-4",
    "gap-6",
    "py-10"
  );

  rowData.innerHTML = "";
  if (innerLoadingScreen) await safeFadeIn(innerLoadingScreen, 300);
  searchContainer.innerHTML = "";
  let response = await fetch(
    `https://www.themealdb.com/api/json/v1/1/categories.php`
  );
  response = await response.json();
  displayCategories(response.categories);
  if (innerLoadingScreen) await safeFadeOut(innerLoadingScreen, 300);
}

// displayCategories
function displayCategories(arr) {
  var cartoona = "";
  for (var i = 0; i < arr.length; i++) {
    cartoona +=
      '\n        <div class="p-2">\n                <div onclick="getCategoryMeals(\'' +
      arr[i].strCategory +
      '\')" class="meal relative overflow-hidden rounded-md cursor-pointer group">\n                    <img class="w-full" src="' +
      arr[i].strCategoryThumb +
      '" alt="">\n                    <div class="meal-layer absolute inset-0 text-center text-black p-4 bg-white/80 flex flex-col items-center justify-center translate-y-full group-hover:translate-y-0 transition-all duration-500">\n                        <h3 class="text-lg font-semibold mb-2">' +
      arr[i].strCategory +
      "</h3>\n                        <p class='text-sm'>" +
      arr[i].strCategoryDescription.split(" ").slice(0, 20).join(" ") +
      "</p>\n                    </div>\n                </div>\n        </div>\n        ";
  }
  rowData.innerHTML = cartoona;
}

// getArea
async function getArea() {
  rowData.classList.remove("w-full", "max-w-4xl", "mx-auto");

  rowData.classList.add(
    "grid",
    "grid-cols-1",
    "md:grid-cols-4",
    "gap-6",
    "py-10"
  );

  rowData.innerHTML = "";
  if (innerLoadingScreen) await safeFadeIn(innerLoadingScreen, 300);
  searchContainer.innerHTML = "";
  let respone = await fetch(
    `https://www.themealdb.com/api/json/v1/1/list.php?a=list`
  );
  respone = await respone.json();
  displayArea(respone.meals);
  if (innerLoadingScreen) await safeFadeOut(innerLoadingScreen, 300);
}

// displayArea
function displayArea(arr) {
  var cartoona = "";
  for (var i = 0; i < arr.length; i++) {
    cartoona +=
      '\n        <div class="p-2">\n                <div onclick="getAreaMeals(\'' +
      arr[i].strArea +
      '\')" class="rounded-md text-center cursor-pointer p-4 bg-white/5">\n                        <i class="fa-solid fa-house-laptop fa-4x"></i>\n                        <h3 class="mt-2">' +
      arr[i].strArea +
      "</h3>\n                </div>\n        </div>\n        ";
  }
  rowData.innerHTML = cartoona;
}

// getIngredients
async function getIngredients() {
  rowData.classList.remove("w-full", "max-w-4xl", "mx-auto");

  rowData.classList.add(
    "grid",
    "grid-cols-1",
    "md:grid-cols-4",
    "gap-6",
    "py-10"
  );

  rowData.innerHTML = "";
  if (innerLoadingScreen) await safeFadeIn(innerLoadingScreen, 300);
  searchContainer.innerHTML = "";
  let respone = await fetch(
    `https://www.themealdb.com/api/json/v1/1/list.php?i=list`
  );
  respone = await respone.json();
  displayIngredients(respone.meals.slice(0, 20));
  if (innerLoadingScreen) await safeFadeOut(innerLoadingScreen, 300);
}

// displayIngredients
function displayIngredients(arr) {
  var cartoona = "";
  for (var i = 0; i < arr.length; i++) {
    cartoona +=
      '\n        <div class="p-2">\n                <div onclick="getIngredientsMeals(\'' +
      arr[i].strIngredient +
      '\')" class="rounded-md text-center cursor-pointer p-4 bg-white/5">\n                        <i class="fa-solid fa-drumstick-bite fa-4x"></i>\n                        <h3 class="mt-2">' +
      arr[i].strIngredient +
      "</h3>\n                        <p class='text-sm'>" +
      (arr[i].strDescription
        ? arr[i].strDescription.split(" ").slice(0, 20).join(" ")
        : "") +
      "</p>\n                </div>\n        </div>\n        ";
  }
  rowData.innerHTML = cartoona;
}

// getCategoryMeals
async function getCategoryMeals(category) {
  rowData.innerHTML = "";
  if (innerLoadingScreen) await safeFadeIn(innerLoadingScreen, 300);
  let response = await fetch(
    `https://www.themealdb.com/api/json/v1/1/filter.php?c=${category}`
  );
  response = await response.json();
  displayMeals(response.meals ? response.meals.slice(0, 20) : []);
  if (innerLoadingScreen) await safeFadeOut(innerLoadingScreen, 300);
}
// getAreaMeals
async function getAreaMeals(area) {
  rowData.innerHTML = "";
  if (innerLoadingScreen) await safeFadeIn(innerLoadingScreen, 300);
  let response = await fetch(
    `https://www.themealdb.com/api/json/v1/1/filter.php?a=${area}`
  );
  response = await response.json();
  displayMeals(response.meals ? response.meals.slice(0, 20) : []);
  if (innerLoadingScreen) await safeFadeOut(innerLoadingScreen, 300);
}
// getIngredientsMeals
async function getIngredientsMeals(ingredients) {
  rowData.innerHTML = "";
  if (innerLoadingScreen) await safeFadeIn(innerLoadingScreen, 300);
  let response = await fetch(
    `https://www.themealdb.com/api/json/v1/1/filter.php?i=${ingredients}`
  );
  response = await response.json();
  displayMeals(response.meals ? response.meals.slice(0, 20) : []);
  if (innerLoadingScreen) await safeFadeOut(innerLoadingScreen, 300);
}
// getMealDetails
async function getMealDetails(mealID) {
  closeSideNav();
  rowData.innerHTML = "";
  if (innerLoadingScreen) await safeFadeIn(innerLoadingScreen, 300);
  searchContainer.innerHTML = "";
  let respone = await fetch(
    `https://www.themealdb.com/api/json/v1/1/lookup.php?i=${mealID}`
  );
  respone = await respone.json();
  displayMealDetails(respone.meals[0]);
  if (innerLoadingScreen) await safeFadeOut(innerLoadingScreen, 300);
}

// displayMealDetails
function displayMealDetails(meal) {
  rowData.className = "flex flex-col md:flex-row gap-10 py-5 items-start";

  let recipes = "";
  for (let i = 1; i <= 20; i++) {
    if (meal[`strIngredient${i}`]) {
      recipes += `<span class="bg-teal-300 text-black px-3 py-1 rounded-md">${
        meal[`strMeasure${i}`]
      } ${meal[`strIngredient${i}`]}</span>`;
    }
  }

  let tags = "";
  if (meal.strTags) {
    tags = meal.strTags
      .split(",")
      .map((t) => `<span class=" px-3 py-1 rounded-md">${t}</span>`)
      .join("");
  }

  rowData.innerHTML = `
    <div class="w-full md:w-[350px]">
      <img src="${meal.strMealThumb}" 
           class="w-full rounded-lg shadow-lg object-cover" 
           alt="">
      <h2 class="text-3xl font-bold mt-3">${meal.strMeal}</h2>
    </div>

    <div class="flex-1 text-white leading-relaxed text-xl">
      <h2 class="text-3xl font-bold mb-4">Instructions</h2>
      <p class="mb-4 text-sm">${meal.strInstructions}</p>

      <p class="text-3xl font-bold">Area :
          <span class="text-3xl font-bold ">${meal.strArea}</span>
      </p>

      <p class="text-3xl font-bold mt-2">Category :
          <span class="text-3xl font-bold mt-2">${meal.strCategory}</span>
      </p>

      <h3 class="text-3xl font-bold mt-2">Recipes :</h3>
      <div class="flex flex-wrap text-md px-3 py-2  gap-3 mt-4">
          ${recipes}
      </div>

      <h3 class="text-3xl font-bold mt-4">Tags :</h3>

      ${
        tags
          ? `<div class="inline-block bg-orange-600 mt-3  rounded-md">
        ${tags}
     </div>`
          : ""
      }
      <div class="mt-6 flex gap-4">
        <a href="${meal.strSource}" target="_blank"
           class="bg-green-600 hover:bg-green-700  px-6 py-2 rounded-md text-white text-lg">
           Source
        </a>
        <a href="${meal.strYoutube}" target="_blank"
           class="bg-red-600 hover:bg-red-700 px-6 py-2 rounded-md text-white text-lg">
           Youtube
        </a>
      </div>
    </div>
  `;
}

// showSearchInputs
function showSearchInputs() {
  searchContainer.innerHTML =
    '\n    <div class="grid grid-cols-1 md:grid-cols-2 gap-4 py-4 ">\n        <div>\n            <input onkeyup="searchByName(this.value)" class="w-full bg-transparent text-[var(--yummy-text)] border border-white/10 p-2 rounded" type="text" placeholder="Search By Name">\n        </div>\n        <div>\n            <input onkeyup="searchByFLetter(this.value)" maxlength="1" class="w-full bg-transparent text-[var(--yummy-text)] border border-white/10 p-2 rounded" type="text" placeholder="Search By First Letter">\n        </div>\n    </div>';
  rowData.innerHTML = "";
}

// searchByName
async function searchByName(term) {
  rowData.classList.remove("w-full", "max-w-4xl", "mx-auto");

  rowData.classList.add(
    "grid",
    "grid-cols-1",
    "md:grid-cols-4",
    "gap-6",
    "py-10"
  );

  closeSideNav();
  rowData.innerHTML = "";
  if (innerLoadingScreen) await safeFadeIn(innerLoadingScreen, 300);
  let response = await fetch(
    `https://www.themealdb.com/api/json/v1/1/search.php?s=${term}`
  );
  response = await response.json();
  response.meals ? displayMeals(response.meals) : displayMeals([]);
  if (innerLoadingScreen) await safeFadeOut(innerLoadingScreen, 300);
}

// searchByFLetter
async function searchByFLetter(term) {
  rowData.classList.remove("w-full", "max-w-4xl", "mx-auto");

  rowData.classList.add(
    "grid",
    "grid-cols-1",
    "md:grid-cols-4",
    "gap-6",
    "py-10"
  );

  closeSideNav();
  rowData.innerHTML = "";
  if (innerLoadingScreen) await safeFadeIn(innerLoadingScreen, 300);
  term == "" ? (term = "a") : "";
  let response = await fetch(
    `https://www.themealdb.com/api/json/v1/1/search.php?f=${term}`
  );
  response = await response.json();
  response.meals ? displayMeals(response.meals) : displayMeals([]);
  if (innerLoadingScreen) await safeFadeOut(innerLoadingScreen, 300);
}

// showContacts
function showContacts() {
  rowData.classList.remove(
    "grid",
    "grid-cols-1",
    "md:grid-cols-4",
    "gap-6",
    "py-10"
  );

  rowData.classList.add("w-full", "max-w-4xl", "mx-auto");
  rowData.innerHTML = `
    <div class="min-h-screen flex items-center justify-center px-4">
      <div class="w-full max-w-3xl">

        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">

          <div>
            <input id="nameInput" onkeyup="inputsValidation()"
              type="text"
              class="w-full p-3 rounded bg-gray-800 text-white border border-gray-700"
              placeholder="Enter Your Name">
            <div id="nameAlert" class="hidden mt-2 bg-red-600 text-white p-2 rounded">
              Special characters and numbers not allowed
            </div>
          </div>

          <div>
            <input id="emailInput" onkeyup="inputsValidation()"
              type="email"
              class="w-full p-3 rounded bg-gray-800 text-white border border-gray-700"
              placeholder="Enter Your Email">
            <div id="emailAlert" class="hidden mt-2 bg-red-600 text-white p-2 rounded">
              Email not valid *example@yyy.zzz
            </div>
          </div>

          <div>
            <input id="phoneInput" onkeyup="inputsValidation()"
              type="text"
              class="w-full p-3 rounded bg-gray-800 text-white border border-gray-700"
              placeholder="Enter Your Phone">
            <div id="phoneAlert" class="hidden mt-2 bg-red-600 text-white p-2 rounded">
              Enter valid phone number
            </div>
          </div>

          <div>
            <input id="ageInput" onkeyup="inputsValidation()"
              type="number"
              class="w-full p-3 rounded bg-gray-800 text-white border border-gray-700"
              placeholder="Enter Your Age">
            <div id="ageAlert" class="hidden mt-2 bg-red-600 text-white p-2 rounded">
              Enter valid age
            </div>
          </div>

          <div>
            <input id="passwordInput" onkeyup="inputsValidation()"
              type="password"
              class="w-full p-3 rounded bg-gray-800 text-white border border-gray-700"
              placeholder="Enter Your Password">
            <div id="passwordAlert" class="hidden mt-2 bg-red-600 text-white p-2 rounded">
              Minimum 8 chars, one letter & one number
            </div>
          </div>

          <div>
            <input id="repasswordInput" onkeyup="inputsValidation()"
              type="password"
              class="w-full p-3 rounded bg-gray-800 text-white border border-gray-700"
              placeholder="Re-enter Password">
            <div id="repasswordAlert" class="hidden mt-2 bg-red-600 text-white p-2 rounded">
              Password does not match
            </div>
          </div>

        </div>

        <button id="submitBtn" disabled
          class="mt-6 w-full bg-red-600 hover:bg-red-700 transition p-3 rounded text-white">
          Submit
        </button>

      </div>
    </div>
  `;

  submitBtn = document.getElementById("submitBtn");

  document.getElementById("nameInput").addEventListener("focus", function () {
    nameInputTouched = true;
  });
  document.getElementById("emailInput").addEventListener("focus", function () {
    emailInputTouched = true;
  });
  document.getElementById("phoneInput").addEventListener("focus", function () {
    phoneInputTouched = true;
  });
  document.getElementById("ageInput").addEventListener("focus", function () {
    ageInputTouched = true;
  });
  document
    .getElementById("passwordInput")
    .addEventListener("focus", function () {
      passwordInputTouched = true;
    });
  document
    .getElementById("repasswordInput")
    .addEventListener("focus", function () {
      repasswordInputTouched = true;
    });
}

var nameInputTouched = false;
var emailInputTouched = false;
var phoneInputTouched = false;
var ageInputTouched = false;
var passwordInputTouched = false;
var repasswordInputTouched = false;
// inputsValidation
function inputsValidation() {
  if (nameInputTouched) {
    if (nameValidation()) {
      document.getElementById("nameAlert").classList.add("hidden");
    } else {
      document.getElementById("nameAlert").classList.remove("hidden");
    }
  }
  if (emailInputTouched) {
    if (emailValidation()) {
      document.getElementById("emailAlert").classList.add("hidden");
    } else {
      document.getElementById("emailAlert").classList.remove("hidden");
    }
  }
  if (phoneInputTouched) {
    if (phoneValidation()) {
      document.getElementById("phoneAlert").classList.add("hidden");
    } else {
      document.getElementById("phoneAlert").classList.remove("hidden");
    }
  }
  if (ageInputTouched) {
    if (ageValidation()) {
      document.getElementById("ageAlert").classList.add("hidden");
    } else {
      document.getElementById("ageAlert").classList.remove("hidden");
    }
  }
  if (passwordInputTouched) {
    if (passwordValidation()) {
      document.getElementById("passwordAlert").classList.add("hidden");
    } else {
      document.getElementById("passwordAlert").classList.remove("hidden");
    }
  }
  if (repasswordInputTouched) {
    if (repasswordValidation()) {
      document.getElementById("repasswordAlert").classList.add("hidden");
    } else {
      document.getElementById("repasswordAlert").classList.remove("hidden");
    }
  }
  if (
    nameValidation() &&
    emailValidation() &&
    phoneValidation() &&
    ageValidation() &&
    passwordValidation() &&
    repasswordValidation()
  ) {
    submitBtn.removeAttribute("disabled");
  } else {
    submitBtn.setAttribute("disabled", true);
  }
}

function nameValidation() {
  return /^[a-zA-Z ]+$/.test(document.getElementById("nameInput").value);
}
function emailValidation() {
  return /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/.test(
    document.getElementById("emailInput").value
  );
}
function phoneValidation() {
  return /^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/.test(
    document.getElementById("phoneInput").value
  );
}
function ageValidation() {
  return /^(0?[1-9]|[1-9][0-9]|[1][1-9][1-9]|200)$/.test(
    document.getElementById("ageInput").value
  );
}
function passwordValidation() {
  return /^(?=.*\d)(?=.*[a-z])[0-9a-zA-Z]{8,}$/.test(
    document.getElementById("passwordInput").value
  );
}
function repasswordValidation() {
  return (
    document.getElementById("repasswordInput").value ==
    document.getElementById("passwordInput").value
  );
}
