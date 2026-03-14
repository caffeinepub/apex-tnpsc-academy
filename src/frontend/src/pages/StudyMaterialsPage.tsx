import { useQuery } from "@tanstack/react-query";
import { BookOpen, FileText, StickyNote, Video } from "lucide-react";
import { useState } from "react";
import type { StudyMaterial } from "../backend";
import { Badge } from "../components/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import { Skeleton } from "../components/ui/skeleton";
import { useActor } from "../hooks/useActor";

const TYPES = ["All", "PDF", "Video", "Notes"];

const typeIcon = (type: string) => {
  if (type === "PDF") return <FileText size={18} className="text-red-500" />;
  if (type === "Video") return <Video size={18} className="text-blue-500" />;
  if (type === "Notes")
    return <StickyNote size={18} className="text-yellow-500" />;
  return <BookOpen size={18} className="text-muted-foreground" />;
};

export default function StudyMaterialsPage() {
  const { actor } = useActor();
  const [filter, setFilter] = useState("All");

  const { data: materials = [], isLoading } = useQuery<StudyMaterial[]>({
    queryKey: ["studyMaterials"],
    queryFn: () => actor!.getActiveStudyMaterials(),
    enabled: !!actor,
  });

  const filtered =
    filter === "All"
      ? materials
      : materials.filter((m) => m.materialType === filter);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-8">
        <h1 className="font-display text-4xl font-bold text-primary mb-2">
          Study Materials
        </h1>
        <p className="text-muted-foreground">
          Access curated resources for your TNPSC preparation
        </p>
      </div>

      <div
        className="flex flex-wrap gap-2 mb-8"
        data-ocid="materials.filter.tab"
      >
        {TYPES.map((t) => (
          <button
            type="button"
            key={t}
            onClick={() => setFilter(t)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium border transition-colors ${
              filter === t
                ? "bg-primary text-primary-foreground border-primary"
                : "border-border hover:border-primary text-muted-foreground hover:text-primary"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          data-ocid="materials.loading_state"
        >
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-48" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div
          className="text-center py-16 text-muted-foreground"
          data-ocid="materials.empty_state"
        >
          No study materials available.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((m, i) => (
            <Card
              key={Number(m.id)}
              className="hover:shadow-card transition-all"
              data-ocid={`materials.item.${i + 1}`}
            >
              <CardHeader className="pb-2">
                <div className="flex items-center gap-2">
                  {typeIcon(m.materialType)}
                  <Badge variant="outline" className="text-xs">
                    {m.materialType}
                  </Badge>
                </div>
                <CardTitle className="text-base text-primary mt-1">
                  {m.title}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-xs font-medium text-accent mb-1">
                  {m.subject}
                </p>
                <p className="text-sm text-muted-foreground">{m.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
