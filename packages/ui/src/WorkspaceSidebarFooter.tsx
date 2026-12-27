import { useSetInterfaceModeWithTelemetry } from "@/lib/appTelemetry.js";
import { ControlHintTooltip } from "@/ControlHintTooltip.js";
import type { Locale, UserInfo } from "@zcode/shared";
import { memo, useCallback, useEffect, useState, type ReactNode } from "react";
import {
  DesktopCommandIds,
  LOCALE_NATIVE_NAMES,
  SELECTABLE_THEME_IDS,
  SUPPORTED_LOCALES,
  THEME_REGISTRY,
} from "@zcode/shared";
import {
  TID_LOGIN_MENU_ITEM,
  TID_LOGIN_TRIGGER,
  TID_LOGOUT_BUTTON,
  TID_TASK_SETTINGS_BUTTON,
} from "@zcode/shared/test-ids";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar.js";
import { cn } from "@/components/lib/utils.js";
import { Button } from "@/components/ui/button.js";
import { toast } from "@/components/ui/toast.js";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu.js";
import {
  BarChart3Icon,
  Copy,
  LifeBuoyIcon,
  PencilRuler,
  Globe,
  LogInIcon,
  LogOut,
  Maximize,
  Palette,
  RocketIcon,
  Settings,
  User,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { usePlatform } from "@/hooks/usePlatform.js";
import { useZCodeIntl } from "@/i18n/IntlProvider.js";
import { useShortcutCommandLabel } from "@/shortcuts/useShortcutBindings.js";
import { useZCodeStore } from "@/store/StoreProvider.js";
import { normalizeInterfaceMode } from "@/lib/interfaceMode.js";
import type { Theme } from "@/useTheme.js";
import { WorkspaceWebRemoteControlTrigger } from "@/WorkspaceWebRemoteControlTrigger.js";
import type { CodingPlanFunnelContext } from "@/lib/codingPlanFunnelTelemetry.js";
import { setPendingSettingsSection } from "@/lib/settingsNavigation.js";
import { useVibePrxAccount } from "@/vibeprx/useVibePrxAccount.js";

const DESKTOP_ZOOM_MIN_LEVEL = -3;
const DESKTOP_ZOOM_MAX_LEVEL = 5;

export const WorkspaceSidebarFooter = memo(function WorkspaceSidebarFooterComponent({
  theme,
  localeMenuValue,
  onLocaleChange,
  onThemeChange,
  onSettingsButtonClick,
  settingsButtonMode = "settings",
  workspacePath,
  workspaceIdentity,
  workspaceRemoteSessionId,
  activeTaskId,
  isDesktop = false,
  banner,
  className,
}: {
  theme: Theme;
  localeMenuValue: Locale | "system";
  onLocaleChange: (value: string) => void;
  onThemeChange: (value: string) => void;
  onSettingsButtonClick?: () => void;
  onUsageClick?: () => void;
  onUpgradeClick?: (providerId: string, funnelContext?: CodingPlanFunnelContext) => void;
  onLogin?: () => void;
  onLogout?: () => void;
  settingsButtonMode?: "settings" | "back";
  user?: UserInfo | null;
  workspacePath?: string;
  workspaceIdentity?: string;
  workspaceRemoteSessionId?: string;
  activeTaskId?: string | null;
  isDesktop?: boolean;
  banner?: ReactNode;
  className?: string;
}) {
  const { intl } = useZCodeIntl();
  const platform = usePlatform();
  const acct = useVibePrxAccount();
  const interfaceMode = useZCodeStore((state) => state.interfaceMode);
  const setInterfaceMode = useSetInterfaceModeWithTelemetry(platform, "app.profile");
  const zoomInShortcutLabel = useShortcutCommandLabel("zoomIn");
  const zoomOutShortcutLabel = useShortcutCommandLabel("zoomOut");
  const resetZoomShortcutLabel = useShortcutCommandLabel("resetZoom");

  const displayName = acct.connected
    ? acct.clientState?.accountLabel || "VibePRX"
    : intl.formatMessage({ id: "sidebar.profile.notLoggedIn" });
  const accountId =
    acct.clientState?.key?.keyPrefix || acct.clientState?.principal || "";

  const settingsButtonLabel =
    settingsButtonMode === "back"
      ? intl.formatMessage({ id: "workspace.backToWorkspace" })
      : intl.formatMessage({ id: "settings.title" });

  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [desktopZoomLevel, setDesktopZoomLevel] = useState(0);
  const runDesktopZoomCommand = useCallback(
    (command: (typeof DesktopCommandIds)["ZoomIn" | "ZoomOut" | "ResetZoom"]) => {
      void platform.executeDesktopCommand(command);
    },
    [platform],
  );

  useEffect(() => {
    if (!isDesktop) {
      setDesktopZoomLevel(0);
      return;
    }

    let isCancelled = false;
    void platform.getDesktopZoomLevel?.().then((state) => {
      if (!isCancelled && Number.isFinite(state.zoomLevel)) {
        setDesktopZoomLevel(state.zoomLevel);
      }
    });

    const dispose = platform.onDesktopZoomLevelChanged?.((state) => {
      if (Number.isFinite(state.zoomLevel)) {
        setDesktopZoomLevel(state.zoomLevel);
      }
    });

    return () => {
      isCancelled = true;
      dispose?.();
    };
  }, [isDesktop, platform]);

  const copyAccountId = async () => {
    if (!accountId) return;
    try {
      await navigator.clipboard.writeText(accountId);
      toast(intl.formatMessage({ id: "sidebar.profile.userIdCopied" }));
    } catch {
      toast(intl.formatMessage({ id: "sidebar.profile.userIdCopyFailed" }));
    }
  };

  const canResetDesktopZoom = desktopZoomLevel !== 0;
  const canZoomIn = desktopZoomLevel < DESKTOP_ZOOM_MAX_LEVEL;
  const canZoomOut = desktopZoomLevel > DESKTOP_ZOOM_MIN_LEVEL;

  return (
    <footer className={cn("flex shrink-0 flex-col gap-2.5 px-4 pt-2 pb-4", className)}>
      {banner}
      <div className="flex min-w-0 gap-2">
        <DropdownMenu open={profileMenuOpen} onOpenChange={setProfileMenuOpen}>
          <DropdownMenuTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size={"lg"}
              className="min-w-0 flex-1 justify-start gap-2 overflow-hidden rounded-tl-2xl rounded-bl-2xl border-0 pl-0"
              data-testid={TID_LOGIN_TRIGGER}
              aria-label={displayName}
            >
              <Avatar size="default">
                {acct.connected && acct.avatarUrl ? (
                  <AvatarImage
                    key={acct.avatarUrl}
                    src={acct.avatarUrl}
                    alt={displayName}
                    referrerPolicy="no-referrer"
                    className="object-cover"
                  />
                ) : null}
                <AvatarFallback
                  className={
                    acct.connected
                      ? "bg-[#9e6b16]/15 text-[11px] font-semibold text-[#9e6b16] [.dark_&]:bg-[#e5b359]/15 [.dark_&]:text-[#e5b359]"
                      : "bg-background text-foreground"
                  }
                >
                  {acct.connected ? acct.initials : <User className="size-4" />}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1 overflow-hidden text-left">
                <div className="flex min-w-0 items-center gap-1.5">
                  <span className="min-w-0 truncate text-ui-base font-semibold text-foreground">
                    {displayName}
                  </span>
                </div>
              </div>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="start"
            className="w-max min-w-52 max-w-[calc(100vw-2rem)]"
            forceMount
          >
            {acct.connected ? (
              <>
                <div
                  data-testid="profile-menu-header"
                  className="flex max-w-80 items-center gap-2 px-2 py-1.5"
                >
                  <Avatar size="default">
                    {acct.avatarUrl ? (
                      <AvatarImage
                        key={acct.avatarUrl}
                        src={acct.avatarUrl}
                        alt={displayName}
                        referrerPolicy="no-referrer"
                        className="object-cover"
                      />
                    ) : null}
                    <AvatarFallback className="bg-[#9e6b16]/15 text-[11px] font-semibold text-[#9e6b16] [.dark_&]:bg-[#e5b359]/15 [.dark_&]:text-[#e5b359]">
                      {acct.initials}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex min-w-0 items-center gap-1.5">
                      <span
                        data-testid="profile-menu-name"
                        className="truncate text-ui-base font-medium"
                      >
                        {displayName}
                      </span>
                      {acct.planLabel ? (
                        <span
                          data-testid="profile-menu-plan"
                          className="shrink-0 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-1.5 py-px text-[10px] font-medium text-emerald-500"
                        >
                          {acct.planLabel}
                        </span>
                      ) : null}
                    </div>
                    {accountId ? (
                      <div className="flex min-w-0 items-center gap-1 text-ui-sm text-foreground-subtle">
                        <span data-testid="profile-menu-id" className="min-w-0 truncate font-mono text-ui-xs">
                          {accountId}
                        </span>
                        <DropdownMenuItem
                          asChild
                          className="data-[highlighted]:bg-transparent data-[highlighted]:hover:bg-menu-hover data-[highlighted]:focus-visible:bg-menu-hover"
                          onSelect={(event) => {
                            event.preventDefault();
                            void copyAccountId();
                          }}
                        >
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-xs"
                            data-testid="copy-user-id"
                            className="min-h-0 p-0 text-foreground-subtle"
                            aria-label={intl.formatMessage({ id: "sidebar.profile.copyUserId" })}
                          >
                            <Copy className="size-3" />
                          </Button>
                        </DropdownMenuItem>
                      </div>
                    ) : null}
                  </div>
                </div>
                <DropdownMenuSeparator />
              </>
            ) : null}
            <DropdownMenuSub>
              <DropdownMenuSubTrigger>
                <Globe className="size-4" />
                {intl.formatMessage({ id: "settings.locale" })}
              </DropdownMenuSubTrigger>
              <DropdownMenuSubContent className="w-48">
                <DropdownMenuRadioGroup value={localeMenuValue} onValueChange={onLocaleChange}>
                  <DropdownMenuRadioItem value="system">
                    {intl.formatMessage({ id: "sidebar.settings.systemDefault" })}
                  </DropdownMenuRadioItem>
                  {SUPPORTED_LOCALES.map((loc) => (
                    <DropdownMenuRadioItem key={loc} value={loc} lang={loc}>
                      {LOCALE_NATIVE_NAMES[loc]}
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
              </DropdownMenuSubContent>
            </DropdownMenuSub>
            <DropdownMenuSub>
              <DropdownMenuSubTrigger>
                <Palette className="size-4" />
                {intl.formatMessage({ id: "settings.themeMode" })}
              </DropdownMenuSubTrigger>
              <DropdownMenuSubContent className="w-56">
                <DropdownMenuRadioGroup value={theme} onValueChange={onThemeChange}>
                  {SELECTABLE_THEME_IDS.map((option) => {
                    const meta = option === "system" ? null : THEME_REGISTRY[option];
                    return (
                      <DropdownMenuRadioItem key={option} value={option}>
                        <span className="flex items-center gap-2">
                          {meta ? (
                            <span
                              aria-hidden="true"
                              className="size-3 shrink-0 rounded-full border border-border"
                              style={{ background: `linear-gradient(135deg, ${meta.bg} 55%, ${meta.accent} 55%)` }}
                            />
                          ) : null}
                          <span>
                            {option === "system"
                              ? intl.formatMessage({ id: "sidebar.settings.systemDefault" })
                              : intl.formatMessage({ id: `sidebar.settings.theme.${option}` })}
                          </span>
                        </span>
                      </DropdownMenuRadioItem>
                    );
                  })}
                </DropdownMenuRadioGroup>
              </DropdownMenuSubContent>
            </DropdownMenuSub>
            <DropdownMenuSub>
              <DropdownMenuSubTrigger>
                <PencilRuler className="size-4" />
                {intl.formatMessage({ id: "settings.interfaceMode" })}
              </DropdownMenuSubTrigger>
              <DropdownMenuSubContent className="w-48">
                <DropdownMenuRadioGroup
                  value={interfaceMode}
                  onValueChange={(value) => setInterfaceMode(normalizeInterfaceMode(value))}
                >
                  <DropdownMenuRadioItem value="coding">
                    {intl.formatMessage({ id: "settings.interfaceMode.coding" })}
                  </DropdownMenuRadioItem>
                  <DropdownMenuRadioItem value="office">
                    {intl.formatMessage({ id: "settings.interfaceMode.office" })}
                  </DropdownMenuRadioItem>
                </DropdownMenuRadioGroup>
              </DropdownMenuSubContent>
            </DropdownMenuSub>
            {isDesktop ? (
              <DropdownMenuSub>
                <DropdownMenuSubTrigger>
                  <ZoomIn className="size-4" />
                  {intl.formatMessage({ id: "sidebar.settings.interfaceZoom" })}
                </DropdownMenuSubTrigger>
                <DropdownMenuSubContent className="w-50">
                  <DropdownMenuItem
                    disabled={!canZoomIn}
                    onSelect={() => runDesktopZoomCommand(DesktopCommandIds.ZoomIn)}
                  >
                    <ZoomIn className="size-4" />
                    {intl.formatMessage({ id: "titleBar.menu.view.zoomIn" })}
                    <DropdownMenuShortcut>{zoomInShortcutLabel}</DropdownMenuShortcut>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    disabled={!canZoomOut}
                    onSelect={() => runDesktopZoomCommand(DesktopCommandIds.ZoomOut)}
                  >
                    <ZoomOut className="size-4" />
                    {intl.formatMessage({ id: "titleBar.menu.view.zoomOut" })}
                    <DropdownMenuShortcut>{zoomOutShortcutLabel}</DropdownMenuShortcut>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    disabled={!canResetDesktopZoom}
                    onSelect={() => runDesktopZoomCommand(DesktopCommandIds.ResetZoom)}
                  >
                    <Maximize className="size-4" />
                    {intl.formatMessage({ id: "titleBar.menu.view.actualSize" })}
                    <DropdownMenuShortcut>{resetZoomShortcutLabel}</DropdownMenuShortcut>
                  </DropdownMenuItem>
                </DropdownMenuSubContent>
              </DropdownMenuSub>
            ) : null}
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={() => platform.openExternal(acct.usageUrl)}>
              <BarChart3Icon className="size-4" />
              {intl.formatMessage({ id: "sidebar.usage.plan.openStats" })}
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={() => platform.openExternal(acct.billingUrl)}>
              <RocketIcon className="size-4" />
              {intl.formatMessage({ id: "sidebar.usage.plan.upgrade" })}
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={() => platform.openExternal(acct.supportUrl)}>
              <LifeBuoyIcon className="size-4" />
              {intl.formatMessage({ id: "vibeprx.support" })}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            {acct.connected && !acct.authError ? (
              <DropdownMenuItem
                onSelect={() => void acct.signOut({ revokeServer: true })}
                data-testid={TID_LOGOUT_BUTTON}
              >
                <LogOut className="size-4" />
                {intl.formatMessage({ id: "app.logout" })}
              </DropdownMenuItem>
            ) : (
              <DropdownMenuItem
                onSelect={() => {
                  setPendingSettingsSection("modelProvider");
                  if (settingsButtonMode !== "back") {
                    onSettingsButtonClick?.();
                  }
                }}
                data-testid={TID_LOGIN_MENU_ITEM}
              >
                <LogInIcon className="size-4" />
                {intl.formatMessage({ id: acct.authError ? "vibeprx.reSignIn" : "vibeprx.signIn" })}
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
        <div className="flex shrink-0 items-center gap-1.5">
          {isDesktop && workspacePath ? (
            <WorkspaceWebRemoteControlTrigger
              workspacePath={workspacePath}
              workspaceIdentity={workspaceIdentity}
              remoteSessionId={workspaceRemoteSessionId}
              initialTaskId={activeTaskId ?? undefined}
              compact
            />
          ) : null}
          <ControlHintTooltip title={settingsButtonLabel}>
            <Button
              type="button"
              variant="ghost"
              size="icon-lg"
              data-testid={TID_TASK_SETTINGS_BUTTON}
              aria-label={settingsButtonLabel}
              disabled={!onSettingsButtonClick}
              onClick={onSettingsButtonClick}
            >
              <Settings className="size-4" />
            </Button>
          </ControlHintTooltip>
        </div>
      </div>
    </footer>
  );
});
