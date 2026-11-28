from sqlmodel import select

from app.core.database import create_all_tables, session_factory
from app.core.security import hash_password
from app.modules.categorias.models import Categoria
from app.modules.productos.models import Producto
from app.modules.usuarios.models import Usuario

CATEGORIAS = {
    "Pizzas": "Pizzas al horno de piedra",
    "Hamburguesas": "Hamburguesas caseras con papas",
    "Bebidas": "Gaseosas, jugos y agua",
    "Postres": "Postres de la casa",
}

PRODUCTOS = [
    ("Pizza Muzzarella", "Pizza grande de muzzarella", 9500, 20, "Pizzas"),
    ("Pizza Napolitana", "Muzzarella, tomate y ajo", 10500, 15, "Pizzas"),
    ("Hamburguesa Clásica", "Carne, lechuga, tomate y queso", 7800, 25, "Hamburguesas"),
    ("Hamburguesa Doble", "Doble carne con cheddar", 9200, 18, "Hamburguesas"),
    ("Gaseosa Cola 500ml", "Botella individual", 2200, 50, "Bebidas"),
    ("Agua Mineral 500ml", "Sin gas", 1500, 60, "Bebidas"),
    ("Flan con Dulce de Leche", "Porción individual", 3200, 12, "Postres"),
    ("Brownie con Helado", "Brownie tibio con crema", 4500, 10, "Postres"),
]

U = "https://images.unsplash.com/photo-{}?auto=format&fit=crop&w=400&h=300&q=70"
IMAGENES = {
    "Pizza Muzzarella": U.format("1595026506669-1e937fc6b9e6"),
    "Pizza Napolitana": U.format("1594007654729-407eedc4be65"),
    "Hamburguesa Clásica": U.format("1626111740066-e595bce778f0"),
    "Hamburguesa Doble": U.format("1542574271-7f3b92e6c821"),
    "Gaseosa Cola 500ml": U.format("1591254467235-a82a70c915ee"),
    "Agua Mineral 500ml": U.format("1561041695-d2fadf9f318c"),
    "Flan con Dulce de Leche": U.format("1544052387-2f094663cd94"),
    "Brownie con Helado": U.format("1557142046-c704a3adf364"),
}


def seed() -> None:
    create_all_tables()
    with session_factory() as session:
        if session.exec(select(Usuario).where(Usuario.username == "admin")).first() is None:
            session.add(
                Usuario(
                    username="admin",
                    full_name="Administrador",
                    email="admin@foodstore.com",
                    hashed_password=hash_password("Admin1234!"),
                    role="admin",
                )
            )
        categorias = {}
        for nombre, descripcion in CATEGORIAS.items():
            categoria = session.exec(select(Categoria).where(Categoria.nombre == nombre)).first()
            if categoria is None:
                categoria = Categoria(nombre=nombre, descripcion=descripcion)
                session.add(categoria)
                session.flush()
            categorias[nombre] = categoria
        for nombre, descripcion, precio, stock, categoria in PRODUCTOS:
            producto = session.exec(select(Producto).where(Producto.nombre == nombre)).first()
            if producto is None:
                session.add(
                    Producto(
                        nombre=nombre,
                        descripcion=descripcion,
                        precio_base=precio,
                        stock=stock,
                        categoria_id=categorias[categoria].id,
                        imagen_url=IMAGENES[nombre],
                    )
                )
            else:
                producto.imagen_url = IMAGENES[nombre]
                session.add(producto)
        session.commit()
    print("Seed listo: usuario admin / Admin1234!, categorías y productos cargados")


if __name__ == "__main__":
    seed()
