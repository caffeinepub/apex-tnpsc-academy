import { useQuery } from "@tanstack/react-query";
import { Clock, IndianRupee } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import type { Course } from "../backend";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import { Skeleton } from "../components/ui/skeleton";
import { useActor } from "../hooks/useActor";

const EXAM_TYPES = ["All", "Group 1", "Group 2", "Group 4", "VAO", "CCSE"];

export default function CoursesPage() {
  const { actor } = useActor();
  const [filter, setFilter] = useState("All");

  const { data: courses = [], isLoading } = useQuery<Course[]>({
    queryKey: ["courses"],
    queryFn: () => actor!.getActiveCourses(),
    enabled: !!actor,
  });

  const filtered =
    filter === "All" ? courses : courses.filter((c) => c.examType === filter);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-8">
        <h1 className="font-display text-4xl font-bold text-primary mb-2">
          Our Courses
        </h1>
        <p className="text-muted-foreground">
          Comprehensive exam preparation for all TNPSC examinations
        </p>
      </div>

      {/* Filter */}
      <div className="flex flex-wrap gap-2 mb-8" data-ocid="courses.filter.tab">
        {EXAM_TYPES.map((t) => (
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
          data-ocid="courses.loading_state"
        >
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-56" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div
          className="text-center py-16 text-muted-foreground"
          data-ocid="courses.empty_state"
        >
          No courses found for this category.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((course, i) => (
            <Card
              key={Number(course.id)}
              className="hover:shadow-card transition-all"
              data-ocid={`courses.item.${i + 1}`}
            >
              <CardHeader>
                <div className="flex items-start justify-between">
                  <Badge className="bg-primary/10 text-primary border-primary/20">
                    {course.examType}
                  </Badge>
                </div>
                <CardTitle className="font-display text-xl text-primary mt-2">
                  {course.name}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4 line-clamp-3">
                  {course.description}
                </p>
                <div className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-1 text-muted-foreground">
                    <Clock size={14} />
                    {course.duration}
                  </span>
                  <span className="flex items-center gap-1 font-semibold text-accent">
                    <IndianRupee size={14} />
                    {Number(course.fee).toLocaleString("en-IN")}
                  </span>
                </div>
                <Button
                  className="w-full mt-4 bg-accent hover:bg-accent/90 text-white border-0"
                  asChild
                  data-ocid={`courses.enquire.button.${i + 1}`}
                >
                  <Link to="/contact">Enquire Now</Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
