import { useQuery } from "@tanstack/react-query";
import { Bell } from "lucide-react";
import { useState } from "react";
import type { Announcement } from "../backend";
import { Badge } from "../components/ui/badge";
import { Card, CardContent } from "../components/ui/card";
import { Skeleton } from "../components/ui/skeleton";
import { useActor } from "../hooks/useActor";

const CATEGORIES = ["All", "Notification", "Result", "News"];

export default function AnnouncementsPage() {
  const { actor } = useActor();
  const [filter, setFilter] = useState("All");

  const { data: announcements = [], isLoading } = useQuery<Announcement[]>({
    queryKey: ["announcements"],
    queryFn: () => actor!.getAllAnnouncements(),
    enabled: !!actor,
  });

  const filtered =
    filter === "All"
      ? announcements
      : announcements.filter((a) => a.category === filter);
  const formatDate = (t: bigint) =>
    new Date(Number(t)).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-8">
        <h1 className="font-display text-4xl font-bold text-primary mb-2">
          Announcements
        </h1>
        <p className="text-muted-foreground">
          Stay updated with the latest exam notifications and results
        </p>
      </div>

      <div
        className="flex flex-wrap gap-2 mb-8"
        data-ocid="announcements.filter.tab"
      >
        {CATEGORIES.map((c) => (
          <button
            type="button"
            key={c}
            onClick={() => setFilter(c)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium border transition-colors ${
              filter === c
                ? "bg-primary text-primary-foreground border-primary"
                : "border-border hover:border-primary text-muted-foreground hover:text-primary"
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="space-y-4" data-ocid="announcements.loading_state">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div
          className="text-center py-16 text-muted-foreground"
          data-ocid="announcements.empty_state"
        >
          No announcements found.
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((a, i) => (
            <Card
              key={Number(a.id)}
              className={`${a.isImportant ? "border-l-4 border-l-accent" : ""}`}
              data-ocid={`announcements.item.${i + 1}`}
            >
              <CardContent className="py-4 px-5">
                <div className="flex items-start gap-3">
                  <Bell
                    size={18}
                    className={`mt-0.5 shrink-0 ${a.isImportant ? "text-accent" : "text-muted-foreground"}`}
                  />
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <h3 className="font-semibold text-primary">{a.title}</h3>
                      {a.isImportant && (
                        <Badge className="bg-accent text-white text-xs">
                          Important
                        </Badge>
                      )}
                      <Badge variant="outline" className="text-xs">
                        {a.category}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground mb-2">
                      {a.content}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatDate(a.date)}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
