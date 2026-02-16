const state = {
  products: [],
  cart: [],
  activeCategory: null,
  searchTerm: ""
};

const productosContainer = document.getElementById("productos");
const cartItems = document.getElementById("cartItems");
const cartTotal = document.getElementById("cartTotal");
const cartEmpty = document.getElementById("cartEmpty");
const alertCarga = document.getElementById("alertaCarga");
const searchForm = document.getElementById("searchForm");
const searchInput = document.getElementById("searchInput");
const categoryLinks = document.querySelectorAll("a[data-category]");

// Formatea precios en pesos chilenos.
function formatPrice(value) {
  return new Intl.NumberFormat("es-CL", {
    style: "currency",
    currency: "CLP",
    maximumFractionDigits: 0
  }).format(value);
}

// Construye las tarjetas de productos en el DOM.
function renderProducts(products) {
  productosContainer.innerHTML = "";

  if (products.length === 0) {
    productosContainer.innerHTML =
      '<p class="text-muted">No se encontraron productos con ese criterio.</p>';
    return;
  }

  const fragment = document.createDocumentFragment();

  products.forEach((product) => {
    const col = document.createElement("div");
    col.className = "col-12 col-md-6";

    col.innerHTML = `
      <article class="card h-100">
        <img
          src="${product.image}"
          class="card-img-top"
          alt="${product.name}"
        />
        <div class="card-body d-flex flex-column">
          <h3 class="h6">${product.name}</h3>
          <p class="fw-semibold mb-3">${formatPrice(product.price)}</p>
          <button
            class="btn btn-dark mt-auto"
            data-id="${product.id}"
            type="button"
          >
            Agregar al carrito
          </button>
        </div>
      </article>
    `;

    fragment.appendChild(col);
  });

  productosContainer.appendChild(fragment);
}

// Agrega un producto al carrito y actualiza el resumen.
function addToCart(productId) {
  const product = state.products.find((item) => item.id === productId);
  if (!product) return;

  const existing = state.cart.find((item) => item.id === productId);
  if (existing) {
    existing.quantity += 1;
  } else {
    state.cart.push({ ...product, quantity: 1 });
  }

  renderCart();
}

// Dibuja el resumen del carrito.
function renderCart() {
  cartItems.innerHTML = "";

  if (state.cart.length === 0) {
    cartEmpty.classList.remove("d-none");
    cartTotal.textContent = formatPrice(0);
    return;
  }

  cartEmpty.classList.add("d-none");

  const fragment = document.createDocumentFragment();
  let total = 0;

  state.cart.forEach((item) => {
    total += item.price * item.quantity;

    const li = document.createElement("li");
    li.className = "list-group-item d-flex justify-content-between align-items-center";
    li.innerHTML = `
      <span>${item.name}</span>
      <span class="badge bg-dark rounded-pill">${item.quantity}</span>
    `;

    fragment.appendChild(li);
  });

  cartItems.appendChild(fragment);
  cartTotal.textContent = formatPrice(total);
}

// Filtra productos según la búsqueda.
function handleSearch(event) {
  event.preventDefault();
  state.searchTerm = searchInput.value.trim().toLowerCase();
  renderProducts(getFilteredProducts());
}

// Filtra por categoría y búsqueda.
function getFilteredProducts() {
  return state.products.filter((product) => {
    const matchesCategory =
      !state.activeCategory || product.category === state.activeCategory;
    const matchesSearch =
      state.searchTerm.length === 0 ||
      product.name.toLowerCase().includes(state.searchTerm);
    return matchesCategory && matchesSearch;
  });
}

// Activa o limpia el filtro de categoría.
function handleCategoryFilter(event) {
  event.preventDefault();
  const selectedCategory = event.currentTarget.dataset.category;
  state.activeCategory =
    state.activeCategory === selectedCategory ? null : selectedCategory;

  categoryLinks.forEach((link) => {
    const isActive = link.dataset.category === state.activeCategory;
    link.classList.toggle("active", isActive);
    if (isActive) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  });

  renderProducts(getFilteredProducts());
}

// Carga los productos desde el archivo JSON local.
async function fetchProducts() {
  try {
    const response = await fetch("assets/js/products.json");
    if (!response.ok) {
      throw new Error("Respuesta no válida");
    }

    const data = await response.json();
    state.products = data.products;
    renderProducts(getFilteredProducts());
  } catch (error) {
    alertCarga.classList.remove("d-none");
  }
}

// Evento click para agregar productos al carrito.
productosContainer.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-id]");
  if (!button) return;

  const productId = Number(button.dataset.id);
  addToCart(productId);
});

// Evento submit para el formulario de búsqueda.
searchForm.addEventListener("submit", handleSearch);
categoryLinks.forEach((link) => {
  link.addEventListener("click", handleCategoryFilter);
});

fetchProducts();
