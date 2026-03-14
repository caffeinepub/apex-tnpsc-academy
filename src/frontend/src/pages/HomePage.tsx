import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  Bell,
  BookOpen,
  Calendar,
  ChevronRight,
  Star,
  Trophy,
  Users,
} from "lucide-react";
import { Link } from "react-router-dom";
import type { Announcement, Batch, Testimonial } from "../backend";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import { useActor } from "../hooks/useActor";

const EXAM_CATEGORIES = [
  {
    name: "Group 1",
    desc: "Deputy Collector, DSP and more",
    color: "bg-blue-50 border-blue-200",
  },
  {
    name: "Group 2/2A",
    desc: "Junior Assistant, Revenue Inspector",
    color: "bg-green-50 border-green-200",
  },
  {
    name: "Group 4/VAO",
    desc: "Village Administrative Officer",
    color: "bg-orange-50 border-orange-200",
  },
  {
    name: "CCSE",
    desc: "Combined Civil Services Exam",
    color: "bg-purple-50 border-purple-200",
  },
];

const STATS = [
  { icon: Trophy, value: "500+", label: "Selections" },
  { icon: Users, value: "5000+", label: "Students" },
  { icon: BookOpen, value: "10+", label: "Years Experience" },
  { icon: Star, value: "50+", label: "Expert Faculty" },
];

