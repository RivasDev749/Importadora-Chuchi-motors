
const productosIniciales = [
    {
        id: 1,
        nombre: "Pasola Honda Dio",
        categoria: "Pasolas",
        precio: 85000,
        cantidad: 5
    },
    {
        id: 2,
        nombre: "Motocicleta Yamaha",
        categoria: "Motocicletas",
        precio: 145000,
        cantidad: 3
    },
    {
        id: 3,
        nombre: "Motor CG 200",
        categoria: "Motores tipo CG",
        precio: 65000,
        cantidad: 8
    },
    {
        id: 4,
        nombre: "Casco protector",
        categoria: "Repuestos y accesorios",
        precio: 3500,
        cantidad: 12
    }
];

let productos = JSON.parse(localStorage.getItem("chuchiProductos")) || productosIniciales;
let ventas = JSON.parse(localStorage.getItem("chuchiVentas")) || [];
let clientes = JSON.parse(localStorage.getItem("chuchiClientes")) || [];

function guardarDatos() {
    localStorage.setItem("chuchiProductos", JSON.stringify(productos));
    localStorage.setItem("chuchiVentas", JSON.stringify(ventas));
    localStorage.setItem("chuchiClientes", JSON.stringify(clientes));
}

function formatoRD(valor) {
    return new Intl.NumberFormat("es-DO", {
        style: "currency",
        currency: "DOP",
        maximumFractionDigits: 0
    }).format(valor);
}

function actualizarDashboard() {
    document.getElementById("totalProducts").textContent =
        productos.reduce((total, p) => total + Number(p.cantidad), 0);

    document.getElementById("totalSales").textContent = ventas.length;

    document.getElementById("totalIncome").textContent =
        formatoRD(ventas.reduce((total, v) => total + v.total, 0));

    document.getElementById("totalClients").textContent = clientes.length;

    mostrarProductos();
}

function mostrarProductos() {
    const tabla = document.getElementById("productTable");

    if (!productos.length) {
        tabla.innerHTML = '<tr><td colspan="5">No hay productos registrados.</td></tr>';
        return;
    }

    tabla.innerHTML = productos.map(p => `
        <tr>
            <td>${p.nombre}</td>
            <td>${p.categoria}</td>
            <td>${formatoRD(p.precio)}</td>
            <td>${p.cantidad}</td>
            <td>${p.cantidad > 0 ? "Disponible" : "Agotado"}</td>
        </tr>
    `).join("");
}

document.getElementById("addProduct").addEventListener("click", () => {
    const nombre = prompt("Nombre del producto:");
    if (!nombre || !nombre.trim()) return;

    const categorias = [
        "Pasolas",
        "Motocicletas",
        "Motores tipo CG",
        "Repuestos y accesorios"
    ];

    const categoria = prompt(
        "Categoría:\n1. Pasolas\n2. Motocicletas\n3. Motores tipo CG\n4. Repuestos y accesorios"
    );

    const seleccion = categorias[Number(categoria) - 1];

    if (!seleccion) {
        alert("Categoría no válida.");
        return;
    }

    const precio = Number(prompt("Precio en RD$:"));
    const cantidad = Number(prompt("Cantidad disponible:"));

    if (!Number.isFinite(precio) || precio <= 0 ||
        !Number.isInteger(cantidad) || cantidad < 0) {
        alert("Introduce un precio y una cantidad válidos.");
        return;
    }

    productos.push({
        id: Date.now(),
        nombre: nombre.trim(),
        categoria: seleccion,
        precio,
        cantidad
    });

    guardarDatos();
    actualizarDashboard();
    alert("¡Producto agregado correctamente!");
});

document.querySelectorAll(".nav-link").forEach(boton => {
    boton.addEventListener("click", () => {
        document.querySelectorAll(".nav-link").forEach(b =>
            b.classList.remove("active")
        );
        boton.classList.add("active");

        const pagina = boton.dataset.page;
        document.querySelector(".topbar h1").textContent =
            pagina.charAt(0).toUpperCase() + pagina.slice(1);
    });
});

guardarDatos();
actualizarDashboard();
const dropZone = document.getElementById("dropZone");
const imageInput = document.getElementById("imageInput");
const selectImage = document.getElementById("selectImage");
const imagePreview = document.getElementById("imagePreview");

selectImage.addEventListener("click", () => {
    imageInput.click();
});

imageInput.addEventListener("change", (event) => {
    showImage(event.target.files[0]);
});

dropZone.addEventListener("dragover", (event) => {
    event.preventDefault();
    dropZone.classList.add("dragover");
});

dropZone.addEventListener("dragleave", () => {
    dropZone.classList.remove("dragover");
});

dropZone.addEventListener("drop", (event) => {
    event.preventDefault();
    dropZone.classList.remove("dragover");

    const file = event.dataTransfer.files[0];
    showImage(file);
});

function showImage(file) {
    if (!file || !file.type.startsWith("image/")) {
        alert("Selecciona un archivo de imagen válido.");
        return;
    }

    const reader = new FileReader();

    reader.onload = (event) => {
        imagePreview.innerHTML = `
            <img src="${event.target.result}" alt="Vista previa">
            <p>${file.name}</p>
        `;
    };

    reader.readAsDataURL(file);
}