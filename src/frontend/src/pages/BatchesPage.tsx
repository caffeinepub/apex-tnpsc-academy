import { useQuery } from "@tanstack/react-query";
import { Calendar, Clock, IndianRupee, Users } from "lucide-react";
import { Link } from "react-router-dom";
import type { Batch } from "../backend";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Card, CardContent } from "../components/ui/card";
import { Skeleton } from "../components/ui/skeleton";
import { useActor } from "../hooks/useActor";

export default function BatchesPage() {
  const { actor } = useActor();

  const { data: batches = [], isLoading } = useQuery<Batch[]>({
    queryKey: ["batches"],
    queryFn: () => actor!.getAllBatches(),
    enabled: !!actor,
  });

  const formatDate = (t: bigint) =>
    new Date(Number(t)).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  const formatFee = (f: bigint) => Number(f).toLocaleString("en-IN");

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-8">
        <h1 className="font-display text-4xl font-bold text-primary mb-2">
          Upcoming Batches
        </h1>
        <p className="text-muted-foreground">
          Enroll in our upcoming batches and kickstart your TNPSC preparation
        </p>
      </div>

      {isLoading ? (
        <div className="space-y-4" data-ocid="batches.loading_state">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
      ) : batches.length === 0 ? (
        <div
          className="text-center py-16 text-muted-foreground"
          data-ocid="batches.empty_state"
        >
          No upcoming batches at the moment. Please check back soon.
        </div>
      ) : (
        <div className="space-y-4">
          {batches.map((b, i) => (
            <Card
              key={Number(b.id)}
              className="hover:shadow-card transition-all"
              data-ocid={`batches.item.${i + 1}`}
            >
              <CardContent className="py-5 px-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex-1">
                    <h3 className="font-display text-lg font-bold text-primary mb-2">
                      {b.courseName}
                    </h3>
                    <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Calendar size={14} />
                        {formatDate(b.startDate)}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock size={14} />
                        {b.timing}
                      </span>
                      <span className="flex items-center gap-1">
                        <Users size={14} />
                        {Number(b.seatsAvailable)} seats available
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <Badge
                        className={
                          b.mode === "Online"
                            ? "bg-green-100 text-green-800 border-green-300"
                            : "bg-blue-100 text-blue-800 border-blue-300"
                        }
                      >
                        {b.mode}
                      </Badge>
                      <div className="flex items-center gap-1 mt-1 text-accent font-bold">
                        <IndianRupee size={14} />
                        {formatFee(b.fee)}
                      </div>
                    </div>
                    <Button
                      className="bg-accent hover:bg-accent/90 text-white border-0 shrink-0"
                      asChild
                      data-ocid={`batches.book.button.${i + 1}`}
                    >
                      <Link to="/contact">Book Now</Link>
                    </Button>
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