export default function HomePage() {
  const { actor } = useActor();

  const { data: announcements = [] } = useQuery<Announcement[]>({
    queryKey: ["announcements"],
    queryFn: () => actor!.getAllAnnouncements(),
    enabled: !!actor,
  });

  const { data: batches = [] } = useQuery<Batch[]>({
    queryKey: ["batches"],
    queryFn: () => actor!.getAllBatches(),
    enabled: !!actor,
  });

  const { data: testimonials = [] } = useQuery<Testimonial[]>({
    queryKey: ["testimonials"],
    queryFn: () => actor!.getApprovedTestimonials(),
    enabled: !!actor,
  });

  const topAnnouncements = announcements.slice(0, 3);
  const upcomingBatches = batches.slice(0, 3);

  const formatDate = (t: bigint) =>
    new Date(Number(t)).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  const formatFee = (f: bigint) => `₹${Number(f).toLocaleString("en-IN")}`;

  return (
    <div>
      {/* Hero */}
      <section
        className="relative bg-primary text-primary-foreground overflow-hidden"
        data-ocid="hero.section"
      >
        <div
          className="absolute inset-0 opacity-5"
          style={{
            backgroundImage:
              "repeating-linear-gradient(45deg, white 0, white 1px, transparent 0, transparent 50%)",
            backgroundSize: "20px 20px",
          }}
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 md:py-32">
          <div className="max-w-3xl">
            <Badge className="bg-accent/20 text-accent border-accent/30 mb-4">
              Tamil Nadu's Premier TNPSC Coaching
            </Badge>
            <h1 className="font-display text-4xl md:text-6xl font-bold leading-tight mb-6">
              Achieve Your <span className="text-accent">TNPSC Dream</span> with
              Apex Academy
            </h1>
            <p className="text-lg md:text-xl opacity-80 mb-8 leading-relaxed">
              Expert coaching for Group 1, 2, 4, VAO and CCSE exams. Structured
              curriculum, experienced faculty, and a proven track record of 500+
              selections.
            </p>
            <div className="flex flex-wrap gap-4">
              <Button
                size="lg"
                className="bg-accent hover:bg-accent/90 text-white border-0"
                asChild
                data-ocid="hero.explore_courses.button"
              >
                <Link to="/courses">
                  Explore Courses <ArrowRight size={16} className="ml-2" />
                </Link>
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="border-white/40 text-primary-foreground bg-white/10 hover:bg-white/20"
                asChild
                data-ocid="hero.enquire.button"
              >
                <Link to="/contact">Enquire Now</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-accent" data-ocid="stats.section">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {STATS.map((s) => (
              <div key={s.label} className="text-center text-white">
                <s.icon className="mx-auto mb-1 opacity-80" size={24} />
                <div className="text-3xl font-bold font-display">{s.value}</div>
                <div className="text-sm opacity-80">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Exam Categories */}
      <section
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16"
        data-ocid="categories.section"
      >
        <div className="text-center mb-10">
          <h2 className="font-display text-3xl md:text-4xl font-bold text-primary mb-3">
            Exam Categories We Cover
          </h2>
          <p className="text-muted-foreground">
            Comprehensive coaching for all major TNPSC examinations
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {EXAM_CATEGORIES.map((cat) => (
            <Link
              key={cat.name}
              to="/courses"
              data-ocid={`categories.item.${EXAM_CATEGORIES.indexOf(cat) + 1}`}
            >
              <Card
                className={`border-2 hover:shadow-card transition-all hover:-translate-y-1 cursor-pointer ${cat.color}`}
              >
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg text-primary">
                    {cat.name}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">{cat.desc}</p>
                  <div className="mt-3 flex items-center text-accent text-sm font-medium">
                    View Courses <ChevronRight size={14} className="ml-1" />
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      {/* Announcements & Batches */}
      <section className="bg-muted py-16" data-ocid="updates.section">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
            {/* Announcements */}
            <div>
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-display text-2xl font-bold text-primary flex items-center gap-2">
                  <Bell size={20} className="text-accent" /> Latest
                  Announcements
                </h2>
                <Link
                  to="/announcements"
                  className="text-sm text-accent font-medium hover:underline"
                >
                  View all
                </Link>
              </div>
              {topAnnouncements.length === 0 ? (
                <p className="text-muted-foreground text-sm">
                  No announcements yet.
                </p>
              ) : (
                <div className="space-y-3">
                  {topAnnouncements.map((a, i) => (
                    <Card
                      key={Number(a.id)}
                      className={`${a.isImportant ? "border-accent" : ""}`}
                      data-ocid={`announcements.item.${i + 1}`}
                    >
                      <CardContent className="py-3 px-4">
                        <div className="flex items-start gap-2">
                          {a.isImportant && (
                            <Badge className="bg-accent text-white text-xs shrink-0 mt-0.5">
                              Important
                            </Badge>
                          )}
                          <div>
                            <p className="font-semibold text-sm text-primary">
                              {a.title}
                            </p>
                            <p className="text-xs text-muted-foreground mt-0.5">
                              {formatDate(a.date)} · {a.category}
                            </p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>

            {/* Batches */}
            <div>
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-display text-2xl font-bold text-primary flex items-center gap-2">
                  <Calendar size={20} className="text-accent" /> Upcoming
                  Batches
                </h2>
                <Link
                  to="/batches"
                  className="text-sm text-accent font-medium hover:underline"
                >
                  View all
                </Link>
              </div>
              {upcomingBatches.length === 0 ? (
                <p className="text-muted-foreground text-sm">
                  No batches scheduled.
                </p>
              ) : (
                <div className="space-y-3">
                  {upcomingBatches.map((b, i) => (
                    <Card
                      key={Number(b.id)}
                      data-ocid={`batches.item.${i + 1}`}
                    >
                      <CardContent className="py-3 px-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-semibold text-sm text-primary">
                              {b.courseName}
                            </p>
                            <p className="text-xs text-muted-foreground mt-0.5">
                              {formatDate(b.startDate)} · {b.timing}
                            </p>
                          </div>
                          <div className="text-right">
                            <Badge
                              variant="outline"
                              className={
                                b.mode === "Online"
                                  ? "border-green-400 text-green-700"
                                  : "border-blue-400 text-blue-700"
                              }
                            >
                              {b.mode}
                            </Badge>
                            <p className="text-xs font-semibold text-accent mt-1">
                              {formatFee(b.fee)}
                            </p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      {testimonials.length > 0 && (
        <section
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16"
          data-ocid="testimonials.section"
        >
          <div className="text-center mb-10">
            <h2 className="font-display text-3xl font-bold text-primary mb-2">
              What Our Students Say
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.slice(0, 3).map((t, i) => (
              <Card
                key={Number(t.id)}
                className="border"
                data-ocid={`testimonials.item.${i + 1}`}
              >
                <CardContent className="pt-6">
                  <div className="flex gap-0.5 mb-3">
                    {"★"
                      .repeat(Number(t.rating))
                      .split("")
                      .map((_, j) => (
                        <Star
                          key={`star-${Number(t.id)}-${j}`}
                          size={14}
                          className="text-accent fill-accent"
                        />
                      ))}
                  </div>
                  <p className="text-sm text-muted-foreground italic mb-4">
                    "{t.content}"
                  </p>
                  <div>
                    <p className="font-semibold text-sm text-primary">
                      {t.studentName}
                    </p>
                    <p className="text-xs text-muted-foreground">{t.course}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      )}

      {/* CTA */}
      <section
        className="bg-primary text-primary-foreground py-16"
        data-ocid="cta.section"
      >
        <div className="max-w-3xl mx-auto text-center px-4">
          <h2 className="font-display text-3xl font-bold mb-4">
            Ready to Start Your TNPSC Journey?
          </h2>
          <p className="opacity-80 mb-8">
            Join thousands of successful students who achieved their government
            job dreams with Apex TNPSC Academy.
          </p>
          <Button
            size="lg"
            className="bg-accent hover:bg-accent/90 text-white border-0"
            asChild
            data-ocid="cta.contact.button"
          >
            <Link to="/contact">
              Enquire Now <ArrowRight size={16} className="ml-2" />
            </Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
