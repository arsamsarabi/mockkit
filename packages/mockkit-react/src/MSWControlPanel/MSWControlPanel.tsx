import { useState } from "react";
import { useStore } from "../hooks";
import { setIsOpen } from "../internal";
import {
  ActiveConfiguration,
  DrawerFooter,
  RoutesTab,
  ScenariosTab,
  SettingsTab,
  StreamsTab,
  ToggleButton,
} from "./components";
import {
  IconMailFast,
  IconMasksTheater,
  IconRouteAltLeft,
  IconSettings,
} from "./components/icons";
import classes from "./MSWControlPanel.module.css";

enum MSWControlPanelTabs {
  SETTINGS = "settings",
  SCENARIOS = "scenarios",
  STREAMS = "streams",
  ROUTES = "routes",
}

/**
 * MSW Control Panel Component
 *
 * A development UI component for controlling MSW mocks during development
 * and in Storybook. Provides controls for:
 * - Global mocking toggle
 * - Scenario selection
 * - Stream event sequence selection (for gRPC-web stream mocking)
 * - Per-route controls (enable/disable, mode selection)
 * - Request logging toggle
 *
 * The panel is designed to be visually distinct but non-intrusive, with
 * a floating design that can be toggled open/closed.
 *
 * @returns The MSW control panel JSX element
 *
 * @example
 * ```typescript
 * <MSWControlPanel />
 * ```
 */
export const MSWControlPanel = () => {
  const isOpen = useStore((state) => state.isOpen);
  const [activeTab, setActiveTab] = useState<string>(
    MSWControlPanelTabs.SETTINGS,
  );

  const handleOverlayClick = () => {
    setIsOpen(false);
  };

  return (
    <>
      <ToggleButton />
      {isOpen && (
        <div
          className={`${classes.overlay} ${isOpen ? classes.overlayOpen : ""}`}
          onClick={handleOverlayClick}
          aria-hidden="true"
        />
      )}
      <div
        className={`${classes.drawer} ${isOpen ? classes.drawerOpen : ""}`}
        role="dialog"
        aria-modal="true"
        aria-label="MSW Control Panel"
      >
        <div className={classes.drawerHeader}>
          <h2 className={classes.drawerTitle}>MSW Control Panel</h2>
          <button
            className={classes.closeButton}
            onClick={() => setIsOpen(false)}
            aria-label="Close MSW Control Panel"
            type="button"
          >
            ×
          </button>
        </div>
        <div className={classes.drawerBody}>
          <div className={classes.contentWrapper}>
            <div className={classes.tabsContainer}>
              <div className={classes.tabsList} role="tablist">
                <button
                  className={`${classes.tabButton} ${activeTab === MSWControlPanelTabs.SETTINGS ? classes.tabButtonActive : ""}`}
                  onClick={() => setActiveTab(MSWControlPanelTabs.SETTINGS)}
                  role="tab"
                  aria-selected={activeTab === MSWControlPanelTabs.SETTINGS}
                  aria-controls={`panel-${MSWControlPanelTabs.SETTINGS}`}
                  id={`tab-${MSWControlPanelTabs.SETTINGS}`}
                  type="button"
                >
                  <span className={classes.tabIcon}>
                    <IconSettings size={22} />
                  </span>
                  Settings
                </button>
                <button
                  className={`${classes.tabButton} ${activeTab === MSWControlPanelTabs.SCENARIOS ? classes.tabButtonActive : ""}`}
                  onClick={() => setActiveTab(MSWControlPanelTabs.SCENARIOS)}
                  role="tab"
                  aria-selected={activeTab === MSWControlPanelTabs.SCENARIOS}
                  aria-controls={`panel-${MSWControlPanelTabs.SCENARIOS}`}
                  id={`tab-${MSWControlPanelTabs.SCENARIOS}`}
                  type="button"
                >
                  <span className={classes.tabIcon}>
                    <IconMasksTheater size={22} />
                  </span>
                  Scenarios
                </button>
                <button
                  className={`${classes.tabButton} ${activeTab === MSWControlPanelTabs.STREAMS ? classes.tabButtonActive : ""}`}
                  onClick={() => setActiveTab(MSWControlPanelTabs.STREAMS)}
                  role="tab"
                  aria-selected={activeTab === MSWControlPanelTabs.STREAMS}
                  aria-controls={`panel-${MSWControlPanelTabs.STREAMS}`}
                  id={`tab-${MSWControlPanelTabs.STREAMS}`}
                  type="button"
                >
                  <span className={classes.tabIcon}>
                    <IconMailFast size={22} />
                  </span>
                  Streams
                </button>
                <button
                  className={`${classes.tabButton} ${activeTab === MSWControlPanelTabs.ROUTES ? classes.tabButtonActive : ""}`}
                  onClick={() => setActiveTab(MSWControlPanelTabs.ROUTES)}
                  role="tab"
                  aria-selected={activeTab === MSWControlPanelTabs.ROUTES}
                  aria-controls={`panel-${MSWControlPanelTabs.ROUTES}`}
                  id={`tab-${MSWControlPanelTabs.ROUTES}`}
                  type="button"
                >
                  <span className={classes.tabIcon}>
                    <IconRouteAltLeft size={22} />
                  </span>
                  Routes
                </button>
              </div>

              <div
                className={classes.tabPanel}
                role="tabpanel"
                id={`panel-${MSWControlPanelTabs.SETTINGS}`}
                aria-labelledby={`tab-${MSWControlPanelTabs.SETTINGS}`}
                hidden={activeTab !== MSWControlPanelTabs.SETTINGS}
              >
                <SettingsTab />
              </div>
              <div
                className={classes.tabPanel}
                role="tabpanel"
                id={`panel-${MSWControlPanelTabs.SCENARIOS}`}
                aria-labelledby={`tab-${MSWControlPanelTabs.SCENARIOS}`}
                hidden={activeTab !== MSWControlPanelTabs.SCENARIOS}
              >
                <ScenariosTab />
              </div>
              <div
                className={classes.tabPanel}
                role="tabpanel"
                id={`panel-${MSWControlPanelTabs.STREAMS}`}
                aria-labelledby={`tab-${MSWControlPanelTabs.STREAMS}`}
                hidden={activeTab !== MSWControlPanelTabs.STREAMS}
              >
                <StreamsTab />
              </div>
              <div
                className={classes.tabPanel}
                role="tabpanel"
                id={`panel-${MSWControlPanelTabs.ROUTES}`}
                aria-labelledby={`tab-${MSWControlPanelTabs.ROUTES}`}
                hidden={activeTab !== MSWControlPanelTabs.ROUTES}
              >
                <RoutesTab />
              </div>
            </div>
            <ActiveConfiguration />
          </div>
          <DrawerFooter />
        </div>
      </div>
    </>
  );
};
