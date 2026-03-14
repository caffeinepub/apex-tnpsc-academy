import { CheckCircle2, Mail, MapPin, Phone } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "../components/ui/button";
import { Card, CardContent } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import { Textarea } from "../components/ui/textarea";
import { useActor } from "../hooks/useActor";

const EXAM_TYPES = ["Group 1", "Group 2/2A", "Group 4/VAO", "CCSE", "Other"];

export default function ContactPage() {
  const { actor } = useActor();
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    course: "",
    message: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!actor) return;
    setLoading(true);
    try {
      await actor.submitEnquiry(
        form.name,
        form.phone,
        form.email,
        form.course,
        form.message,
      );
      setSubmitted(true);
    } catch {
      toast.error("Failed to submit enquiry. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-10">
        <h1 className="font-display text-4xl font-bold text-primary mb-2">
          Contact Us
        </h1>
        <p className="text-muted-foreground">
          Have questions? We're here to help you start your TNPSC journey.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Form */}
        <div className="lg:col-span-2">
          {submitted ? (
            <Card
              className="border-green-200"
              data-ocid="contact.success_state"
            >
              <CardContent className="py-12 text-center">
                <CheckCircle2
                  size={48}
                  className="text-green-500 mx-auto mb-4"
                />
                <h2 className="font-display text-2xl font-bold text-primary mb-2">
                  Enquiry Submitted!
                </h2>
                <p className="text-muted-foreground">
                  Thank you for reaching out. Our team will contact you within
                  24 hours.
                </p>
                <Button
                  className="mt-6 bg-accent hover:bg-accent/90 text-white border-0"
                  onClick={() => {
                    setSubmitted(false);
                    setForm({
                      name: "",
                      phone: "",
                      email: "",
                      course: "",
                      message: "",
                    });
                  }}
                >
                  Submit Another
                </Button>
              </CardContent>
            </Card>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="space-y-5"
              data-ocid="contact.form"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <Label htmlFor="name">Full Name *</Label>
                  <Input
                    id="name"
                    required
                    value={form.name}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, name: e.target.value }))
                    }
                    placeholder="Enter your full name"
                    className="mt-1"
                    data-ocid="contact.name.input"
                  />
                </div>
                <div>
                  <Label htmlFor="phone">Phone Number *</Label>
                  <Input
                    id="phone"
                    required
                    value={form.phone}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, phone: e.target.value }))
                    }
                    placeholder="+91 XXXXX XXXXX"
                    className="mt-1"
                    data-ocid="contact.phone.input"
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="email">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  value={form.email}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, email: e.target.value }))
                  }
                  placeholder="your@email.com"
                  className="mt-1"
                  data-ocid="contact.email.input"
                />
              </div>
              <div>
                <Label htmlFor="course">Course Interested In *</Label>
                <Select
                  required
                  value={form.course}
                  onValueChange={(v) => setForm((f) => ({ ...f, course: v }))}
                >
                  <SelectTrigger
                    className="mt-1"
                    data-ocid="contact.course.select"
                  >
                    <SelectValue placeholder="Select exam type" />
                  </SelectTrigger>
                  <SelectContent>
                    {EXAM_TYPES.map((t) => (
                      <SelectItem key={t} value={t}>
                        {t}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="message">Message</Label>
                <Textarea
                  id="message"
                  value={form.message}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, message: e.target.value }))
                  }
                  placeholder="Any specific queries or requirements..."
                  className="mt-1 min-h-[100px]"
                  data-ocid="contact.message.textarea"
                />
              </div>
              <Button
                type="submit"
                disabled={loading}
                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
                data-ocid="contact.submit.button"
              >
                {loading ? "Submitting..." : "Submit Enquiry"}
              </Button>
            </form>
          )}
        </div>

        {/* Contact Info */}
        <div className="space-y-6">
          <Card>
            <CardContent className="pt-6 space-y-4">
              <h3 className="font-display text-xl font-bold text-primary">
                Get In Touch
              </h3>
              <div className="flex items-start gap-3">
                <Phone size={18} className="text-accent mt-0.5 shrink-0" />
                <div>
                  <p className="font-medium text-sm">Phone</p>
                  <p className="text-muted-foreground text-sm">
                    +91 98765 43210
                  </p>
                  <p className="text-muted-foreground text-sm">
                    +91 87654 32109
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Mail size={18} className="text-accent mt-0.5 shrink-0" />
                <div>
                  <p className="font-medium text-sm">Email</p>
                  <p className="text-muted-foreground text-sm">
                    info@apextnpsc.com
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MapPin size={18} className="text-accent mt-0.5 shrink-0" />
                <div>
                  <p className="font-medium text-sm">Address</p>
                  <p className="text-muted-foreground text-sm">
                    45, Anna Salai, Nungambakkam, Chennai - 600002, Tamil Nadu
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-primary text-primary-foreground">
            <CardContent className="pt-6">
              <h4 className="font-semibold mb-2">Office Hours</h4>
              <div className="text-sm opacity-80 space-y-1">
                <p>Mon - Sat: 9:00 AM - 7:00 PM</p>
                <p>Sunday: 10:00 AM - 2:00 PM</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
