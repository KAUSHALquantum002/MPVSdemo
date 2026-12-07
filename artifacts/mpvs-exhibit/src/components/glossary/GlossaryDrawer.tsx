import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useIsMobile } from "@/hooks/use-mobile";
import { GlossarySearch } from "./GlossarySearch";

export function GlossaryDrawer({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const isMobile = useIsMobile();
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side={isMobile ? "bottom" : "right"} className={isMobile ? "max-h-[85dvh] overflow-y-auto rounded-t-2xl" : "w-full overflow-y-auto sm:max-w-md"}>
        <SheetHeader>
          <SheetTitle>Glossary</SheetTitle>
          <SheetDescription>Plain-language definitions for every technical term in the exhibit.</SheetDescription>
        </SheetHeader>
        <div className="mt-4"><GlossarySearch idPrefix="drawer-glossary" /></div>
      </SheetContent>
    </Sheet>
  );
}
