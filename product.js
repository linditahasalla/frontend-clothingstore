const API_URL = "http://localhost:5273/api/products";

document.addEventListener("DOMContentLoaded", () => {
    const productsTableBody = document.getElementById("productsTableBody");
    const addProductForm = document.getElementById("addProductForm");
    const editProductForm = document.getElementById("editProductForm");

    if (productsTableBody) {
        loadProducts();
    }

    if (addProductForm) {
        addProductForm.addEventListener("submit", addProduct);
    }

    if (editProductForm) {
        loadProductForEdit();
        editProductForm.addEventListener("submit", updateProduct);
    }
});

async function loadProducts() {
    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Products could not be loaded.");
        }

        const products = await response.json();
        const tableBody = document.getElementById("productsTableBody");
        tableBody.innerHTML = "";

        products.forEach(product => {
            const row = document.createElement("tr");

            row.innerHTML = `
                <td>${product.name}</td>
                <td>${product.category}</td>
                <td>${product.size}</td>
                <td>$${Number(product.price).toFixed(2)}</td>
                <td>${product.stock}</td>
                <td class="actions">
                    <a class="edit-link" href="edit-product.html?id=${product.id}">Edit</a>
                    <button class="delete-button" onclick="deleteProduct(${product.id})">Delete</button>
                </td>
            `;

            tableBody.appendChild(row);
        });
    } catch (error) {
        alert("Make sure the backend is running on http://localhost:5273");
        console.error(error);
    }
}

async function addProduct(event) {
    event.preventDefault();

    const product = getProductFromForm();

    try {
        const response = await fetch(API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(product)
        });

        if (!response.ok) {
            throw new Error("Product was not added.");
        }

        window.location.href = "index.html";
    } catch (error) {
        alert("Something went wrong while adding the product.");
        console.error(error);
    }
}

async function loadProductForEdit() {
    const productId = getProductIdFromUrl();

    try {
        const response = await fetch(`${API_URL}/${productId}`);

        if (!response.ok) {
            throw new Error("Product was not found.");
        }

        const product = await response.json();

        document.getElementById("name").value = product.name;
        document.getElementById("category").value = product.category;
        document.getElementById("size").value = product.size;
        document.getElementById("price").value = product.price;
        document.getElementById("stock").value = product.stock;
    } catch (error) {
        alert("Product could not be loaded for editing.");
        console.error(error);
    }
}

async function updateProduct(event) {
    event.preventDefault();

    const productId = getProductIdFromUrl();
    const product = getProductFromForm();

    try {
        const response = await fetch(`${API_URL}/${productId}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(product)
        });

        if (!response.ok) {
            throw new Error("Product was not updated.");
        }

        window.location.href = "index.html";
    } catch (error) {
        alert("Something went wrong while updating the product.");
        console.error(error);
    }
}

async function deleteProduct(id) {
    const confirmed = confirm("Are you sure you want to delete this product?");

    if (!confirmed) {
        return;
    }

    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: "DELETE"
        });

        if (!response.ok) {
            throw new Error("Product was not deleted.");
        }

        loadProducts();
    } catch (error) {
        alert("Something went wrong while deleting the product.");
        console.error(error);
    }
}

function getProductFromForm() {
    return {
        name: document.getElementById("name").value,
        category: document.getElementById("category").value,
        size: document.getElementById("size").value,
        price: Number(document.getElementById("price").value),
        stock: Number(document.getElementById("stock").value)
    };
}

function getProductIdFromUrl() {
    const urlParameters = new URLSearchParams(window.location.search);
    return urlParameters.get("id");
}
