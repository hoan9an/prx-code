import {
  CONCRETE_THEME_IDS,
  SELECTABLE_THEME_IDS,
  THEME_REGISTRY,
  type Theme,
} from "@zcode/shared";
import { Palette } from "lucide-react";
import { Button } from "@/components/ui/button.js";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu.js";
import { useZCodeIntl } from "@/i18n/IntlProvider.js";
import { useZCodeStore } from "@/store/StoreProvider.js";

export function WebRemoteControlThemeMenu() {
  const { intl } = useZCodeIntl();
  const theme = useZCodeStore((state) => state.theme);
  const setTheme = useZCodeStore((state) => state.setTheme);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label={intl.formatMessage({ id: "webRemoteControl.themeMenu.trigger" })}
        >
          <Palette className="size-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuRadioGroup
          value={theme}
          onValueChange={(value) => {
            if ((SELECTABLE_THEME_IDS as readonly string[]).includes(value)) {
              setTheme(value as Theme);
            }
          }}
        >
          {SELECTABLE_THEME_IDS.map((option) => {
            const meta =
              option === "system"
                ? null
                : THEME_REGISTRY[option as (typeof CONCRETE_THEME_IDS)[number]];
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
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
