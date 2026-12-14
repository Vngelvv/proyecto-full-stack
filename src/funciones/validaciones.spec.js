// Pruebas unitarias de las funciones de validación de formularios.
// Son funciones puras: reciben datos y devuelven un objeto con los errores encontrados.
import { validarLogin, validarRegistro, validarProducto } from "./validaciones";

describe("validarLogin", () => {
  it("no devuelve errores con un correo y una contraseña válidos", () => {
    expect(validarLogin("cliente@correo.cl", "secreta123")).toEqual({});
  });

  it("exige el correo y la contraseña cuando vienen vacíos", () => {
    const errores = validarLogin("", "");
    expect(errores.correo).toBe("Debe ingresar su correo electrónico");
    expect(errores.contrasena).toBe("Debe ingresar su contraseña");
  });

  it("rechaza un correo sin formato válido", () => {
    expect(validarLogin("correo-sin-arroba", "secreta123").correo)
      .toBe("Debe ingresar un correo electrónico válido");
  });

  it("rechaza una contraseña de menos de 6 caracteres", () => {
    expect(validarLogin("cliente@correo.cl", "123").contrasena)
      .toBe("La contraseña debe tener al menos 6 caracteres");
  });
});

describe("validarRegistro", () => {
  // Datos de un registro correcto; cada prueba cambia solo el campo que quiere probar
  const registroValido = () => ({
    nombre: "Valentina",
    apellido: "Acuña",
    correo: "valentina@correo.cl",
    contrasena: "clave123",
    confirmarContrasena: "clave123",
    fechaNacimiento: "2000-05-10",
    telefono: "+56912345678",
    direccion: "La Serena",
    tipoCliente: "Particular",
  });

  it("no devuelve errores con todos los datos correctos", () => {
    expect(validarRegistro(registroValido())).toEqual({});
  });

  it("marca todos los campos obligatorios cuando el formulario está vacío", () => {
    const errores = validarRegistro({});
    expect(Object.keys(errores).sort()).toEqual([
      "apellido", "confirmarContrasena", "contrasena", "correo", "direccion",
      "fechaNacimiento", "nombre", "telefono", "tipoCliente",
    ]);
  });

  it("solo acepta letras (con tildes y ñ) en el nombre y el apellido", () => {
    const datos = { ...registroValido(), nombre: "Juan123", apellido: "P3rez" };
    const errores = validarRegistro(datos);
    expect(errores.nombre).toBe("El nombre debe contener solo letras");
    expect(errores.apellido).toBe("El apellido debe contener solo letras");
    expect(validarRegistro({ ...registroValido(), nombre: "José Ñuñez" }).nombre).toBeUndefined();
  });

  it("detecta que las contraseñas no coinciden", () => {
    const datos = { ...registroValido(), confirmarContrasena: "otraClave" };
    expect(validarRegistro(datos).confirmarContrasena).toBe("Las contraseñas no coinciden");
  });

  it("no permite una fecha de nacimiento de hoy o futura", () => {
    const manana = new Date();
    manana.setDate(manana.getDate() + 1);
    const datos = { ...registroValido(), fechaNacimiento: manana.toISOString().slice(0, 10) };
    expect(validarRegistro(datos).fechaNacimiento)
      .toBe("La fecha de nacimiento no puede ser posterior a hoy");
  });

  it("rechaza un teléfono con letras o muy corto", () => {
    expect(validarRegistro({ ...registroValido(), telefono: "abc" }).telefono)
      .toBe("Debe ingresar un teléfono válido");
    expect(validarRegistro({ ...registroValido(), telefono: "1234" }).telefono)
      .toBe("Debe ingresar un teléfono válido");
  });
});

describe("validarProducto", () => {
  const productoValido = () => ({
    nombre: "Martillo carpintero",
    categoria: "herramientas-manuales",
    precio: 8990,
    stock: 20,
    descripcion: "Martillo de acero con mango de goma",
  });

  it("no devuelve errores con un producto correcto", () => {
    expect(validarProducto(productoValido())).toEqual({});
  });

  it("exige nombre, categoría, precio, stock y descripción", () => {
    const errores = validarProducto({});
    expect(errores.nombre).toBeDefined();
    expect(errores.categoria).toBeDefined();
    expect(errores.precio).toBeDefined();
    expect(errores.stock).toBeDefined();
    expect(errores.descripcion).toBeDefined();
  });

  it("no acepta un precio negativo", () => {
    expect(validarProducto({ ...productoValido(), precio: -100 }).precio)
      .toBe("El precio debe ser mayor a 0");
  });

  it("no acepta un stock negativo", () => {
    expect(validarProducto({ ...productoValido(), stock: -1 }).stock)
      .toBe("El stock no puede ser negativo");
  });
});
