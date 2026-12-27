import { SidebarTooltipProvider } from "@/ControlHintTooltip.js";
import type { IPlatformService, UpdateStatePayload } from "@zcode/shared";
import { cn } from "@/components/lib/utils.js";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  MessageCirclePlus,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";
import { useZCodeIntl } from "@/i18n/IntlProvider.js";
import { UpdateStatusButton } from "@/UpdateStatusButton.js";
import { DesktopTopOverlayActionButton } from "@/DesktopTopOverlayActionButton.js";
import { PrxCodeBrandLockup, ZCodeStartupLogoBadge } from "@/root/RootStartupLoading.js";
import {
  createWindowsCaptionControlsStyle,
  WINDOWS_CAPTION_CONTROLS_RIGHT_INSET_VAR,
} from "@/windowCaptionControls.js";

interface DesktopTopOverlayProps {
  workspaceAbsPath: string;
  isMacDesktop?: boolean;
  isMacFullscreen?: boolean;
  isWindowsDesktop?: boolean;
  isDesktop?: boolean;
  isWebRemoteControl?: boolean;
  macWindowControlsLeftPaddingPx?: number;
  windowsWindowControlsRightPaddingPx?: number;
  isSidebarVisible: boolean;
  updateReadyVersion: string | null;
  updateState: UpdateStatePayload | null;
  toggleSidebarShortcutLabel: string;
  newTaskShortcutLabel: string;
  goBackShortcutLabel: string;
  goForwardShortcutLabel: string;
  canTaskNavBack: boolean;
  canTaskNavForward: boolean;
  canGoBack: boolean;
  canGoForward: boolean;
  showNewTaskButton?: boolean;
  appLogoUrl: string;
  platform: IPlatformService;
  onToggleSidebar: () => void;
  onCreateTask: () => void;
  onGoBack: () => void;
  onGoForward: () => void;
  hideTaskNavigationButtons?: boolean;
  newTaskDisabledReason?: string;
}

