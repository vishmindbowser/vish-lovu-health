import React, { useEffect } from "react";
import { displayVersion } from "./utils/console-reporting";
import Routes from "./routes/Routes";
import { BrowserRouter } from "react-router-dom";
import { Provider } from "react-redux";
import store from "./store/store";

const App: React.FC = () => {
  useEffect(() => {
    displayVersion();
  }, []);

  return (
    <Provider store={store}>
      <BrowserRouter>
        <Routes />
      </BrowserRouter>
    </Provider>
  );
};

export default App;
