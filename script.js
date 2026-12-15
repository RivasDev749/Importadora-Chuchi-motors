
// ======================================
// CHUCHI MOTORS - SISTEMA ADMINISTRATIVO
// ======================================

// BASE DE DATOS LOCAL
let products = JSON.parse(localStorage.getItem("chuchi_products")) || [];
let clients = JSON.parse(localStorage.getItem("chuchi_clients")) || [];
let sales = JSON.parse(localStorage.getItem("chuchi_sales")) || [];
let imports = JSON.parse(localStorage.getItem("chuchi_imports")) || [];

// GUARDAR INFORMACIÓN
function saveData() {
    localStorage.setItem("chuchi_products", JSON.stringify(products));
    localStorage.setItem("chuchi_clients", JSON.stringify(clients));
    localStorage.setItem("chuchi_sales", JSON.stringify(sales));
    localStorage.setItem("chuchi_imports", JSON.stringify(imports));
}

// FORMATO DE MONEDA
function money(value) {
    return "RD$ " + Number(value).toLocaleString("es-DO");
}

// PROTEGER TEXTO MOSTRADO
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

// ======================================
// NAVEGACIÓN
// ======================================

document.querySelectorAll(".nav-link").forEach(button => {
    button.addEventListener("click", () => {
        document.querySelectorAll(".nav-link").forEach(b =>
            b.classList.remove("active")
        );

        button.classList.add("active");
        showPage(button.dataset.page);
    });
});

// CAMBIAR DE SECCIÓN
function showPage(page) {
    const main = document.querySelector(".main-content");

    const pages = {
        dashboard: dashboardHTML,
        inventario: inventoryHTML,
        ventas: salesHTML,
        clientes: clientsHTML,
        importaciones: importsHTML,
        reportes: reportsHTML
    };

    if (!pages[page]) return;

    main.innerHTML = pages[page]();
}

// ======================================
// DASHBOARD
// ======================================

function dashboardHTML() {
    const income = sales.reduce((a, s) => a + Number(s.total), 0);

    return `
    <header class="topbar">
        <div>
            <h1>Panel principal</h1>
            <p>Bienvenido a Chuchi Motors</p>
        </div>
        <span class="status">● Sistema activo</span>
    </header>

    <section class="welcome">
        <h2>Bienvenido a Chuchi Motors</h2>
        <p>Administra tu importadora de motocicletas.</p>
    </section>

    <section class="stats">
        <article class="stat-card">
            <span>Productos registrados</span>
            <h2>${products.length}</h2>
        </article>

        <article class="stat-card">
            <span>Ventas realizadas</span>
            <h2>${sales.length}</h2>
        </article>

        <article class="stat-card">
            <span>Ingresos totales</span>
            <h2>${money(income)}</h2>
        </article>

        <article class="stat-card">
            <span>Clientes registrados</span>
            <h2>${clients.length}</h2>
        </article>
    </section>

    <section class="panel">
        <div class="panel-header">
            <div>
                <h2>Inventario reciente</h2>
                <p>Productos disponibles</p>
            </div>
            <button id="addProduct">+ Agregar producto</button>
        </div>
        ${productTable()}
    </section>
    `;
}

// ======================================
// INVENTARIO
// ======================================

function inventoryHTML() {
    return `
    <header class="topbar">
        <h1>Inventario</h1>
    </header>

    <section class="panel">
        <h2>Registrar producto</h2>

        <form id="productForm">
            <input name="name" placeholder="Nombre del producto" required>

            <select name="category" required>
                <option value="">Seleccionar categoría</option>
                <option>Pasolas</option>
                <option>Motocicletas</option>
                <option>Motores tipo CG</option>
                <option>Repuestos y accesorios</option>
            </select>

            <input name="price" type="number" min="0"
                placeholder="Precio RD$" required>

            <input name="stock" type="number" min="0"
                placeholder="Existencias" required>

            <button type="submit">Guardar producto</button>
        </form>
    </section>

    <section class="panel">
        <h2>Productos registrados</h2>
        ${productTable(true)}
    </section>
    `;
}

// TABLA DE PRODUCTOS
function productTable(showDelete = false) {
    if (!products.length) {
        return "<p>No hay productos registrados.</p>";
    }

    return `
    <div class="table-wrapper">
    <table>
        <thead>
            <tr>
                <th>Producto</th>
                <th>Categoría</th>
                <th>Precio</th>
                <th>Existencias</th>
                ${showDelete ? "<th>Acción</th>" : ""}
            </tr>
        </thead>

        <tbody>
        ${products.map((p, i) => `
            <tr>
                <td>${escapeHTML(p.name)}</td>
                <td>${escapeHTML(p.category)}</td>
                <td>${money(p.price)}</td>
                <td>${p.stock}</td>
                ${showDelete ? `
                    <td>
                        <button type="button"
                            onclick="deleteProduct(${i})">
                            Eliminar
                        </button>
                    </td>
                ` : ""}
            </tr>
        `).join("")}
        </tbody>
    </table>
    </div>
    `;
}

// ELIMINAR PRODUCTO
function deleteProduct(index) {
    if (confirm("¿Deseas eliminar este producto?")) {
        products.splice(index, 1);
        saveData();
        showPage("inventario");
    }
}

// ======================================
// CLIENTES
// ======================================