export function DesktopTopOverlay({
  workspaceAbsPath: _workspaceAbsPath,
  isMacDesktop,
  isMacFullscreen,
  isWindowsDesktop,
  isDesktop,
  isWebRemoteControl = false,
  macWindowControlsLeftPaddingPx,
  windowsWindowControlsRightPaddingPx,
  isSidebarVisible,
  updateReadyVersion,
  updateState,
  toggleSidebarShortcutLabel,
  newTaskShortcutLabel,
  goBackShortcutLabel,
  goForwardShortcutLabel,
  canTaskNavBack,
  canTaskNavForward,
  canGoBack: _canGoBack,
  canGoForward: _canGoForward,
  showNewTaskButton,
  appLogoUrl: _appLogoUrl,
  platform,
  onToggleSidebar,
  onCreateTask,
  onGoBack,
  onGoForward,
  hideTaskNavigationButtons = false,
  newTaskDisabledReason,
}: DesktopTopOverlayProps) {
  const { intl } = useZCodeIntl();
  const SidebarToggleIcon = isSidebarVisible ? PanelLeftClose : PanelLeftOpen;
  const isLinuxDesktop = Boolean(isDesktop && !isMacDesktop && !isWindowsDesktop);
  const usesCustomCaptionArea = isWindowsDesktop || isLinuxDesktop;
  const showBrandTitlebar = usesCustomCaptionArea || isWebRemoteControl;
  const toggleSidebarTitle = intl.formatMessage({
    id: "workspaceSidebar.toggleSidebar",
  });
  const newTaskTitle = intl.formatMessage({ id: "sidebar.newTask" });
  const taskBackTitle = intl.formatMessage({ id: "taskNav.back" });
  const taskForwardTitle = intl.formatMessage({ id: "taskNav.forward" });
  const isNewTaskButtonVisible = showNewTaskButton ?? !isSidebarVisible;
  const macTopOverlayPaddingStyle =
    isMacDesktop && !isMacFullscreen && Number.isFinite(macWindowControlsLeftPaddingPx)
      ? { paddingLeft: `${Math.round(macWindowControlsLeftPaddingPx ?? 96)}px` }
      : undefined;
  const windowsTopOverlayPaddingStyle =
    isWindowsDesktop && !isSidebarVisible
      ? {
          ...createWindowsCaptionControlsStyle(windowsWindowControlsRightPaddingPx),
          paddingRight: WINDOWS_CAPTION_CONTROLS_RIGHT_INSET_VAR,
        }
      : undefined;
  const topOverlayWidthStyle = isSidebarVisible
    ? { width: "var(--workspace-sidebar-panel-width)" }
    : undefined;

  return (
    <SidebarTooltipProvider>
      <div
        style={topOverlayWidthStyle}
        className={cn(
          "@container/topoverlayer pointer-events-none absolute h-14 flex left-0 top-0 z-20 w-fit",
          // 工具组计入各平台顶部留白和 1px 边框，与 Header 中心线对齐。
          usesCustomCaptionArea && "mt-px",
          isWindowsDesktop ? "top-1.5" : isLinuxDesktop && "top-1",
        )}
      >
        <div
          style={{
            ...macTopOverlayPaddingStyle,
            ...windowsTopOverlayPaddingStyle,
          }}
          className={cn(
            "flex items-center",
            isMacDesktop && "h-14",
            showBrandTitlebar && !isMacDesktop && "h-12",
            showBrandTitlebar && !isMacDesktop && isSidebarVisible && "w-full justify-between px-2.5",
            showBrandTitlebar && !isMacDesktop && !isSidebarVisible && "pl-3 ml-px",
            isMacDesktop &&
              (isMacFullscreen ? (!isSidebarVisible ? "pl-5 pt-1" : "pl-3 pt-1") : "pt-1"),
          )}
        >
          {showBrandTitlebar && !isMacDesktop && isSidebarVisible ? (
            <div className="pointer-events-auto flex w-full min-w-0 items-center justify-between gap-1.5 overflow-hidden [app-region:no-drag]">
              <button
                type="button"
                aria-label="PRX Code"
                onClick={onGoBack}
                disabled={!canTaskNavBack}
                className="flex min-w-0 shrink items-center rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring/40 disabled:cursor-default"
              >
                <PrxCodeBrandLockup size="titlebar" />
              </button>
              <div className="flex shrink-0 items-center gap-0.5">
                {hideTaskNavigationButtons ? null : (
                  <>
                    <DesktopTopOverlayActionButton
                      title={taskBackTitle}
                      shortcut={goBackShortcutLabel}
                      ariaLabel={taskBackTitle}
                      testId="desktop-top-nav-back"
                      disabled={!canTaskNavBack}
                      onClick={onGoBack}
                    >
                      <ArrowLeftIcon className="size-4" />
                    </DesktopTopOverlayActionButton>
                    <DesktopTopOverlayActionButton
                      title={taskForwardTitle}
                      shortcut={goForwardShortcutLabel}
                      ariaLabel={taskForwardTitle}
                      disabled={!canTaskNavForward}
                      onClick={onGoForward}
                    >
                      <ArrowRightIcon className="size-4" />
                    </DesktopTopOverlayActionButton>
                  </>
                )}
                <DesktopTopOverlayActionButton
                  title={toggleSidebarTitle}
                  shortcut={toggleSidebarShortcutLabel}
                  ariaLabel={toggleSidebarTitle}
                  testId="desktop-top-logo-sidebar-toggle"
                  onClick={onToggleSidebar}
                >
                  <SidebarToggleIcon className="size-4" />
                </DesktopTopOverlayActionButton>
                <UpdateStatusButton
                  platform={platform}
                  version={updateReadyVersion}
                  updateState={updateState}
                  isMacDesktop={isMacDesktop}
                  isWindowsDesktop={isWindowsDesktop}
                />
              </div>
            </div>
          ) : (
            <div
              className={cn(
                "pointer-events-auto flex items-center gap-1 shrink-0 [app-region:no-drag]",
              )}
            >
              {showBrandTitlebar && !isMacDesktop && (
                <DesktopTopOverlayActionButton
                  title={toggleSidebarTitle}
                  shortcut={toggleSidebarShortcutLabel}
                  ariaLabel={toggleSidebarTitle}
                  testId="desktop-top-logo-sidebar-toggle"
                  buttonClassName="group relative size-8 overflow-hidden rounded-lg"
                  onClick={onToggleSidebar}
                >
                  <span
                    aria-hidden="true"
                    data-desktop-logo-visual
                    className="flex size-7 items-center justify-center transition-opacity duration-150 group-hover:opacity-0 group-focus-visible:opacity-0"
                  >
                    <ZCodeStartupLogoBadge size="titlebar" animated={false} />
                  </span>
                  <SidebarToggleIcon className="absolute inset-0 m-auto size-4 opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100" />
                </DesktopTopOverlayActionButton>
              )}

              {isMacDesktop && (
                <DesktopTopOverlayActionButton
                  title={toggleSidebarTitle}
                  shortcut={toggleSidebarShortcutLabel}
                  ariaLabel={toggleSidebarTitle}
                  onClick={onToggleSidebar}
                >
                  <SidebarToggleIcon className="size-4" />
                </DesktopTopOverlayActionButton>
              )}

              {hideTaskNavigationButtons ? null : (
                <>
                  <DesktopTopOverlayActionButton
                    title={taskBackTitle}
                    shortcut={goBackShortcutLabel}
                    ariaLabel={taskBackTitle}
                    testId="desktop-top-nav-back"
                    disabled={!canTaskNavBack}
                    onClick={onGoBack}
                  >
                    <ArrowLeftIcon className="size-4" />
                  </DesktopTopOverlayActionButton>
                  <DesktopTopOverlayActionButton
                    title={taskForwardTitle}
                    shortcut={goForwardShortcutLabel}
                    ariaLabel={taskForwardTitle}
                    disabled={!canTaskNavForward}
                    onClick={onGoForward}
                  >
                    <ArrowRightIcon className="size-4" />
                  </DesktopTopOverlayActionButton>
                </>
              )}

              <div
                aria-hidden={!isNewTaskButtonVisible}
                className={cn(
                  "inline-flex overflow-hidden transition-opacity duration-300 ease-out",
                  isNewTaskButtonVisible ? "w-7 opacity-100" : "pointer-events-none w-0 opacity-0",
                )}
              >
                <DesktopTopOverlayActionButton
                  title={newTaskDisabledReason ?? newTaskTitle}
                  shortcut={newTaskShortcutLabel}
                  ariaLabel={newTaskTitle}
                  disabled={Boolean(newTaskDisabledReason)}
                  onClick={onCreateTask}
                >
                  <MessageCirclePlus className="size-4" />
                </DesktopTopOverlayActionButton>
              </div>

              <UpdateStatusButton
                platform={platform}
                version={updateReadyVersion}
                updateState={updateState}
                isMacDesktop={isMacDesktop}
                isWindowsDesktop={isWindowsDesktop}
              />
            </div>
          )}
        </div>
      </div>
    </SidebarTooltipProvider>
  );
}
