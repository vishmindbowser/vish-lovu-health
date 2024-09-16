import React, { useEffect } from "react";
import { displayVersion } from "./utils/console-reporting";
import Routes from "./routes/Routes";
import { BrowserRouter } from "react-router-dom";
import { Provider } from "react-redux";
import { store, persistor } from "./store/store";
import { PersistGate } from "redux-persist/integration/react";

const App: React.FC = () => {
  useEffect(() => {
    displayVersion();
  }, []);

  return (
    <Provider store={store}>
      <PersistGate loading={<>Loading...</>} persistor={persistor}>
        <BrowserRouter>
          <Routes />
        </BrowserRouter>
      </PersistGate>
    </Provider>
  );
};

export default App;
