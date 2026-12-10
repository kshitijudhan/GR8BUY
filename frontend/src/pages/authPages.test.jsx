import { configureStore } from "@reduxjs/toolkit";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { HelmetProvider } from "react-helmet-async";
import { Provider } from "react-redux";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import authReducer from "@/redux/authSlice";
import Login from "./Login";
import Signup from "./Signup";
import { toast } from "sonner";

vi.mock("sonner", () => ({
  toast: { success: vi.fn(), error: vi.fn() },
}));

function renderAuthPage(route = "/") {
  const store = configureStore({ reducer: { auth: authReducer } });

  return render(
    <HelmetProvider>
      <Provider store={store}>
        <MemoryRouter initialEntries={[route]}>
          <Routes>
            <Route path="/" element={<p>Home page</p>} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
          </Routes>
        </MemoryRouter>
      </Provider>
    </HelmetProvider>,
  );
}

describe("login and signup screens", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn());
  });

  it("submits login details and moves to the home page after success", async () => {
    fetch.mockResolvedValue({
      ok: true,
      json: async () => ({
        user: { id: "user-1", name: "Kshitij", email: "shopper@example.com" },
      }),
    });
    renderAuthPage("/login");

    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "shopper@example.com" },
    });
    fireEvent.change(screen.getByLabelText("Password"), {
      target: { value: "password123" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Login" }));

    expect(await screen.findByText("Home page")).toBeInTheDocument();
    expect(fetch).toHaveBeenCalledWith(
      "/api/auth/login",
      expect.objectContaining({ method: "POST" }),
    );
    expect(toast.success).toHaveBeenCalledWith("Login successful", {
      position: "top-center",
    });
  });

  it("shows an error when the two signup passwords do not match", async () => {
    renderAuthPage("/signup");
    fireEvent.change(screen.getByLabelText("Name"), {
      target: { value: "Kshitij" },
    });
    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "shopper@example.com" },
    });
    fireEvent.change(screen.getByLabelText("Password"), {
      target: { value: "password123" },
    });
    fireEvent.change(screen.getByLabelText("Confirm Password"), {
      target: { value: "different123" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Create account" }));

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith("Passwords do not match", {
        position: "top-center",
      });
    });
    expect(fetch).not.toHaveBeenCalled();
  });
});
