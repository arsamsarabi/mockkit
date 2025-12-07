import { setGlobalEnabled, setLogRequests } from "../../internal";
import { useStore } from "../../hooks";
import classes from "./SettingsTab.module.css";

export const SettingsTab = () => {
  const enabled = useStore((state) => state.enabled);
  const logRequests = useStore((state) => state.logRequests);

  return (
    <div className={classes.container}>
      <div className={classes.settingRow}>
        <label className={classes.switch}>
          <input
            type="checkbox"
            className={classes.switchInput}
            checked={enabled}
            onChange={(e) => setGlobalEnabled(e.currentTarget.checked)}
            aria-label="Enable Mocking"
          />
          <span className={classes.switchSlider} />
        </label>
        <span className={classes.label}>Enable Mocking</span>
      </div>
      <div className={classes.settingRow}>
        <label className={classes.switch}>
          <input
            type="checkbox"
            className={classes.switchInput}
            checked={logRequests}
            onChange={(e) => setLogRequests(e.currentTarget.checked)}
            aria-label="Log Requests"
          />
          <span className={classes.switchSlider} />
        </label>
        <span className={classes.label}>Log Requests</span>
      </div>
    </div>
  );
};
