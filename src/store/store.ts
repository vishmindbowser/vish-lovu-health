import { configureStore } from "@reduxjs/toolkit";
import demoReducer from "./demoReducer";

const store = configureStore({
  reducer: {
    demoReducer: demoReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export default store;
