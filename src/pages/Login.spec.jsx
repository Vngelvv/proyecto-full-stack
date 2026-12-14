// Pruebas de la página de Login: validación del formulario en el DOM
// y comunicación con AuthService (simulada con espías de Jasmine, sin backend).
import { act } from "react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "../context/AuthContext";
import AuthService from "../services/AuthService";
import Login from "./Login";
import { montar, escribir, esperar, botonConTexto } from "../test/montar";

// Arma un JWT de prueba con la fecha de vencimiento indicada (la firma no se revisa en el frontend)
function tokenQueVenceEn(segundos) {
  const payload = { sub: "admin@losmaestros.cl", exp: Math.floor(Date.now() / 1000) + segundos };
  return "eyJhbGciOiJIUzI1NiJ9." + btoa(JSON.stringify(payload)) + ".firma";
}

function enviar(formulario) {
  act(() => {
    formulario.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
  });
}

describe("Página Login", () => {
  let vista, correo, contrasena, formulario;

  beforeEach(() => {
    localStorage.clear();
    vista = montar(
      <AuthProvider>
        <MemoryRouter initialEntries={["/login"]}>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/" element={<p>Bienvenido al inicio</p>} />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    );
    correo = vista.contenedor.querySelector('input[name="correo"]');
    contrasena = vista.contenedor.querySelector('input[name="contrasena"]');
    formulario = vista.contenedor.querySelector("form");
  });

  afterEach(() => {
    vista.desmontar();
    localStorage.clear();
  });

  it("muestra el formulario con correo, contraseña y el botón Ingresar", () => {
    expect(correo).not.toBeNull();
    expect(contrasena.type).toBe("password");
    expect(botonConTexto(vista.contenedor, "Ingresar")).toBeDefined();
  });

  it("muestra los mensajes de error y no llama al backend si el formulario está vacío", async () => {
    spyOn(AuthService, "login");
    enviar(formulario);
    await esperar();
    expect(vista.contenedor.textContent).toContain("Debe ingresar su correo electrónico");
    expect(vista.contenedor.textContent).toContain("Debe ingresar su contraseña");
    expect(AuthService.login).not.toHaveBeenCalled();
  });

  it("avisa cuando el backend responde 401 (credenciales incorrectas)", async () => {
    spyOn(AuthService, "login").and.returnValue(Promise.reject({ response: { status: 401 } }));
    spyOn(console, "error"); // el contexto registra el error en consola; lo silenciamos
    escribir(correo, "cliente@correo.cl");
    escribir(contrasena, "malaClave");
    enviar(formulario);
    await esperar();
    expect(AuthService.login).toHaveBeenCalledWith("cliente@correo.cl", "malaClave");
    expect(vista.contenedor.textContent).toContain("Correo o contraseña incorrectos");
  });

  it("con credenciales correctas guarda la sesión y navega al inicio", async () => {
    const token = tokenQueVenceEn(2 * 60 * 60); // 2 horas, como el backend
    spyOn(AuthService, "login").and.returnValue(Promise.resolve({
      data: { token, tipo: "Bearer", correo: "admin@losmaestros.cl", rol: "admin" },
    }));
    escribir(correo, "admin@losmaestros.cl");
    escribir(contrasena, "Admin123");
    enviar(formulario);
    await esperar();
    expect(vista.contenedor.textContent).toBe("Bienvenido al inicio");
    expect(localStorage.getItem("token")).toBe(token);
    expect(JSON.parse(localStorage.getItem("usuario")).rol).toBe("admin");
  });

  it("si el backend entrega un token ya vencido, la sesión se cierra sola", async () => {
    spyOn(AuthService, "login").and.returnValue(Promise.resolve({
      data: { token: tokenQueVenceEn(-60), tipo: "Bearer", correo: "admin@losmaestros.cl", rol: "admin" },
    }));
    escribir(correo, "admin@losmaestros.cl");
    escribir(contrasena, "Admin123");
    enviar(formulario);
    await esperar();
    expect(localStorage.getItem("token")).toBeNull();
    expect(localStorage.getItem("usuario")).toBeNull();
  });
});
