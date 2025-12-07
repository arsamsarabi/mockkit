import { useStore } from "@nanostores/react";
import {
  $scenarios,
  $currentScenario,
  $streamEventSequences,
  $activeStream,
} from "../../internal";
import classes from "./ActiveConfiguration.module.css";

export const ActiveConfiguration = () => {
  const currentScenario = useStore($currentScenario);
  const activeStream = useStore($activeStream);
  const scenarios = useStore($scenarios);
  const streamEventSequences = useStore($streamEventSequences);

  return (
    <div className={classes.container}>
      <h2 className={classes.title}>Active Configuration</h2>

      <hr className={classes.divider} />

      <div className={classes.section}>
        <p className={classes.sectionLabel}>Current Scenario</p>
        <p className={classes.sectionValue}>
          {currentScenario
            ? scenarios[currentScenario].title
            : "No active scenario"}
        </p>
      </div>

      <div className={classes.section}>
        <p className={classes.sectionLabel}>Active Stream Sequence</p>
        <p className={classes.sectionValue}>
          {activeStream
            ? streamEventSequences[activeStream].title
            : "No active stream sequence"}
        </p>
      </div>
    </div>
  );
};
