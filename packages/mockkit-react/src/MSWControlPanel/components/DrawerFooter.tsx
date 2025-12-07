import { useStore } from "../../hooks";
import { IconHeart, IconHeartFilled } from "./icons";
import classes from "./DrawerFooter.module.css";

export const DrawerFooter = () => {
  const enabled = useStore((state) => state.enabled);

  return (
    <div className={classes.container}>
      <div className={classes.status}>
        <span
          className={`${classes.icon} ${enabled ? classes.iconActive : classes.iconInactive}`}
        >
          {enabled ? <IconHeartFilled size={16} /> : <IconHeart size={16} />}
        </span>
        <p className={classes.statusText}>{enabled ? "Active" : "Inactive"}</p>
      </div>
    </div>
  );
};
