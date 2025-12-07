import { useMemo } from "react";
import { useStore } from "@nanostores/react";
import { clearScenario, setScenario, $scenarios, $currentScenario } from "../../internal";
import classes from "./ScenariosTab.module.css";

export const ScenariosTab = () => {
  const currentScenario = useStore($currentScenario);
  const scenarios = useStore($scenarios);

  const scenarioOptions = useMemo(
    () => [
      { value: "", label: "None (Custom)" },
      ...Object.keys(scenarios).map((name) => ({
        value: name,
        label: scenarios[name].title,
      })),
    ],
    [scenarios],
  );

  return (
    <div className={classes.container}>
      <h3 className={classes.title}>All Scenario</h3>
      <select
        className={classes.select}
        value={currentScenario ?? ""}
        onChange={(e) => {
          const value = e.target.value;
          if (value === "") {
            clearScenario();
          } else {
            setScenario(value);
          }
        }}
        aria-label="Select scenario"
      >
        {scenarioOptions.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {currentScenario && scenarios[currentScenario]?.description && (
        <p className={classes.description}>
          {scenarios[currentScenario].description}
        </p>
      )}
    </div>
  );
};
