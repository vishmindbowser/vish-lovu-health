import React, { Suspense } from "react";
import {
  Navigate,
  Route,
  Routes as RoutesReactRouterDom,
} from "react-router-dom";
import Demo from "../components/Demo";
import { RouteConstants } from "../constants/route-constant";

const Routes: React.FC = () => {
  return (
    <Suspense fallback={<p>Loading</p>}>
      <RoutesReactRouterDom>
        <Route path={RouteConstants.ROUTE_HOME} element={<Demo />} />

        <Route path="*" element={<Navigate to={RouteConstants.ROUTE_HOME} />} />
      </RoutesReactRouterDom>
    </Suspense>
  );
};

export default Routes;
