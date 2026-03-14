import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Eye, Pencil, Plus, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import type {
  Announcement,
  Batch,
  Course,
  Enquiry,
  StudyMaterial,
  Testimonial,
} from "../backend";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../components/ui/dialog";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import { Skeleton } from "../components/ui/skeleton";
import { Switch } from "../components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../components/ui/table";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "../components/ui/tabs";
import { Textarea } from "../components/ui/textarea";
import { useActor } from "../hooks/useActor";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

export default function AdminPage() {
  const navigate = useNavigate();
  const { actor } = useActor();
  const { identity } = useInternetIdentity();
  const qc = useQueryClient();

  const { data: isAdmin, isLoading: checkingAdmin } = useQuery({
    queryKey: ["isAdmin", identity?.getPrincipal().toString()],
    queryFn: () => actor?.isCallerAdmin() ?? Promise.resolve(false),
    enabled: !!actor && !!identity,
  });

  useEffect(() => {
    if (!checkingAdmin && isAdmin === false) {
      navigate("/");
    }
  }, [isAdmin, checkingAdmin, navigate]);

  if (checkingAdmin || !isAdmin) {
    return (
      <div
        className="max-w-7xl mx-auto px-4 py-12"
        data-ocid="admin.loading_state"
      >
        <Skeleton className="h-96" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="font-display text-3xl font-bold text-primary mb-6">
        Admin Dashboard
      </h1>
      <Tabs defaultValue="courses" data-ocid="admin.tab">
        <TabsList className="mb-6 flex-wrap h-auto gap-1">
          <TabsTrigger value="courses">Courses</TabsTrigger>
          <TabsTrigger value="announcements">Announcements</TabsTrigger>
          <TabsTrigger value="materials">Study Materials</TabsTrigger>
          <TabsTrigger value="batches">Batches</TabsTrigger>
          <TabsTrigger value="enquiries">Enquiries</TabsTrigger>
          <TabsTrigger value="testimonials">Testimonials</TabsTrigger>
        </TabsList>
        <TabsContent value="courses">
          <CoursesTab actor={actor} qc={qc} />
        </TabsContent>
        <TabsContent value="announcements">
          <AnnouncementsTab actor={actor} qc={qc} />
        </TabsContent>
        <TabsContent value="materials">
          <MaterialsTab actor={actor} qc={qc} />
        </TabsContent>
        <TabsContent value="batches">
          <BatchesTab actor={actor} qc={qc} />
        </TabsContent>
        <TabsContent value="enquiries">
          <EnquiriesTab actor={actor} />
        </TabsContent>
        <TabsContent value="testimonials">
          <TestimonialsTab actor={actor} qc={qc} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

// ---- COURSES TAB ----
function CoursesTab({ actor, qc }: { actor: any; qc: any }) {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Course | null>(null);
  const [form, setForm] = useState({
    name: "",
    description: "",
    examType: "Group 1",
    duration: "",
    fee: "",
  });

  const { data: courses = [], isLoading } = useQuery<Course[]>({
    queryKey: ["allCourses"],
    queryFn: () => actor.getActiveCourses(),
    enabled: !!actor,
  });

  const openAdd = () => {
    setEditing(null);
    setForm({
      name: "",
      description: "",
      examType: "Group 1",
      duration: "",
      fee: "",
    });
    setOpen(true);
  };
  const openEdit = (c: Course) => {
    setEditing(c);
    setForm({
      name: c.name,
      description: c.description,
      examType: c.examType,
      duration: c.duration,
      fee: String(c.fee),
    });
    setOpen(true);
  };

  const save = useMutation({
    mutationFn: async () => {
      if (editing) {
        await actor.updateCourse(
          editing.id,
          form.name,
          form.description,
          form.examType,
          form.duration,
          BigInt(form.fee),
          true,
        );
      } else {
        await actor.createCourse(
          form.name,
          form.description,
          form.examType,
          form.duration,
          BigInt(form.fee || "0"),
        );
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["allCourses"] });
      qc.invalidateQueries({ queryKey: ["courses"] });
      setOpen(false);
      toast.success("Saved!");
    },
    onError: () => toast.error("Failed to save."),
  });

  const del = useMutation({
    mutationFn: (id: bigint) => actor.deleteCourse(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["allCourses"] });
      qc.invalidateQueries({ queryKey: ["courses"] });
      toast.success("Deleted!");
    },
    onError: () => toast.error("Failed to delete."),
  });

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h2 className="font-semibold text-lg">Courses</h2>
        <Button
          size="sm"
          onClick={openAdd}
          className="bg-accent hover:bg-accent/90 text-white border-0"
          data-ocid="admin.courses.add.button"
        >
          <Plus size={16} className="mr-1" /> Add Course
        </Button>
      </div>
      {isLoading ? (
        <Skeleton className="h-40" data-ocid="admin.courses.loading_state" />
      ) : (
        <Table data-ocid="admin.courses.table">
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Duration</TableHead>
              <TableHead>Fee</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {courses.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={5}
                  className="text-center text-muted-foreground"
                  data-ocid="admin.courses.empty_state"
                >
                  No courses.
                </TableCell>
              </TableRow>
            ) : (
              courses.map((c, i) => (
                <TableRow
                  key={Number(c.id)}
                  data-ocid={`admin.courses.row.${i + 1}`}
                >
                  <TableCell className="font-medium">{c.name}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{c.examType}</Badge>
                  </TableCell>
                  <TableCell>{c.duration}</TableCell>
                  <TableCell>
                    ₹{Number(c.fee).toLocaleString("en-IN")}
                  </TableCell>
                  <TableCell>
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => openEdit(c)}
                      data-ocid={`admin.courses.edit.button.${i + 1}`}
                    >
                      <Pencil size={15} />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="text-destructive"
                      onClick={() => del.mutate(c.id)}
                      data-ocid={`admin.courses.delete.button.${i + 1}`}
                    >
                      <Trash2 size={15} />
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      )}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent data-ocid="admin.courses.dialog">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit Course" : "Add Course"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Name</Label>
              <Input
                value={form.name}
                onChange={(e) =>
                  setForm((f) => ({ ...f, name: e.target.value }))
                }
                className="mt-1"
                data-ocid="admin.courses.name.input"
              />
            </div>
            <div>
              <Label>Exam Type</Label>
              <Select
                value={form.examType}
                onValueChange={(v) => setForm((f) => ({ ...f, examType: v }))}
              >
                <SelectTrigger
                  className="mt-1"
                  data-ocid="admin.courses.examtype.select"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {["Group 1", "Group 2", "Group 4", "VAO", "CCSE"].map((t) => (
                    <SelectItem key={t} value={t}>
                      {t}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Duration</Label>
              <Input
                value={form.duration}
                onChange={(e) =>
                  setForm((f) => ({ ...f, duration: e.target.value }))
                }
                placeholder="e.g. 6 months"
                className="mt-1"
                data-ocid="admin.courses.duration.input"
              />
            </div>
            <div>
              <Label>Fee (₹)</Label>
              <Input
                type="number"
                value={form.fee}
                onChange={(e) =>
                  setForm((f) => ({ ...f, fee: e.target.value }))
                }
                className="mt-1"
                data-ocid="admin.courses.fee.input"
              />
            </div>
            <div>
              <Label>Description</Label>
              <Textarea
                value={form.description}
                onChange={(e) =>
                  setForm((f) => ({ ...f, description: e.target.value }))
                }
                className="mt-1"
                data-ocid="admin.courses.description.textarea"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setOpen(false)}
              data-ocid="admin.courses.cancel.button"
            >
              Cancel
            </Button>
            <Button
              onClick={() => save.mutate()}
              disabled={save.isPending}
              className="bg-primary"
              data-ocid="admin.courses.save.button"
            >
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ---- ANNOUNCEMENTS TAB ----
function AnnouncementsTab({ actor, qc }: { actor: any; qc: any }) {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Announcement | null>(null);
  const [form, setForm] = useState({
    title: "",
    content: "",
    category: "Notification",
    isImportant: false,
  });

  const { data: items = [], isLoading } = useQuery<Announcement[]>({
    queryKey: ["allAnnouncements"],
    queryFn: () => actor.getAllAnnouncements(),
    enabled: !!actor,
  });

  const openAdd = () => {
    setEditing(null);
    setForm({
      title: "",
      content: "",
      category: "Notification",
      isImportant: false,
    });
    setOpen(true);
  };
  const openEdit = (a: Announcement) => {
    setEditing(a);
    setForm({
      title: a.title,
      content: a.content,
      category: a.category,
      isImportant: a.isImportant,
    });
    setOpen(true);
  };

  const save = useMutation({
    mutationFn: async () => {
      const now = BigInt(Date.now());
      if (editing) {
        await actor.updateAnnouncement(
          editing.id,
          form.title,
          form.content,
          form.category,
          editing.date,
          form.isImportant,
        );
      } else {
        await actor.createAnnouncement(
          form.title,
          form.content,
          form.category,
          now,
          form.isImportant,
        );
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["allAnnouncements"] });
      qc.invalidateQueries({ queryKey: ["announcements"] });
      setOpen(false);
      toast.success("Saved!");
    },
    onError: () => toast.error("Failed to save."),
  });

  const del = useMutation({
    mutationFn: (id: bigint) => actor.deleteAnnouncement(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["allAnnouncements"] });
      qc.invalidateQueries({ queryKey: ["announcements"] });
      toast.success("Deleted!");
    },
    onError: () => toast.error("Failed to delete."),
  });

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h2 className="font-semibold text-lg">Announcements</h2>
        <Button
          size="sm"
          onClick={openAdd}
          className="bg-accent hover:bg-accent/90 text-white border-0"
          data-ocid="admin.announcements.add.button"
        >
          <Plus size={16} className="mr-1" /> Add
        </Button>
      </div>
      {isLoading ? (
        <Skeleton
          className="h-40"
          data-ocid="admin.announcements.loading_state"
        />
      ) : (
        <Table data-ocid="admin.announcements.table">
          <TableHeader>
            <TableRow>
              <TableHead>Title</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Important</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={4}
                  className="text-center text-muted-foreground"
                  data-ocid="admin.announcements.empty_state"
                >
                  No announcements.
                </TableCell>
              </TableRow>
            ) : (
              items.map((a, i) => (
                <TableRow
                  key={Number(a.id)}
                  data-ocid={`admin.announcements.row.${i + 1}`}
                >
                  <TableCell className="font-medium">{a.title}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{a.category}</Badge>
                  </TableCell>
                  <TableCell>
                    {a.isImportant ? (
                      <Badge className="bg-accent text-white">Yes</Badge>
                    ) : (
                      "No"
                    )}
                  </TableCell>
                  <TableCell>
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => openEdit(a)}
                      data-ocid={`admin.announcements.edit.button.${i + 1}`}
                    >
                      <Pencil size={15} />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="text-destructive"
                      onClick={() => del.mutate(a.id)}
                      data-ocid={`admin.announcements.delete.button.${i + 1}`}
                    >
                      <Trash2 size={15} />
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      )}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent data-ocid="admin.announcements.dialog">
          <DialogHeader>
            <DialogTitle>
              {editing ? "Edit Announcement" : "Add Announcement"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Title</Label>
              <Input
                value={form.title}
                onChange={(e) =>
                  setForm((f) => ({ ...f, title: e.target.value }))
                }
                className="mt-1"
                data-ocid="admin.announcements.title.input"
              />
            </div>
            <div>
              <Label>Category</Label>
              <Select
                value={form.category}
                onValueChange={(v) => setForm((f) => ({ ...f, category: v }))}
              >
                <SelectTrigger
                  className="mt-1"
                  data-ocid="admin.announcements.category.select"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {["Notification", "Result", "News"].map((t) => (
                    <SelectItem key={t} value={t}>
                      {t}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Content</Label>
              <Textarea
                value={form.content}
                onChange={(e) =>
                  setForm((f) => ({ ...f, content: e.target.value }))
                }
                className="mt-1"
                data-ocid="admin.announcements.content.textarea"
              />
            </div>
            <div className="flex items-center gap-3">
              <Switch
                checked={form.isImportant}
                onCheckedChange={(v) =>
                  setForm((f) => ({ ...f, isImportant: v }))
                }
                data-ocid="admin.announcements.important.switch"
              />
              <Label>Mark as Important</Label>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setOpen(false)}
              data-ocid="admin.announcements.cancel.button"
            >
              Cancel
            </Button>
            <Button
              onClick={() => save.mutate()}
              disabled={save.isPending}
              className="bg-primary"
              data-ocid="admin.announcements.save.button"
            >
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ---- STUDY MATERIALS TAB ----
function MaterialsTab({ actor, qc }: { actor: any; qc: any }) {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<StudyMaterial | null>(null);
  const [form, setForm] = useState({
    title: "",
    subject: "",
    description: "",
    materialType: "PDF",
  });

  const { data: items = [], isLoading } = useQuery<StudyMaterial[]>({
    queryKey: ["allMaterials"],
    queryFn: () => actor.getActiveStudyMaterials(),
    enabled: !!actor,
  });

  const openAdd = () => {
    setEditing(null);
    setForm({ title: "", subject: "", description: "", materialType: "PDF" });
    setOpen(true);
  };
  const openEdit = (m: StudyMaterial) => {
    setEditing(m);
    setForm({
      title: m.title,
      subject: m.subject,
      description: m.description,
      materialType: m.materialType,
    });
    setOpen(true);
  };

  const save = useMutation({
    mutationFn: async () => {
      if (editing) {
        await actor.updateStudyMaterial(
          editing.id,
          form.title,
          form.subject,
          form.description,
          form.materialType,
          true,
        );
      } else {
        await actor.createStudyMaterial(
          form.title,
          form.subject,
          form.description,
          form.materialType,
        );
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["allMaterials"] });
      qc.invalidateQueries({ queryKey: ["studyMaterials"] });
      setOpen(false);
      toast.success("Saved!");
    },
    onError: () => toast.error("Failed to save."),
  });

  const del = useMutation({
    mutationFn: (id: bigint) => actor.deleteStudyMaterial(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["allMaterials"] });
      qc.invalidateQueries({ queryKey: ["studyMaterials"] });
      toast.success("Deleted!");
    },
    onError: () => toast.error("Failed to delete."),
  });

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h2 className="font-semibold text-lg">Study Materials</h2>
        <Button
          size="sm"
          onClick={openAdd}
          className="bg-accent hover:bg-accent/90 text-white border-0"
          data-ocid="admin.materials.add.button"
        >
          <Plus size={16} className="mr-1" /> Add
        </Button>
      </div>
      {isLoading ? (
        <Skeleton className="h-40" data-ocid="admin.materials.loading_state" />
      ) : (
        <Table data-ocid="admin.materials.table">
          <TableHeader>
            <TableRow>
              <TableHead>Title</TableHead>
              <TableHead>Subject</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={4}
                  className="text-center text-muted-foreground"
                  data-ocid="admin.materials.empty_state"
                >
                  No materials.
                </TableCell>
              </TableRow>
            ) : (
              items.map((m, i) => (
                <TableRow
                  key={Number(m.id)}
                  data-ocid={`admin.materials.row.${i + 1}`}
                >
                  <TableCell className="font-medium">{m.title}</TableCell>
                  <TableCell>{m.subject}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{m.materialType}</Badge>
                  </TableCell>
                  <TableCell>
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => openEdit(m)}
                      data-ocid={`admin.materials.edit.button.${i + 1}`}
                    >
                      <Pencil size={15} />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="text-destructive"
                      onClick={() => del.mutate(m.id)}
                      data-ocid={`admin.materials.delete.button.${i + 1}`}
                    >
                      <Trash2 size={15} />
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      )}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent data-ocid="admin.materials.dialog">
          <DialogHeader>
            <DialogTitle>
              {editing ? "Edit Material" : "Add Material"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Title</Label>
              <Input
                value={form.title}
                onChange={(e) =>
                  setForm((f) => ({ ...f, title: e.target.value }))
                }
                className="mt-1"
                data-ocid="admin.materials.title.input"
              />
            </div>
            <div>
              <Label>Subject</Label>
              <Input
                value={form.subject}
                onChange={(e) =>
                  setForm((f) => ({ ...f, subject: e.target.value }))
                }
                className="mt-1"
                data-ocid="admin.materials.subject.input"
              />
            </div>
            <div>
              <Label>Type</Label>
              <Select
                value={form.materialType}
                onValueChange={(v) =>
                  setForm((f) => ({ ...f, materialType: v }))
                }
              >
                <SelectTrigger
                  className="mt-1"
                  data-ocid="admin.materials.type.select"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {["PDF", "Video", "Notes"].map((t) => (
                    <SelectItem key={t} value={t}>
                      {t}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Description</Label>
              <Textarea
                value={form.description}
                onChange={(e) =>
                  setForm((f) => ({ ...f, description: e.target.value }))
                }
                className="mt-1"
                data-ocid="admin.materials.description.textarea"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setOpen(false)}
              data-ocid="admin.materials.cancel.button"
            >
              Cancel
            </Button>
            <Button
              onClick={() => save.mutate()}
              disabled={save.isPending}
              className="bg-primary"
              data-ocid="admin.materials.save.button"
            >
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ---- BATCHES TAB ----
function BatchesTab({ actor, qc }: { actor: any; qc: any }) {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Batch | null>(null);
  const [form, setForm] = useState({
    courseName: "",
    startDate: "",
    timing: "",
    mode: "Offline",
    seatsAvailable: "",
    fee: "",
  });

  const { data: items = [], isLoading } = useQuery<Batch[]>({
    queryKey: ["allBatches"],
    queryFn: () => actor.getAllBatches(),
    enabled: !!actor,
  });

  const openAdd = () => {
    setEditing(null);
    setForm({
      courseName: "",
      startDate: "",
      timing: "",
      mode: "Offline",
      seatsAvailable: "",
      fee: "",
    });
    setOpen(true);
  };
  const openEdit = (b: Batch) => {
    setEditing(b);
    const d = new Date(Number(b.startDate));
    const ds = d.toISOString().split("T")[0];
    setForm({
      courseName: b.courseName,
      startDate: ds,
      timing: b.timing,
      mode: b.mode,
      seatsAvailable: String(b.seatsAvailable),
      fee: String(b.fee),
    });
    setOpen(true);
  };

  const save = useMutation({
    mutationFn: async () => {
      const ts = BigInt(new Date(form.startDate).getTime());
      if (editing) {
        await actor.updateBatch(
          editing.id,
          form.courseName,
          ts,
          form.timing,
          form.mode,
          BigInt(form.seatsAvailable || "0"),
          BigInt(form.fee || "0"),
        );
      } else {
        await actor.createBatch(
          form.courseName,
          ts,
          form.timing,
          form.mode,
          BigInt(form.seatsAvailable || "0"),
          BigInt(form.fee || "0"),
        );
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["allBatches"] });
      qc.invalidateQueries({ queryKey: ["batches"] });
      setOpen(false);
      toast.success("Saved!");
    },
    onError: () => toast.error("Failed to save."),
  });

  const del = useMutation({
    mutationFn: (id: bigint) => actor.deleteBatch(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["allBatches"] });
      qc.invalidateQueries({ queryKey: ["batches"] });
      toast.success("Deleted!");
    },
    onError: () => toast.error("Failed to delete."),
  });

  const formatDate = (t: bigint) =>
    new Date(Number(t)).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h2 className="font-semibold text-lg">Batches</h2>
        <Button
          size="sm"
          onClick={openAdd}
          className="bg-accent hover:bg-accent/90 text-white border-0"
          data-ocid="admin.batches.add.button"
        >
          <Plus size={16} className="mr-1" /> Add Batch
        </Button>
      </div>
      {isLoading ? (
        <Skeleton className="h-40" data-ocid="admin.batches.loading_state" />
      ) : (
        <Table data-ocid="admin.batches.table">
          <TableHeader>
            <TableRow>
              <TableHead>Course</TableHead>
              <TableHead>Start Date</TableHead>
              <TableHead>Mode</TableHead>
              <TableHead>Seats</TableHead>
              <TableHead>Fee</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className="text-center text-muted-foreground"
                  data-ocid="admin.batches.empty_state"
                >
                  No batches.
                </TableCell>
              </TableRow>
            ) : (
              items.map((b, i) => (
                <TableRow
                  key={Number(b.id)}
                  data-ocid={`admin.batches.row.${i + 1}`}
                >
                  <TableCell className="font-medium">{b.courseName}</TableCell>
                  <TableCell>{formatDate(b.startDate)}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{b.mode}</Badge>
                  </TableCell>
                  <TableCell>{Number(b.seatsAvailable)}</TableCell>
                  <TableCell>
                    ₹{Number(b.fee).toLocaleString("en-IN")}
                  </TableCell>
                  <TableCell>
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => openEdit(b)}
                      data-ocid={`admin.batches.edit.button.${i + 1}`}
                    >
                      <Pencil size={15} />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="text-destructive"
                      onClick={() => del.mutate(b.id)}
                      data-ocid={`admin.batches.delete.button.${i + 1}`}
                    >
                      <Trash2 size={15} />
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      )}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent data-ocid="admin.batches.dialog">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit Batch" : "Add Batch"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Course Name</Label>
              <Input
                value={form.courseName}
                onChange={(e) =>
                  setForm((f) => ({ ...f, courseName: e.target.value }))
                }
                className="mt-1"
                data-ocid="admin.batches.coursename.input"
              />
            </div>
            <div>
              <Label>Start Date</Label>
              <Input
                type="date"
                value={form.startDate}
                onChange={(e) =>
                  setForm((f) => ({ ...f, startDate: e.target.value }))
                }
                className="mt-1"
                data-ocid="admin.batches.startdate.input"
              />
            </div>
            <div>
              <Label>Timing</Label>
              <Input
                value={form.timing}
                onChange={(e) =>
                  setForm((f) => ({ ...f, timing: e.target.value }))
                }
                placeholder="e.g. 9:00 AM - 11:00 AM"
                className="mt-1"
                data-ocid="admin.batches.timing.input"
              />
            </div>
            <div>
              <Label>Mode</Label>
              <Select
                value={form.mode}
                onValueChange={(v) => setForm((f) => ({ ...f, mode: v }))}
              >
                <SelectTrigger
                  className="mt-1"
                  data-ocid="admin.batches.mode.select"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Offline">Offline</SelectItem>
                  <SelectItem value="Online">Online</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Seats</Label>
                <Input
                  type="number"
                  value={form.seatsAvailable}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, seatsAvailable: e.target.value }))
                  }
                  className="mt-1"
                  data-ocid="admin.batches.seats.input"
                />
              </div>
              <div>
                <Label>Fee (₹)</Label>
                <Input
                  type="number"
                  value={form.fee}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, fee: e.target.value }))
                  }
                  className="mt-1"
                  data-ocid="admin.batches.fee.input"
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setOpen(false)}
              data-ocid="admin.batches.cancel.button"
            >
              Cancel
            </Button>
            <Button
              onClick={() => save.mutate()}
              disabled={save.isPending}
              className="bg-primary"
              data-ocid="admin.batches.save.button"
            >
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ---- ENQUIRIES TAB ----
function EnquiriesTab({ actor }: { actor: any }) {
  const { data: items = [], isLoading } = useQuery<Enquiry[]>({
    queryKey: ["allEnquiries"],
    queryFn: () => actor.getAllEnquiries(),
    enabled: !!actor,
  });
  const [selected, setSelected] = useState<Enquiry | null>(null);
  const formatDate = (t: bigint) =>
    new Date(Number(t)).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });

  return (
    <div>
      <h2 className="font-semibold text-lg mb-4">Enquiries</h2>
      {isLoading ? (
        <Skeleton className="h-40" data-ocid="admin.enquiries.loading_state" />
      ) : (
        <Table data-ocid="admin.enquiries.table">
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Phone</TableHead>
              <TableHead>Course</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>View</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={5}
                  className="text-center text-muted-foreground"
                  data-ocid="admin.enquiries.empty_state"
                >
                  No enquiries yet.
                </TableCell>
              </TableRow>
            ) : (
              items.map((e, i) => (
                <TableRow
                  key={Number(e.id)}
                  data-ocid={`admin.enquiries.row.${i + 1}`}
                >
                  <TableCell className="font-medium">{e.name}</TableCell>
                  <TableCell>{e.phone}</TableCell>
                  <TableCell>{e.course}</TableCell>
                  <TableCell>{formatDate(e.timestamp)}</TableCell>
                  <TableCell>
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => setSelected(e)}
                      data-ocid={`admin.enquiries.view.button.${i + 1}`}
                    >
                      <Eye size={15} />
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      )}
      {selected && (
        <Dialog open={!!selected} onOpenChange={() => setSelected(null)}>
          <DialogContent data-ocid="admin.enquiries.dialog">
            <DialogHeader>
              <DialogTitle>Enquiry from {selected.name}</DialogTitle>
            </DialogHeader>
            <div className="space-y-2 text-sm">
              <p>
                <span className="font-medium">Phone:</span> {selected.phone}
              </p>
              <p>
                <span className="font-medium">Email:</span> {selected.email}
              </p>
              <p>
                <span className="font-medium">Course:</span> {selected.course}
              </p>
              <p>
                <span className="font-medium">Message:</span> {selected.message}
              </p>
            </div>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setSelected(null)}
                data-ocid="admin.enquiries.close.button"
              >
                Close
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}

// ---- TESTIMONIALS TAB ----
function TestimonialsTab({ actor, qc }: { actor: any; qc: any }) {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Testimonial | null>(null);
  const [form, setForm] = useState({
    studentName: "",
    course: "",
    content: "",
    rating: "5",
  });

  const { data: items = [], isLoading } = useQuery<Testimonial[]>({
    queryKey: ["allTestimonials"],
    queryFn: () => actor.getApprovedTestimonials(),
    enabled: !!actor,
  });

  const openAdd = () => {
    setEditing(null);
    setForm({ studentName: "", course: "", content: "", rating: "5" });
    setOpen(true);
  };
  const openEdit = (t: Testimonial) => {
    setEditing(t);
    setForm({
      studentName: t.studentName,
      course: t.course,
      content: t.content,
      rating: String(t.rating),
    });
    setOpen(true);
  };

  const save = useMutation({
    mutationFn: async () => {
      if (editing) {
        await actor.updateTestimonial(
          editing.id,
          form.studentName,
          form.course,
          form.content,
          BigInt(form.rating),
          true,
        );
      } else {
        await actor.createTestimonial(
          form.studentName,
          form.course,
          form.content,
          BigInt(form.rating),
        );
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["allTestimonials"] });
      qc.invalidateQueries({ queryKey: ["testimonials"] });
      setOpen(false);
      toast.success("Saved!");
    },
    onError: () => toast.error("Failed to save."),
  });

  const del = useMutation({
    mutationFn: (id: bigint) => actor.deleteTestimonial(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["allTestimonials"] });
      qc.invalidateQueries({ queryKey: ["testimonials"] });
      toast.success("Deleted!");
    },
    onError: () => toast.error("Failed to delete."),
  });

  const approve = useMutation({
    mutationFn: (t: Testimonial) =>
      actor.updateTestimonial(
        t.id,
        t.studentName,
        t.course,
        t.content,
        t.rating,
        !t.isApproved,
      ),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["allTestimonials"] });
      qc.invalidateQueries({ queryKey: ["testimonials"] });
      toast.success("Updated!");
    },
    onError: () => toast.error("Failed."),
  });

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h2 className="font-semibold text-lg">Testimonials</h2>
        <Button
          size="sm"
          onClick={openAdd}
          className="bg-accent hover:bg-accent/90 text-white border-0"
          data-ocid="admin.testimonials.add.button"
        >
          <Plus size={16} className="mr-1" /> Add
        </Button>
      </div>
      {isLoading ? (
        <Skeleton
          className="h-40"
          data-ocid="admin.testimonials.loading_state"
        />
      ) : (
        <Table data-ocid="admin.testimonials.table">
          <TableHeader>
            <TableRow>
              <TableHead>Student</TableHead>
              <TableHead>Course</TableHead>
              <TableHead>Rating</TableHead>
              <TableHead>Approved</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={5}
                  className="text-center text-muted-foreground"
                  data-ocid="admin.testimonials.empty_state"
                >
                  No testimonials.
                </TableCell>
              </TableRow>
            ) : (
              items.map((t, i) => (
                <TableRow
                  key={Number(t.id)}
                  data-ocid={`admin.testimonials.row.${i + 1}`}
                >
                  <TableCell className="font-medium">{t.studentName}</TableCell>
                  <TableCell>{t.course}</TableCell>
                  <TableCell>{"★".repeat(Number(t.rating))}</TableCell>
                  <TableCell>
                    <Switch
                      checked={t.isApproved}
                      onCheckedChange={() => approve.mutate(t)}
                      data-ocid={`admin.testimonials.approve.switch.${i + 1}`}
                    />
                  </TableCell>
                  <TableCell>
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => openEdit(t)}
                      data-ocid={`admin.testimonials.edit.button.${i + 1}`}
                    >
                      <Pencil size={15} />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="text-destructive"
                      onClick={() => del.mutate(t.id)}
                      data-ocid={`admin.testimonials.delete.button.${i + 1}`}
                    >
                      <Trash2 size={15} />
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      )}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent data-ocid="admin.testimonials.dialog">
          <DialogHeader>
            <DialogTitle>
              {editing ? "Edit Testimonial" : "Add Testimonial"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Student Name</Label>
              <Input
                value={form.studentName}
                onChange={(e) =>
                  setForm((f) => ({ ...f, studentName: e.target.value }))
                }
                className="mt-1"
                data-ocid="admin.testimonials.name.input"
              />
            </div>
            <div>
              <Label>Course</Label>
              <Input
                value={form.course}
                onChange={(e) =>
                  setForm((f) => ({ ...f, course: e.target.value }))
                }
                className="mt-1"
                data-ocid="admin.testimonials.course.input"
              />
            </div>
            <div>
              <Label>Rating (1-5)</Label>
              <Select
                value={form.rating}
                onValueChange={(v) => setForm((f) => ({ ...f, rating: v }))}
              >
                <SelectTrigger
                  className="mt-1"
                  data-ocid="admin.testimonials.rating.select"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {["1", "2", "3", "4", "5"].map((r) => (
                    <SelectItem key={r} value={r}>
                      {r} Star{r !== "1" ? "s" : ""}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Testimonial Content</Label>
              <Textarea
                value={form.content}
                onChange={(e) =>
                  setForm((f) => ({ ...f, content: e.target.value }))
                }
                className="mt-1"
                data-ocid="admin.testimonials.content.textarea"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setOpen(false)}
              data-ocid="admin.testimonials.cancel.button"
            >
              Cancel
            </Button>
            <Button
              onClick={() => save.mutate()}
              disabled={save.isPending}
              className="bg-primary"
              data-ocid="admin.testimonials.save.button"
            >
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
