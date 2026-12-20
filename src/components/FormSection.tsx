import { ChevronDownIcon } from "lucide-react";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "./ui/collapsible";

type FormSectionProps = {
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
  disableCollapse?: boolean;
};

export default function FormSection({
  icon,
  title,
  children,
  disableCollapse,
}: FormSectionProps) {
  return (
    <Collapsible
      disabled={disableCollapse}
      defaultOpen
      className="overflow-hidden rounded-lg border disabled:cursor-not-allowed"
    >
      <CollapsibleTrigger className="group flex w-full items-center gap-3 border-b bg-muted/40 px-5 py-3 disabled:cursor-not-allowed">
        <span className="text-primary">{icon}</span>

        <h2 className="font-semibold text-primary">{title}</h2>
        <ChevronDownIcon className="text-primary ml-auto transition-transform group-data-[state=open]:rotate-180" />
      </CollapsibleTrigger>

      <CollapsibleContent className="p-5">{children}</CollapsibleContent>
    </Collapsible>
  );
}
