import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function StatCard({
  label,
  value,
  helper,
}: {
  label: string;
  value: string;
  helper?: string;
}) {
  return (
    <Card className="overflow-hidden">
      <CardHeader className="pb-2">
        <p className="eyebrow-label">{label}</p>
        <CardTitle className="text-3xl sm:text-[2.2rem]">{value}</CardTitle>
      </CardHeader>
      {helper ? (
        <CardContent className="pt-0 text-sm text-muted-foreground">{helper}</CardContent>
      ) : null}
    </Card>
  );
}
