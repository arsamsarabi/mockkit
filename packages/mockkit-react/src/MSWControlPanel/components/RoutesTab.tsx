import { useMemo } from "react";
import { useStore } from "../../hooks";
import { RouteControl } from "./RouteControl";
import classes from "./RoutesTab.module.css";

export const RoutesTab = () => {
  const routes = useStore((state) => state.routes);
  const enabled = useStore((state) => state.enabled);

  const routeOptions = useMemo(
    () => Object.entries(routes).sort(([a], [b]) => a.localeCompare(b)),
    [routes],
  );

  if (routeOptions.length === 0) {
    return (
      <p className={classes.empty}>
        No routes registered yet. Routes will appear here as handlers are
        accessed.
      </p>
    );
  }

  return (
    <div className={classes.container}>
      <h3 className={classes.title}>Route Controls</h3>
      <div className={classes.routesList}>
        {routeOptions.map(([routeId, routeConfig]) => (
          <RouteControl
            key={routeId}
            routeId={routeId}
            routeConfig={routeConfig}
            enabled={enabled && routeConfig.enabled}
          />
        ))}
      </div>
    </div>
  );
};