function clientsHTML() {
    return `
    <header class="topbar">
        <h1>Clientes</h1>
    </header>

    <section class="panel">
        <h2>Registrar cliente</h2>

        <form id="clientForm">
            <input name="name" placeholder="Nombre del cliente" required>
            <input name="phone" placeholder="Teléfono" required>
            <button type="submit">Guardar cliente</button>
        </form>
    </section>

    <section class="panel">
        <h2>Lista de clientes</h2>

        ${clients.map(c => `
            <p>${escapeHTML(c.name)} — ${escapeHTML(c.phone)}</p>
        `).join("") || "<p>No hay clientes registrados.</p>"}
    </section>
    `;
}

// ======================================
// VENTAS
// ======================================

function salesHTML() {
    return `
    <header class="topbar">
        <h1>Ventas</h1>
    </header>

    <section class="panel">
        <h2>Registrar venta</h2>

        <form id="saleForm">
            <select name="product" required>
                <option value="">Seleccionar producto</option>

                ${products.map((p, i) => `
                    <option value="${i}" ${p.stock < 1 ? "disabled" : ""}>
                        ${escapeHTML(p.name)} - ${money(p.price)}
                        (${p.stock} disponibles)
                    </option>
                `).join("")}
            </select>

            <input name="quantity" type="number" min="1"
                placeholder="Cantidad" required>

            <button type="submit">Registrar venta</button>
        </form>
    </section>

    <section class="panel">
        <h2>Historial de ventas</h2>

        ${sales.map(s => `
            <p>
                ${escapeHTML(s.product)} × ${s.quantity}
                — ${money(s.total)} — ${s.date}
            </p>
        `).join("") || "<p>No hay ventas registradas.</p>"}
    </section>
    `;
}

// ======================================
// IMPORTACIONES
// ======================================

function importsHTML() {
    return `
    <header class="topbar">
        <h1>Importaciones</h1>
    </header>

    <section class="panel">
        <h2>Registrar importación</h2>

        <form id="importForm">
            <input name="supplier"
                placeholder="Nombre del proveedor" required>

            <input name="description"
                placeholder="Descripción de la importación" required>

            <button type="submit">Guardar importación</button>
        </form>
    </section>

    <section class="panel">
        <h2>Historial de importaciones</h2>

        ${imports.map(item => `
            <p>
                ${escapeHTML(item.supplier)} —
                ${escapeHTML(item.description)} —
                ${item.date}
            </p>
        `).join("") || "<p>No hay importaciones registradas.</p>"}
    </section>
    `;
}

// ======================================
// REPORTES
// ======================================

function reportsHTML() {
    const income = sales.reduce((a, s) => a + Number(s.total), 0);
    const stock = products.reduce((a, p) => a + Number(p.stock), 0);

    return `
    <header class="topbar">
        <h1>Reportes</h1>
    </header>

    <section class="stats">
        <article class="stat-card">
            <span>Ingresos</span>
            <h2>${money(income)}</h2>
        </article>

        <article class="stat-card">
            <span>Ventas</span>
            <h2>${sales.length}</h2>
        </article>

        <article class="stat-card">
            <span>Productos</span>
            <h2>${products.length}</h2>
        </article>

        <article class="stat-card">
            <span>Unidades disponibles</span>
            <h2>${stock}</h2>
        </article>
    </section>

    <section class="panel">
        <h2>Resumen empresarial</h2>
        <p>Clientes registrados: ${clients.length}</p>
        <p>Importaciones registradas: ${imports.length}</p>
    </section>
    `;
}

// ======================================
// BOTONES Y FORMULARIOS
// ======================================

document.addEventListener("click", event => {
    if (event.target.closest("#addProduct")) {
        document.querySelectorAll(".nav-link").forEach(b => {
            b.classList.toggle("active", b.dataset.page === "inventario");
        });

        showPage("inventario");
    }
});

document.addEventListener("submit", event => {
    const form = event.target;
    event.preventDefault();

    const data = new FormData(form);

    // AGREGAR PRODUCTO
    if (form.id === "productForm") {
        products.push({
            name: data.get("name").trim(),
            category: data.get("category"),
            price: Number(data.get("price")),
            stock: Number(data.get("stock"))
        });

        saveData();
        showPage("inventario");
        alert("¡Producto registrado correctamente!");
    }

    // AGREGAR CLIENTE
    else if (form.id === "clientForm") {
        clients.push({
            name: data.get("name").trim(),
            phone: data.get("phone").trim()
        });

        saveData();
        showPage("clientes");
        alert("¡Cliente registrado correctamente!");
    }

    // REGISTRAR VENTA
    else if (form.id === "saleForm") {
        const index = Number(data.get("product"));
        const quantity = Number(data.get("quantity"));
        const product = products[index];

        if (!product || quantity < 1 || quantity > product.stock) {
            alert("Verifica el producto y las existencias.");
            return;
        }

        product.stock -= quantity;

        sales.push({
            product: product.name,
            quantity: quantity,
            total: product.price * quantity,
            date: new Date().toLocaleDateString("es-DO")
        });

        saveData();
        showPage("ventas");
        alert("¡Venta registrada correctamente!");
    }

    // REGISTRAR IMPORTACIÓN
    else if (form.id === "importForm") {
        imports.push({
            supplier: data.get("supplier").trim(),
            description: data.get("description").trim(),
            date: new Date().toLocaleDateString("es-DO")
        });

        saveData();
        showPage("importaciones");
        alert("¡Importación registrada correctamente!");
    }
});

// ======================================
// INICIAR APLICACIÓN
// ======================================

showPage("dashboard");
