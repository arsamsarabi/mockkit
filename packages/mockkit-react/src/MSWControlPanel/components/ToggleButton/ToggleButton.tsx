import { useStore } from "../../../hooks";
import { toggleIsOpen } from "@arsams/mockkit";
import { MSWIcon } from "./MSWIcon";
import classes from "./ToggleButton.module.css";

export const ToggleButton = () => {
  const isOpen = useStore((state) => state.isOpen);

  return (
    <button
      onClick={toggleIsOpen}
      className={classes.toggleButton}
      aria-label={isOpen ? "Close MSW Control Panel" : "Open MSW Control Panel"}
      type="button"
    >
      <span className={classes.icon}>
        <MSWIcon />
      </span>
    </button>
  );
};
