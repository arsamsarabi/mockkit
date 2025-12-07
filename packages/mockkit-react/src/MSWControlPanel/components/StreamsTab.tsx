import { useMemo } from "react";
import { useStore } from "@nanostores/react";
import {
  clearActiveStreamSequence,
  setActiveStreamSequence,
  $streamEventSequences,
  $activeStream,
} from "../../internal";
import classes from "./StreamsTab.module.css";

export const StreamsTab = () => {
  const streamEventSequences = useStore($streamEventSequences);
  const activeStream = useStore($activeStream);

  const streamSequenceOptions = useMemo(
    () => [
      { value: "", label: "None (No Stream Events)" },
      ...Object.keys(streamEventSequences).map((name) => ({
        value: name,
        label: streamEventSequences[name].title,
      })),
    ],
    [streamEventSequences],
  );

  return (
    <div className={classes.container}>
      <div className={classes.header}>
        <h3 className={classes.title}>Stream Event Sequence</h3>
        {activeStream && (
          <button
            className={classes.replayButton}
            onClick={() => {
              const currentSequence = activeStream;
              clearActiveStreamSequence();
              setTimeout(() => {
                setActiveStreamSequence(currentSequence);
              }, 0);
            }}
            type="button"
          >
            Replay
          </button>
        )}
      </div>
      <select
        className={classes.select}
        value={activeStream ?? ""}
        onChange={(e) => {
          const value = e.target.value;
          if (value === "") {
            clearActiveStreamSequence();
          } else {
            setActiveStreamSequence(value);
          }
        }}
        aria-label="Select stream sequence"
      >
        {streamSequenceOptions.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {activeStream && streamEventSequences[activeStream] && (
        <div className={classes.info}>
          {streamEventSequences[activeStream].description && (
            <p className={classes.description}>
              {streamEventSequences[activeStream].description}
            </p>
          )}
          <p className={classes.description}>
            {streamEventSequences[activeStream].events.length} event
            {streamEventSequences[activeStream].events.length !== 1
              ? "s"
              : ""}{" "}
            in sequence
            {streamEventSequences[activeStream].events.some((e) => e.delay) &&
              " (with delays)"}
          </p>
        </div>
      )}
    </div>
  );
};
