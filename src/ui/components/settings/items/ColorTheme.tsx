import { IconPaint } from "@tabler/icons-react";
import { useMutation } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { useShallow } from "zustand/react/shallow";
import { COLOR_THEME_IDS } from "@/src/app/colorTheme";
import { useDynamicTranslation } from "@/src/hooks/useDynamicTranslation";
import { useHandleQueryError } from "@/src/hooks/useHandleQueryError";
import { useMyData } from "@/src/hooks/useMyData";
import { usePreferences } from "@/src/hooks/usePreferences";
import { getQueryClient, useTRPC } from "@/src/lib/trpc/client/client";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/src/ui/shadcn/components/ui/select";
import { SettingItem, SettingItemAction, SettingItemInfo } from "..";

const ColorTheme = () => {
  const t = useTranslations();

  const { getColorTheme } = useDynamicTranslation();

  const [current, set] = usePreferences(
    useShallow((s) => [s.states.colorThemeId, s.actions.setColorThemeId]),
  );

  const { name: currentName } = getColorTheme(current);

  const { data: myData } = useMyData();

  const trpc = useTRPC();
  const { queryKey } = useMyData();
  const qc = getQueryClient();
  const { toast } = useHandleQueryError();

  const { mutate, isPending } = useMutation({
    ...trpc.myData.update.mutationOptions(),
    onMutate: async (data, ctx) => {
      await ctx.client.cancelQueries({
        queryKey: queryKey,
      });

      const prevData = ctx.client.getQueryData(queryKey);

      if (prevData) {
        ctx.client.setQueryData(queryKey, () => ({
          ...prevData,
          ...data,
        }));
      }

      return { prevData };
    },
    onError: (err, _newData, onMutateResult, ctx) => {
      toast("failed_user_mutation", err, true);

      if (onMutateResult?.prevData) {
        ctx.client.setQueryData(queryKey, onMutateResult?.prevData);
      }
    },
    onSuccess: () => {},
    onSettled: () => {
      qc.invalidateQueries({
        queryKey,
      });
    },
  });

  return (
    <SettingItem>
      <SettingItemInfo icon={IconPaint} name={t("common.color_theme")} />
      <SettingItemAction>
        <Select value={current} disabled={isPending}>
          <SelectTrigger size="sm" className={"min-w-24 text-xs"}>
            <SelectValue>{currentName}</SelectValue>
          </SelectTrigger>

          <SelectContent>
            {COLOR_THEME_IDS.map((id) => {
              const { name } = getColorTheme(id);

              return (
                <SelectItem
                  key={id}
                  value={id}
                  onClick={() => {
                    set(id);
                    if (!myData) return;
                    mutate({
                      colorThemeId: id,
                    });
                  }}
                >
                  {name}
                </SelectItem>
              );
            })}
          </SelectContent>
        </Select>
      </SettingItemAction>
    </SettingItem>
  );
};
export default ColorTheme;
