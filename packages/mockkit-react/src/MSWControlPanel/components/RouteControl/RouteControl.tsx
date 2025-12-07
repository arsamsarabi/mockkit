import { disableRoute, enableRoute, setRouteMode, type ResponseMode } from "../../../internal";
import classes from "./RouteControl.module.css";
import switchClasses from "../SettingsTab.module.css";

const RESPONSE_MODE_OPTIONS: Array<{ value: ResponseMode; label: string }> = [
  { value: "success", label: "Success" },
  { value: "error", label: "Error" },
  { value: "empty", label: "Empty" },
  { value: "slow", label: "Slow" },
  { value: "offline", label: "Offline" },
];

type RouteControlProps = {
  routeId: string;
  routeConfig: { enabled: boolean; mode: ResponseMode; label?: string };
  enabled: boolean;
};

export const RouteControl = ({ routeId, routeConfig, enabled }: RouteControlProps) => {
  return (
    <div className={classes.routeItem}>
      <div className={classes.container}>
        <div className={classes.header}>
          <p className={classes.routeId}>{routeConfig.label ?? routeId}</p>
          <label className={switchClasses.switch}>
            <input
              type="checkbox"
              className={switchClasses.switchInput}
              checked={enabled}
              onChange={(e) => {
                if (e.currentTarget.checked) {
                  enableRoute(routeId);
                } else {
                  disableRoute(routeId);
                }
              }}
              aria-label={`Enable/disable ${routeId}`}
            />
            <span className={switchClasses.switchSlider} />
          </label>
        </div>
        <div className={classes.modeRow}>
          <span className={classes.modeLabel}>Response Mode</span>
          <select
            className={classes.modeSelect}
            value={routeConfig.mode}
            onChange={(e) => {
              setRouteMode(routeId, e.target.value as ResponseMode);
            }}
            aria-label={`Response mode for ${routeId}`}
          >
            {RESPONSE_MODE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
};
