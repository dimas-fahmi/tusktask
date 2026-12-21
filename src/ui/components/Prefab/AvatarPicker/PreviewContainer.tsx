import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/src/ui/shadcn/components/ui/avatar";
import { useAvatarPickerCtx } from ".";

const PreviewContainer = () => {
  const { myData, imgSrc } = useAvatarPickerCtx();

  return (
    <Avatar className={"w-full h-full rounded-full overflow-hidden"}>
      {imgSrc && <AvatarImage src={imgSrc} />}
      <AvatarFallback className={"[container-type:inline-size] w-full h-full"}>
        <span
          className={"block whitespace-nowrap text-[clamp(16px,15cqi,80px)]"}
        >
          {myData?.name?.[0]}
        </span>
      </AvatarFallback>
    </Avatar>
  );
};
export default PreviewContainer;
