import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom/extend-expect";
import App from "./App";

test("renders the correct content", () => {
  // Arrange
  render(<App />);

  // Act
  // (No user actions required for this test)

  // Assert
  expect(screen.getByText("React Typescript Boilerplate")).toBeInTheDocument();
});

test("accepts input", () => {
  render(<App />);

  // get text field with testid
  const input = screen.getByTestId("input-field");

  // on chnage event to add value in textfield
  fireEvent.change(input, { target: { value: "John Doe" } });

  //check that text render in page or not
  expect(screen.getByText("John Doe")).toBeInTheDocument();
});
